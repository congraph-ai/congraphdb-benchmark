import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { EngineAdapter, Node, Edge } from '../types.js';
import { WorkerBridge, toWslPath } from '../utils/worker-bridge.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const WORKER_PATH = resolve(__dirname, '../../scripts/workers/falkordblite_worker.py');

/**
 * FalkorDBLite (Python) Engine Adapter
 *
 * Runs the Python `falkordblite` package (`redislite.falkordb_client.FalkorDB`)
 * natively on Linux/macOS or via WSL on Windows.
 */
export class FalkorDBLiteEngine implements EngineAdapter {
  name = 'falkordblite' as const;
  private bridge: WorkerBridge | null = null;
  private lastRss = 0;

  async connect(): Promise<void> {
    if (process.platform === 'win32') {
      this.bridge = new WorkerBridge(
        'wsl',
        ['/root/.venvs/falkor/bin/python', toWslPath(WORKER_PATH)],
        'FalkorDBLite-Py'
      );
    } else {
      this.bridge = new WorkerBridge('python3', [WORKER_PATH], 'FalkorDBLite-Py');
    }

    this.bridge.start();
    await this.bridge.call({ cmd: 'connect' });
    console.log('  [FalkorDBLite-Py] Connected to embedded Valkey+FalkorDB');
  }

  async disconnect(): Promise<void> {
    if (this.bridge) {
      try {
        await this.bridge.call({ cmd: 'disconnect' });
      } finally {
        await this.bridge.stop();
        this.bridge = null;
      }
    }
  }

  async clear(): Promise<void> {
    if (!this.bridge) throw new Error('Not connected');
    await this.bridge.call({ cmd: 'clear' });
  }

  async ingestNodes(nodes: Node[]): Promise<number> {
    if (!this.bridge) throw new Error('Not connected');
    const res = await this.bridge.call({ cmd: 'ingestNodes', nodes });
    await this.refreshMemory();
    return res.count;
  }

  async ingestEdges(edges: Edge[]): Promise<number> {
    if (!this.bridge) throw new Error('Not connected');
    const res = await this.bridge.call({ cmd: 'ingestEdges', edges });
    await this.refreshMemory();
    return res.count;
  }

  async traverse(sourceId: string, hops: number): Promise<number> {
    if (!this.bridge) throw new Error('Not connected');
    const res = await this.bridge.call({ cmd: 'traverse', sourceId, hops });
    return res.count;
  }

  async runPageRank(iterations: number): Promise<number> {
    if (!this.bridge) throw new Error('Not connected');
    const res = await this.bridge.call({ cmd: 'pagerank', iterations });
    await this.refreshMemory();
    return res.elapsedMs;
  }

  private async refreshMemory(): Promise<void> {
    if (!this.bridge) return;
    try {
      const res = await this.bridge.call({ cmd: 'memory' });
      if (typeof res.rss === 'number') this.lastRss = res.rss;
    } catch {
      // ignore
    }
  }

  getMemoryUsage(): number {
    return this.lastRss || process.memoryUsage().rss;
  }
}
