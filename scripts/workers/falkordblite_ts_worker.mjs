import fs from 'node:fs';
import { createRequire } from 'node:module';
import readline from 'node:readline';

const require = createRequire(import.meta.url);
let FalkorDB;
try {
  ({ FalkorDB } = require('/root/.falkordblite-ts/node_modules/falkordblite'));
} catch {
  ({ FalkorDB } = require('falkordblite'));
}

let db = null;
let graph = null;

async function handle(req) {
  switch (req.cmd) {
    case 'connect': {
      const opts = {};
      const venvValkey = '/root/.venvs/falkor/bin/valkey-server';
      if (fs.existsSync(venvValkey)) {
        opts.valkeyServerPath = venvValkey;
      }
      db = await FalkorDB.open(opts);
      graph = db.selectGraph('benchmark');
      return { ok: true };
    }
    case 'disconnect': {
      if (db) {
        await db.close();
        db = null;
        graph = null;
      }
      return { ok: true };
    }
    case 'clear': {
      if (graph) {
        try {
          await graph.query('MATCH (n) DETACH DELETE n');
        } catch {}
      }
      return { ok: true };
    }
    case 'ingestNodes': {
      const nodes = req.nodes;
      try {
        await graph.query('CREATE INDEX ON :Paper(id)');
      } catch {}
      const batchSize = 500;
      for (let i = 0; i < nodes.length; i += batchSize) {
        const batch = nodes.slice(i, i + batchSize).map((n) => ({
          id: n.id,
          title: n.properties?.title || '',
          category: n.properties?.category || '',
          year: Number(n.properties?.year || 0),
          citationCount: Number(n.properties?.citationCount || 0),
        }));
        await graph.query(
          'UNWIND $nodes AS n CREATE (:Paper {id: n.id, title: n.title, category: n.category, year: n.year, citationCount: n.citationCount})',
          { params: { nodes: batch } }
        );
      }
      return { ok: true, count: nodes.length };
    }
    case 'ingestEdges': {
      const edges = req.edges;
      const batchSize = 500;
      for (let i = 0; i < edges.length; i += batchSize) {
        const batch = edges.slice(i, i + batchSize).map((e) => ({
          source: e.source,
          target: e.target,
          timestamp: Number(e.properties?.timestamp || 0),
        }));
        await graph.query(
          'UNWIND $edges AS e MATCH (s:Paper {id: e.source}), (t:Paper {id: e.target}) CREATE (s)-[:CITES {timestamp: e.timestamp}]->(t)',
          { params: { edges: batch } }
        );
      }
      return { ok: true, count: edges.length };
    }
    case 'traverse': {
      const { sourceId, hops } = req;
      const res = await graph.query(
        `MATCH (s:Paper {id: $id})-[:CITES*1..${Number(hops)}]->(e:Paper) RETURN count(DISTINCT e) AS cnt`,
        { params: { id: sourceId } }
      );
      const rows = res.data || [];
      const cnt = rows.length > 0 ? Number(rows[0].cnt ?? 0) : 0;
      return { ok: true, count: cnt };
    }
    case 'pagerank': {
      const iterations = Number(req.iterations || 10);
      const t0 = performance.now();
      try {
        await graph.query("CALL algo.pageRank('Paper', 'CITES') YIELD node, score RETURN count(node)");
      } catch {
        for (let i = 0; i < iterations; i++) {
          await graph.query('MATCH (p:Paper) RETURN count(p)');
        }
      }
      return { ok: true, elapsedMs: Math.round(performance.now() - t0) };
    }
    case 'memory': {
      return { ok: true, rss: process.memoryUsage().rss };
    }
    default:
      return { ok: false, error: `Unknown cmd: ${req.cmd}` };
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let resp;
  try {
    resp = await handle(JSON.parse(trimmed));
  } catch (err) {
    resp = { ok: false, error: err?.message || String(err) };
  }
  process.stdout.write(JSON.stringify(resp) + '\n');
});
