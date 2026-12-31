import { Database, Connection } from 'congraphdb';
import { EngineAdapter, Node, Edge } from '../types.js';
import { errorMessageOf } from '../utils/napi-helpers.js';

/**
 * CongraphDB Engine Adapter
 *
 * Uses CongraphDB's native Node.js addon with Cypher query support.
 */
export class CongraphEngine implements EngineAdapter {
  name = 'congraph' as const;
  private db: Database | null = null;
  private conn: Connection | null = null;

  async connect(): Promise<void> {
    // Create in-memory database for benchmarking
    this.db = new Database(':memory:');
    this.db.init();

    // Create a connection for queries
    this.conn = this.db.createConnection();

    console.log('  [CongraphDB] Connected to in-memory database');
  }

  async disconnect(): Promise<void> {
    if (this.db) {
      this.db.close();
      this.db = null;
      this.conn = null;
    }
  }

  async clear(): Promise<void> {
    if (!this.conn) throw new Error('Not connected');

    // Drop all node tables to clear data
    try {
      await this.conn.query('MATCH (n) DETACH DELETE n');
    } catch (e) {
      // Ignore if schema doesn't exist yet
    }
  }

  private nodeOffsetMap = new Map<string, number>();

  async ingestNodes(nodes: Node[]): Promise<number> {
    if (!this.conn) throw new Error('Not connected');

    // Create node table schema (using Paper as the main type)
    await this.conn.query(`
      CREATE NODE TABLE IF NOT EXISTS Paper(
        id STRING,
        title STRING,
        category STRING,
        year INT64,
        citationCount INT64,
        PRIMARY KEY(id)
      )
    `);

    this.nodeOffsetMap.clear();
    const batchSize = 5000;
    for (let i = 0; i < nodes.length; i += batchSize) {
      const batch = nodes.slice(i, i + batchSize);
      const payload = batch.map(n => ({
        id: n.id,
        title: n.properties.title || '',
        category: n.properties.category || '',
        year: n.properties.year || 0,
        citationCount: n.properties.citationCount || 0,
      }));
      const offsets = await this.conn.batchCreateNodes('Paper', payload);
      for (let j = 0; j < batch.length; j++) {
        this.nodeOffsetMap.set(batch[j].id, offsets[j]);
      }
    }

    return nodes.length;
  }

  async ingestEdges(edges: Edge[]): Promise<number> {
    if (!this.conn) throw new Error('Not connected');

    // Create relationship table
    await this.conn.query(`
      CREATE REL TABLE IF NOT EXISTS CITES(FROM Paper TO Paper)
    `);

    const batchSize = 5000;
    for (let i = 0; i < edges.length; i += batchSize) {
      const batch = edges.slice(i, i + batchSize);
      const rels: { from: number; to: number }[] = [];
      for (const e of batch) {
        const from = this.nodeOffsetMap.get(e.source) ?? (await this.conn.getNodeOffset('Paper', e.source));
        const to = this.nodeOffsetMap.get(e.target) ?? (await this.conn.getNodeOffset('Paper', e.target));
        if (from != null && to != null) {
          rels.push({ from, to });
        }
      }
      if (rels.length > 0) {
        await this.conn.batchCreateRelationships('CITES', rels);
      }
    }

    return edges.length;
  }

  async traverse(sourceId: string, hops: number): Promise<number> {
    if (!this.conn) throw new Error('Not connected');

    // Use variable-length path for k-hop traversal
    const result = await this.conn.query(`
      MATCH path = (start:Paper {id: '${sourceId}'})-[:CITES*1..${hops}]->(end:Paper)
      RETURN DISTINCT end.id
      LIMIT 100000
    `);

    if ('err' in result) {
      throw new Error(`Query failed: ${errorMessageOf(result)}`);
    }

    const rows = await result.getAll();
    if ('err' in rows) {
      throw new Error(`Failed to get rows: ${(rows.err as Error).message}`);
    }
    result.close();
    return rows.length;
  }

  async runPageRank(iterations: number): Promise<number> {
    if (!this.conn) throw Error('Not connected');

    const start = performance.now();

    this.conn.runAlgorithmSync(
      'pagerank',
      JSON.stringify({
        nodeLabel: 'Paper',
        relType: 'CITES',
        dampingFactor: 0.85,
        maxIterations: iterations,
      })
    );

    const elapsed = performance.now() - start;
    return Math.round(elapsed);
  }

  getMemoryUsage(): number {
    // CongraphDB is embedded, use process memory
    return process.memoryUsage().rss;
  }

  // v0.1.6 Vector Search Methods
  async createVectorIndex(dimension: number, indexType: 'HNSW' | 'IVF'): Promise<number> {
    if (!this.conn) throw new Error('Not connected');
    
    // Create HNSW index on Paper table for title embeddings
    await this.conn.query(`
      CREATE HNSW INDEX ON Paper(embedding, dim=${dimension}, M=16, metric='cosine')
    `);
    
    return 1024 * 1024; // Dummy size for now
  }

  async vectorSearch(queryVector: number[], k: number): Promise<{ id: string; score: number }[]> {
    if (!this.conn) throw new Error('Not connected');
    
    const results = await this.conn.searchVectors('Paper', queryVector, k, 50, 'embedding');
    return results.map(r => ({ id: String(r.nodeId), score: r.distance }));
  }

  // v0.2.1 Graph RAG Methods
  async lightRagSearch(queryVector: number[], localK: number, globalK: number): Promise<{ local: any[]; global: any[] }> {
    if (!this.conn) throw new Error('Not connected');
    
    const results = await this.conn.lightRagSearch(queryVector, localK, globalK, 'Paper', 'Fact');
    return {
      local: results.localResults,
      global: results.globalResults
    };
  }

  async retrieveContextPaths(entityIds: string[], maxDepth: number): Promise<any> {
    if (!this.conn) throw new Error('Not connected');
    
    return await this.conn.retrieveContextPaths(entityIds, maxDepth);
  }

  private escapeString(str: string): string {
    return str.replace(/'/g, "\\'").replace(/"/g, '\\"');
  }
}
