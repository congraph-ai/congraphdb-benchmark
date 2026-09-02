# CongraphDB Benchmark

Welcome to the official benchmark suite for **CongraphDB** - a comprehensive performance comparison of CongraphDB against competing graph databases.

## Overview

This benchmark suite evaluates graph database performance across key dimensions:

| Benchmark | Description |
|-----------|-------------|
| **Ingestion** | Time to bulk-import graph and vector data |
| **Traversal** | Query performance for graph walks |
| **Vector Search** | Latency and recall for HNSW similarity search |
| **Graph RAG** | Performance of fact/entity retrieval workflows |
| **PageRank** | Iterative algorithm execution |
| **Memory** | Memory efficiency and footprint |

## Engines Tested

- **CongraphDB** - Our high-performance graph database
- **Neo4j** - Industry-leading graph database
- **Kuzu** - Embedded graph database
- **SQLite** - Relational database with recursive CTEs
- **Graphology** - In-memory JavaScript graph library

## Quick Links

- [Leaderboard](results/leaderboard.md) - Overall performance comparison
- [Results](results/) - Detailed benchmark results
- [Methodology](methodology/) - How benchmarks are conducted
- [Dataset](methodology/dataset.md) - Test data description

---

Visit the [Results](results/) section to see detailed performance comparisons, or check out the [GitHub repository](https://github.com/congraph-ai/congraphdb-benchmark) to run benchmarks yourself.
