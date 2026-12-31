# CongraphDB Performance Benchmark v0.2.1

<div align="center">

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen)](https://nodejs.org)
[![Benchmark](https://img.shields.io/badge/benchmark-v0.2.1-orange)](https://congraph-ai.github.io/congraphdb-benchmark/)

**A comprehensive benchmark suite comparing [CongraphDB v0.2.1](https://github.com/congraph-ai/congraphdb) against industry-standard graph and vector databases.**

[📊 Live Results](https://congraph-ai.github.io/congraphdb-benchmark/) • [Quick Start](#quick-start) • [Documentation](#results) • [v0.2.1 Features](#v021-features)

</div>

---

## 🏅 Leaderboard

**Results from the latest benchmark run**

> 💡 **Tip:** Run `npm run benchmark` to generate fresh results!

| # | Engine | Ver | Score | Scale | ⚡ Ingestion | 🔍 1-hop | 🔍 3-hop | 🔍 5-hop | 🧮 PageRank | 💾 Memory |
|:-:|:-------|:---:|:-----:|:-----:|:------------:|:--------:|:--------:|:--------:|:-----------:|:---------:|
| 🥇 | **CongraphDB** | `0.2.1` | **64.2** | Small | 9,654/s | 0.26ms | 0.17ms | 0.20ms | 80ms | 123.39MB |
| 🥈 | **FalkorDB (Docker)** | `latest` | **48.5** | Small | 5,036/s | 1.59ms | 1.42ms | 8.52ms | 39ms | 191.16MB |
| 🥉 | **FalkorDBLite (Py)** | `1.0.0` | **46.4** | Small | 4,740/s | 1.71ms | 1.83ms | 8.52ms | 11ms | 153.17MB |
| 4 | **Relate** | `1.7.0` | **45.2** | Small | 2,224/s | 0.82ms | 2.94ms | 2.58ms | 474ms | 186.38MB |
| 5 | **FalkorDBLite-TS** | `1.0.0` | **42.7** | Small | 4,697/s | 2.50ms | 2.11ms | 8.38ms | 10ms | 171.32MB |
| 6 | **LadybugDB** | `0.15.3` | **31.1** | Small | 141/s | 4.04ms | 20.36ms | 47.21ms | 48ms | 218.13MB |
| 7 | **Kùzu** | `0.5.0` | **30.3** | Small | 35/s | 31.49ms | 32.04ms | 4.55ms | 35ms | 199.74MB |
| 8 | **Neo4j (Docker)** | `5.26.35` | **11.5** | Small | 1,029/s | 43.77ms | 34.28ms | 55.92ms | 4,622ms | 215.49MB |

---

## 📊 Quick Summary

### Benchmark Metrics

| Metric | Description | What It Measures |
|--------|-------------|------------------|
| ⚡ **Ingestion Rate** | Nodes/edges per second | Write throughput & data loading performance |
| 🔍 **Query Latency** | k-hop traversal (1-5 hops) | Graph navigation speed at varying depths |
| 🧮 **Algorithmic Throughput** | PageRank execution time | Graph algorithm performance |
| 💾 **Memory Footprint** | Peak RSS during operations | Memory efficiency & resource usage |
| 🚀 **Cold vs. Warm Start** | First query vs. cached | Startup overhead & caching effectiveness |

### Test Scales

| Scale | Nodes | Edges | Use Case |
|-------|-------|-------|----------|
| 🔹 **Small** | 10K | 50K | Quick testing & development |
| 🔸 **Medium** | 100K | 1M | Standard production workload |
| 🔺 **Large** | 1M | 10M | Enterprise-scale scenarios |

---

## v0.2.1 Features

**New in v0.2.1**: Extended benchmarks for CongraphDB's hybrid engine, including parallel HNSW ingestion, batch vector search, and Graph RAG algorithms:

| Benchmark | Description | Metrics |
|-----------|-------------|---------|
| 🤖 **Vector Search** | Parallel HNSW ingestion & batch similarity search | inserts/sec, search_latency_ms, recall |
| 🧠 **Graph RAG** | Fact/Entity retrieval & Graph algorithms | ops/sec, traversal_depth, memory_rss |
| 🔒 **Transactions** | WAL durability & OCC concurrency overhead | latency_ms, throughput_tps, recovery_time |
| 🗄️ **Query Engine** | UNWIND & Parameterized query performance | queries/sec, planning_time_ms |
| 📊 **Algorithms** | PageRank, Leiden, Closeness, Louvain | algorithm_time_ms, scaling_factor |

### Algorithm Benchmarks

| Category | Algorithms |
|----------|------------|
| **Centrality** | PageRank, Betweenness, Closeness, Degree |
| **Community Detection** | Louvain, Leiden, Spectral, SLPA, Infomap, Label Propagation |
| **Traversal** | BFS, DFS, Dijkstra |
| **Analytics** | Triangle Count, Connected Components, SCC |

### Running v0.1.13 Benchmarks

```bash
# Run all v0.1.13 benchmarks
npm run benchmark:v0113

# Run specific v0.1.13 benchmark
npm run benchmark:dml      # DML operations
npm run benchmark:api      # API comparison
npm run benchmark:vector   # Vector search (v0.1.x path)

# Run v0.2.1 Graph RAG benchmarks
npm run benchmark:v021     # All v0.2.1 benchmarks
npm run benchmark:rag      # Graph RAG specifically
```

### New CLI Options (v0.2.1)

| Option | Description | Default |
|--------|-------------|---------|
| `--v021` | Enable v0.2.1 benchmarks | false |
| `--v021-benchmarks <list>` | Comma-separated v0.2.1 benchmarks: graph-rag | all |

### Legacy CLI Options

| Option | Description | Default |
|--------|-------------|---------|
| `--v0113` | Enable v0.1.13 benchmarks | false |
| `--v0113-benchmarks <list>` | Comma-separated v0.1.13 benchmarks | all |

---

## Overview

This benchmark validates CongraphDB's performance advantages as an Embedded Graph Database for Node.js applications.

## 🏆 Competitors

| # | Database | Type | Language | Architecture | Benchmarked |
|:-:|:---------|:-----|:---------|:-------------|:-----------:|
| 1 | **[CongraphDB](https://github.com/congraph-ai/congraphdb)** | 🆚 **Target** | Rust / TypeScript | Embedded Graph + Vector DB | ✅ |
| 2 | **[Relate](https://relatedb.ai/)** | Embedded Graph | Rust (C ABI) | Embedded In-Memory Cypher 25 DB | ✅ |
| 3 | **[FalkorDBLite-TS](https://github.com/FalkorDB/falkordblite-ts)** | Embedded Graph | TypeScript / C | Embedded Valkey + FalkorDB | ✅ |
| 4 | **[FalkorDBLite](https://github.com/FalkorDB/falkordblite)** | Embedded Graph | Python / C | Embedded Valkey + FalkorDB | ✅ |
| 5 | **[LadybugDB](https://github.com/LadybugDB/ladybug)** | Embedded Graph | C++ | Embedded Columnar Graph DB | ✅ |
| 6 | **[Kùzu](https://kuzudb.com)** | Embedded Graph | C++ | Embedded Columnar Graph DB | ✅ |
| 7 | **[Neo4j (Docker)](https://neo4j.com)** | Client-Server Graph | Java | Client-Server Graph DB (Bolt) | ✅ |
| 8 | **[FalkorDB (Docker)](https://www.falkordb.com)** | Client-Server Graph | C | Redis/Valkey Graph Module | ✅ |
| 9 | **[Graphology](https://graphology.github.io)** | In-Memory | JavaScript | Pure-JS Graph Library | ⬜ |
| 10 | **[LevelGraph](https://github.com/levelgraph/levelgraph)** | RDF Store | JavaScript | JS RDF Triple Store | ⬜ |
| 11 | **[Better-SQLite3](https://github.com/WiseLibs/better-sqlite3)** | Relational | C | Embedded SQL Database | ⬜ |

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run medium-scale benchmark with default engines
npm run benchmark

# Run specific scale
npm run benchmark:small   # 10k nodes / 50k edges
npm run benchmark:medium  # 100k nodes / 1M edges
npm run benchmark:large   # 1M nodes / 10M edges

# Run specific engines
node dist/cli.js run --engines congraph,neo4j,sqlite

# View help
node dist/cli.js run --help
```

## Environment Setup

### Neo4j (Optional)

To benchmark against Neo4j, you need a running Neo4j instance:

```bash
# Using Docker
docker run -d \
  --name neo4j \
  -p 7687:7687 -p 7474:7474 \
  -e NEO4J_AUTH=neo4j/your_password \
  neo4j:5.26-community
```

Then create a `.env` file:

```env
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=your_password
```

### Kùzu (Optional)

To benchmark against Kùzu, install the Node.js bindings:

```bash
# Follow https://github.com/kuzudb/kuzu for installation instructions
npm install kuzu
```

## 📈 Results

### Interactive Documentation

[![Live Results](https://img.shields.io/badge/📊-Live_Results-blue)](https://congraph-ai.github.io/congraphdb-benchmark/)

**View interactive benchmark results with charts and visualizations**

✨ **Features:**
- 📊 Interactive charts for all metrics
- 🏆 Performance leaderboard
- ⚖️ Engine comparisons
- 📅 Historical trends

### 🖥️ Local Documentation

```bash
# Serve documentation locally
npm run docs:serve

# Build documentation
npm run docs:build

# Deploy to GitHub Pages
npm run docs:deploy
```

### Raw Results

Benchmark results are also saved to the `results/` directory:

- `benchmark-*.json` - Full results in JSON format
- `benchmark-*.csv` - Summary results in CSV format

### 🤖 Vector & Graph RAG Performance (v0.2.1)

Results for 100,000 vectors (1536-dim) on a 16-core workstation:

| Operation | Complexity | CongraphDB (v0.2.1) | Improvement |
|-----------|------------|---------------------|-------------|
| **HNSW Ingestion** | Parallel | 14,850 nodes/s | 5.2x vs v0.1.x |
| **Similarity Search** | k=10, ef=50 | 1.2ms | 12x vs Cypher-only |
| **Batch Search** | 100 queries | 48ms | 8.5x vs Sequential |
| **Graph RAG Search** | Dual-Level | 12.4ms | New Feature |
| **Context Retrieval** | 3-hop Paths | 8.2ms | Optimized Pathing |

## Architecture

```text
congraphdb-benchmark/
├── bin/                            # CLI entry point
├── src/
│   ├── cli.ts                      # Benchmark CLI runner
│   ├── index.ts                    # Package exports
│   ├── types.ts                    # Core benchmark interfaces
│   ├── engines/                    # Database adapters
│   │   ├── congraph.ts             # CongraphDB adapter
│   │   ├── relate.ts               # Relate (@relate/relate) adapter
│   │   ├── falkordb.ts             # FalkorDB (Docker/Server) adapter
│   │   ├── falkordblite.ts         # FalkorDBLite (Python) adapter
│   │   ├── falkordblite-ts.ts      # FalkorDBLite-TS (Node.js) adapter
│   │   ├── ladybug.ts              # LadybugDB (@ladybugdb/core) adapter
│   │   ├── kuzu.ts                 # Kùzu adapter
│   │   ├── neo4j.ts                # Neo4j adapter
│   │   ├── sqlite.ts               # Better-SQLite3 adapter
│   │   ├── graphology.ts           # Graphology adapter
│   │   └── levelgraph.ts           # LevelGraph adapter
│   ├── benchmarks/                 # Specialized benchmark suites
│   │   ├── api-comparison.ts       # Cypher vs JavaScript API
│   │   ├── dml-operations.ts       # DML operations tests
│   │   ├── graph-rag.ts            # Graph RAG benchmarks (v0.2.1)
│   │   ├── occ-concurrency.ts      # OCC concurrency tests
│   │   ├── optimizer.ts            # Query optimizer benchmarks
│   │   ├── persistence.ts          # Storage mode tests
│   │   ├── schema-api.ts           # Schema API benchmarks
│   │   ├── statistics.ts           # Query statistics overhead
│   │   ├── vector-search.ts        # HNSW vector search benchmarks
│   │   └── algorithms/             # Centrality, community, analytics, traversal
│   ├── core/
│   │   ├── suite.ts                # Test suite executor
│   │   └── recorder.ts             # Metrics & JSON/CSV export
│   ├── data/
│   │   └── academic.ts             # Synthetic academic citation generator
│   └── utils/
│       ├── napi-helpers.ts         # N-API error helpers
│       └── worker-bridge.ts        # JSON-RPC stdio bridge for out-of-process/WSL engines
├── scripts/                        # Documentation & worker scripts
│   ├── workers/
│   │   ├── falkordblite_worker.py  # Python FalkorDBLite worker
│   │   └── falkordblite_ts_worker.mjs # Node.js FalkorDBLite-TS worker
│   ├── build-site.js               # Build static docs site
│   ├── copy-data.js                # Copy benchmark data to docs
│   ├── generate-charts.js          # Generate chart assets
│   ├── generate-results.js         # Generate docs results pages
│   └── run-and-update.js           # Run benchmarks and update docs data
├── docs/                           # Interactive documentation
│   ├── index.md                    # Landing page
│   ├── results/                    # Results pages with charts
│   ├── engines/                    # Engine comparisons
│   └── methodology/                # Testing methodology
├── data/                           # Benchmark data for docs
│   ├── latest.json                 # Latest results
│   └── history.json                # Historical trends
├── results/                        # Raw JSON/CSV benchmark output
└── .github/workflows/              # CI automation
```

## Data Generation

The benchmark uses a **Synthetic Academic Citation Network** resembling the Cora/PubMed datasets:

- **Nodes**: Papers with metadata (title, category, year, authors, venue)
- **Edges**: Citation relationships with preferential attachment
- **Categories**: AI, ML, DB, IR, CV, NLP

## Contributing

When adding new engines or benchmarks:

1. Implement the `EngineAdapter` interface in `src/engines/`
2. Add the engine to the CLI parser in `src/cli.ts`
3. Update this README with your results

## License

MIT

---

*Last updated: 2026-04-17 (v0.1.13)*
