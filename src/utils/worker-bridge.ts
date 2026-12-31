import { spawn, ChildProcess } from 'node:child_process';
import { createInterface } from 'node:readline';

/**
 * Lightweight newline-delimited JSON RPC bridge over stdin/stdout for
 * out-of-process or WSL-hosted database engines (e.g. falkordblite, falkordblite-ts).
 */
export class WorkerBridge {
  private proc: ChildProcess | null = null;
  private pending: Array<{
    resolve: (value: any) => void;
    reject: (reason?: any) => void;
  }> = [];

  constructor(
    private readonly command: string,
    private readonly args: string[],
    private readonly label: string
  ) {}

  start(): void {
    if (this.proc) return;
    this.proc = spawn(this.command, this.args, {
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    const rl = createInterface({ input: this.proc.stdout!, crlfDelay: Infinity });
    rl.on('line', (line) => {
      const next = this.pending.shift();
      if (!next) return;
      try {
        const parsed = JSON.parse(line);
        if (parsed.ok) {
          next.resolve(parsed);
        } else {
          next.reject(new Error(parsed.error || `[${this.label}] Worker error`));
        }
      } catch (err) {
        next.reject(err);
      }
    });

    this.proc.stderr?.on('data', (chunk) => {
      const msg = chunk.toString().trim();
      if (msg && process.env.DEBUG_WORKERS) {
        console.error(`[${this.label}:stderr] ${msg}`);
      }
    });

    this.proc.on('exit', (code) => {
      while (this.pending.length > 0) {
        const next = this.pending.shift()!;
        next.reject(new Error(`[${this.label}] Worker exited with code ${code}`));
      }
      this.proc = null;
    });
  }

  call<T = any>(payload: Record<string, any>): Promise<T> {
    if (!this.proc || !this.proc.stdin) {
      return Promise.reject(new Error(`[${this.label}] Worker not started`));
    }
    return new Promise<T>((resolve, reject) => {
      this.pending.push({ resolve, reject });
      this.proc!.stdin!.write(JSON.stringify(payload) + '\n');
    });
  }

  async stop(): Promise<void> {
    if (!this.proc) return;
    try {
      this.proc.stdin?.end();
      this.proc.stdout?.destroy();
      this.proc.stderr?.destroy();
      this.proc.kill('SIGKILL');
      this.proc.unref();
    } catch {
      // ignore
    }
    this.proc = null;
  }
}

export function toWslPath(winPath: string): string {
  const normalized = winPath.replace(/\\/g, '/');
  const match = normalized.match(/^([A-Za-z]):\/(.*)$/);
  if (match) {
    return `/mnt/${match[1].toLowerCase()}/${match[2]}`;
  }
  return normalized;
}
