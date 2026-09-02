import { EngineAdapter, GraphRAGResult } from '../types.js';

/**
 * Graph RAG Benchmark (v0.2.1)
 *
 * Evaluates specialized retrieval-augmented generation (RAG) APIs.
 * Tests local vs global context retrieval (LightRAG) and relational path discovery.
 */
export class GraphRAGBenchmark {
  private vectorDimension: number;
  private numQueries: number;
  private localK: number;
  private globalK: number;

  constructor(config: { dimension?: number; numQueries?: number; localK?: number; globalK?: number } = {}) {
    this.vectorDimension = config.dimension || 1536; // OpenAI default
    this.numQueries = config.numQueries || 50;
    this.localK = config.localK || 10;
    this.globalK = config.globalK || 10;
  }

  /**
   * Run the Graph RAG benchmark
   */
  async run(engine: EngineAdapter): Promise<GraphRAGResult | null> {
    if (!engine.lightRagSearch || !engine.retrieveContextPaths) {
      console.log('   ⚠️  Graph RAG APIs not supported by this engine');
      return null;
    }

    console.log(`   🧠 Graph RAG Benchmark (${this.vectorDimension}D, ${this.numQueries} queries)`);

    // 1. Benchmark LightRAG Search (Dual-level retrieval)
    const lightRagStart = performance.now();
    let totalEntities = 0;
    let totalFacts = 0;

    for (let i = 0; i < this.numQueries; i++) {
      const queryVector = this.generateRandomVector(this.vectorDimension);
      const results = await engine.lightRagSearch(queryVector, this.localK, this.globalK);
      totalEntities += results.local.length;
      totalFacts += results.global.length;
    }

    const lightRagTime = performance.now() - lightRagStart;
    const lightRagAvg = lightRagTime / this.numQueries;
    const lightRagQps = (this.numQueries / lightRagTime) * 1000;

    console.log(`      ✓ LightRAG Search: ${lightRagAvg.toFixed(2)}ms avg (${lightRagQps.toFixed(1)} QPS)`);

    // 2. Benchmark Context Path Retrieval
    const pathStart = performance.now();
    let totalPaths = 0;

    for (let i = 0; i < this.numQueries; i++) {
      // Use dummy entity IDs
      const entityIds = [`entity_${i}`, `entity_${i + 1}`, `entity_${i + 2}`];
      const result = await engine.retrieveContextPaths(entityIds, 3);
      if (result && result.paths) {
        totalPaths += result.paths.length;
      }
    }

    const pathTime = performance.now() - pathStart;
    const pathAvg = pathTime / this.numQueries;
    const pathQps = (this.numQueries / pathTime) * 1000;

    console.log(`      ✓ Context Paths: ${pathAvg.toFixed(2)}ms avg (${pathQps.toFixed(1)} QPS)`);

    return {
      lightRagLatencyMs: lightRagAvg,
      lightRagQps,
      contextPathLatencyMs: pathAvg,
      contextPathQps: pathQps,
      entitiesRetrieved: totalEntities,
      factsRetrieved: totalFacts,
      pathsFound: totalPaths
    };
  }

  private generateRandomVector(dimension: number): number[] {
    return Array.from({ length: dimension }, () => Math.random());
  }
}
