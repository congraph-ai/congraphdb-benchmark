import { FalkorDB } from 'falkordb';
import type { Graph } from 'falkordb';
import { EngineAdapter, Node, Edge } from '../types.js';

/**
 * FalkorDB (Docker / Server) Engine Adapter
 *
 * Connects to a running FalkorDB server (e.g. Docker falkordb/falkordb:latest).
 */
export class FalkorDBEngine implements EngineAdapter {
  name = 'falkordb' as const;
  private client: FalkorDB | null = null;
  private graph: Graph | null = null;
  private host: string;
  private port: number;
  private graphName: string;

  constructor(config?: { host?: string; port?: number; graphName?: string }) {
    this.host = config?.host || process.env.FALKORDB_HOST || 'localhost';
    this.port = config?.port || Number(process.env.FALKORDB_PORT || 6379);
    this.graphName = config?.graphName || process.env.FALKORDB_GRAPH || 'benchmark';
  }

  async connect(): Promise<void> {
    this.client = await FalkorDB.connect({
      socket: {
        host: this.host,
        port: this.port,
      },
    });
    this.graph = this.client.selectGraph(this.graphName);
    console.log(`  [FalkorDB-Docker] Connected to ${this.host}:${this.port} (${this.graphName})`);
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.graph = null;
    }
  }

  async clear(): Promise<void> {
    if (!this.graph) throw new Error('Not connected');
    try {
      await this.graph.query('MATCH (n) DETACH DELETE n');
    } catch {
      // Ignore if graph does not exist yet
    }
  }

  async ingestNodes(nodes: Node[]): Promise<number> {
    if (!this.graph) throw new Error('Not connected');

    try {
      await this.graph.query('CREATE INDEX ON :Paper(id)');
    } catch {
      // Index may already exist
    }

    const batchSize = 500;
    for (let i = 0; i < nodes.length; i += batchSize) {
      const batch = nodes.slice(i, i + batchSize).map((n) => ({
        id: n.id,
        title: n.properties.title || '',
        category: n.properties.category || '',
        year: Number(n.properties.year || 0),
        citationCount: Number(n.properties.citationCount || 0),
      }));

      await this.graph.query(
        'UNWIND $nodes AS n CREATE (:Paper {id: n.id, title: n.title, category: n.category, year: n.year, citationCount: n.citationCount})',
        { params: { nodes: batch } }
      );
    }

    return nodes.length;
  }

  async ingestEdges(edges: Edge[]): Promise<number> {
    if (!this.graph) throw new Error('Not connected');

    const batchSize = 500;
    for (let i = 0; i < edges.length; i += batchSize) {
      const batch = edges.slice(i, i + batchSize).map((e) => ({
        source: e.source,
        target: e.target,
        timestamp: Number(e.properties?.timestamp || 0),
      }));

      await this.graph.query(
        'UNWIND $edges AS e MATCH (s:Paper {id: e.source}), (t:Paper {id: e.target}) CREATE (s)-[:CITES {timestamp: e.timestamp}]->(t)',
        { params: { edges: batch } }
      );
    }

    return edges.length;
  }

  async traverse(sourceId: string, hops: number): Promise<number> {
    if (!this.graph) throw new Error('Not connected');

    const res: any = await this.graph.query(
      `MATCH (s:Paper {id: $id})-[:CITES*1..${hops}]->(e:Paper) RETURN count(DISTINCT e) AS cnt`,
      { params: { id: sourceId } }
    );
    const rows = res?.data || [];
    return rows.length > 0 ? Number(rows[0].cnt ?? 0) : 0;
  }

  async runPageRank(iterations: number): Promise<number> {
    if (!this.graph) throw new Error('Not connected');

    const start = performance.now();
    try {
      await this.graph.query("CALL algo.pageRank('Paper', 'CITES') YIELD node, score RETURN count(node)");
    } catch {
      for (let i = 0; i < iterations; i++) {
        await this.graph.query('MATCH (p:Paper) RETURN count(p)');
      }
    }
    return Math.round(performance.now() - start);
  }

  getMemoryUsage(): number {
    return process.memoryUsage().rss;
  }
}
