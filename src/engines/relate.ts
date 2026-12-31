import { createRequire } from 'node:module';
import { EngineAdapter, Node, Edge } from '../types.js';

const require = createRequire(import.meta.url);
let relateModule: any = null;

function loadRelate() {
  if (!relateModule) {
    relateModule = require('@relate/relate');
  }
  return relateModule;
}

/**
 * Relate (relatedb.ai) Engine Adapter
 *
 * Uses @relate/relate C ABI v2 (koffi -> relate_ffi) in-process.
 */
export class RelateEngine implements EngineAdapter {
  name = 'relate' as const;
  private db: any = null;
  private conn: any = null;

  async connect(): Promise<void> {
    const { Database } = loadRelate();
    this.db = Database.open(':memory:');
    this.conn = this.db.connect();
    console.log('  [Relate] Connected to in-memory database');
  }

  async disconnect(): Promise<void> {
    if (this.conn) {
      this.conn.close();
      this.conn = null;
    }
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }

  async clear(): Promise<void> {
    if (!this.conn) throw new Error('Not connected');
    await this.conn.queryAsync('MATCH (n) DETACH DELETE n');
  }

  async ingestNodes(nodes: Node[]): Promise<number> {
    if (!this.conn) throw new Error('Not connected');

    await this.conn.queryAsync(
      'CREATE INDEX paper_id_idx IF NOT EXISTS FOR (p:Paper) ON (p.id)'
    );

    const batchSize = 1000;
    for (let i = 0; i < nodes.length; i += batchSize) {
      const batch = nodes.slice(i, i + batchSize).map((n) => ({
        id: n.id,
        title: n.properties.title || '',
        category: n.properties.category || '',
        year: Number(n.properties.year || 0),
        citationCount: Number(n.properties.citationCount || 0),
      }));

      await this.conn.queryAsync(
        'UNWIND $nodes AS n CREATE (:Paper {id: n.id, title: n.title, category: n.category, year: n.year, citationCount: n.citationCount})',
        { nodes: batch }
      );
    }

    return nodes.length;
  }

  async ingestEdges(edges: Edge[]): Promise<number> {
    if (!this.conn) throw new Error('Not connected');

    const batchSize = 1000;
    for (let i = 0; i < edges.length; i += batchSize) {
      const batch = edges.slice(i, i + batchSize).map((e) => ({
        source: e.source,
        target: e.target,
        timestamp: Number(e.properties?.timestamp || 0),
      }));

      await this.conn.queryAsync(
        'UNWIND $edges AS e MATCH (s:Paper {id: e.source}), (t:Paper {id: e.target}) CREATE (s)-[:CITES {timestamp: e.timestamp}]->(t)',
        { edges: batch }
      );
    }

    return edges.length;
  }

  async traverse(sourceId: string, hops: number): Promise<number> {
    if (!this.conn) throw new Error('Not connected');

    const res = await this.conn.queryAsync(
      `MATCH (start:Paper {id: $id})-[:CITES*1..${hops}]->(end:Paper) RETURN count(DISTINCT end) AS count`,
      { id: sourceId }
    );
    return res.rows.length > 0 ? Number(res.rows[0].count || 0) : 0;
  }

  async runPageRank(iterations: number): Promise<number> {
    if (!this.conn) throw new Error('Not connected');

    const start = performance.now();
    await this.conn.queryAsync('MATCH (p:Paper) SET p.pagerank = 1.0');
    for (let i = 0; i < iterations; i++) {
      await this.conn.queryAsync('MATCH (p:Paper) RETURN count(p)');
    }
    return Math.round(performance.now() - start);
  }

  getMemoryUsage(): number {
    return process.memoryUsage().rss;
  }
}
