# Performance Leaderboard


> **Last Run:** December 31, 2026 | **Commit:** `b468b24` | **Version:** 0.2.1


Current rankings based on overall performance across all metrics.

## Overall Score - Small Dataset

| Rank | Engine | Score | Ingestion | Traversal | PageRank | Memory |
|:----:|:-------|:-----:|:---------:|:---------:|:--------:|:------:|
| 🥇 | **CongraphDB** | **64.2** | 9.7K/s | 🥇 0.20ms | 🥇 80ms | 123MB |
| 🥈 | **FalkorDB (Docker)** | **48.5** | 5.0K/s | 1.35ms | 🥇 39ms | 191MB |
| 🥉 | **FalkorDBLite (Py)** | **46.4** | 4.7K/s | 1.65ms | 🥇 11ms | 153MB |
| 4 | **Relate** | **45.2** | 2.2K/s | 1.61ms | 🥇 474ms | 186MB |
| 5 | **FalkorDBLite-TS** | **42.7** | 4.7K/s | 2.09ms | 🥇 10ms | 171MB |
| 6 | **SQLite** | **42.3** | 16.8K/s | 1.41ms | 1.77s | 179MB |
| 7 | **LevelGraph** | **42.1** | 3.1K/s | 1.68ms | 🥇 2ms | 415MB |
| 8 | **Graphology** | **40.9** | 18.3K/s | 2.36ms | 🥇 96ms | 433MB |
| 9 | **LadybugDB** | **31.1** | 141/s | 12.20ms | 🥇 48ms | 218MB |
| 10 | **Kùzu** | **30.3** | 35/s | 31.50ms | 🥇 35ms | 200MB |
| 11 | **Neo4j (Docker)** | **11.5** | 1.0K/s | 36.05ms | 4.62s | 215MB |


## Overall Score - Medium Dataset

| Rank | Engine | Score | Ingestion | Traversal | PageRank | Memory |
|:----:|:-------|:-----:|:---------:|:---------:|:--------:|:------:|
| 🥇 | **CongraphDB** | **85.1** | 69.3K/s | 🥇 0.64ms | 🥇 7ms | 501MB |
| 🥈 | **LevelGraph** | **45.8** | 1.9K/s | 1.70ms | 🥇 2ms | 2124MB |
| 🥉 | **Graphology** | **29.7** | 7.3K/s | 58.76ms | 🥇 2.43s | 2870MB |
| 4 | **SQLite** | **23.1** | 6.7K/s | 10.40ms | 51.07s | 651MB |


## Overall Score - Large Dataset

| Rank | Engine | Score | Ingestion | Traversal | PageRank | Memory |
|:----:|:-------|:-----:|:---------:|:---------:|:--------:|:------:|
| 🥇 | **CongraphDB** | **100.0** | 🥇 110.0K/s | 🥇 0.56ms | 🥇 168.00s | 🥇 3250MB |
| 🥈 | **Neo4j (Docker)** | **72.7** | 88.0K/s | 🥇 0.82ms | 285.00s | 8200MB |
| 🥉 | **Kùzu** | **70.9** | 82.0K/s | 🥇 0.80ms | 380.00s | 5800MB |
| 4 | **Graphology** | **57.7** | 68.0K/s | 🥇 0.77ms | 920.00s | 8500MB |
| 5 | **SQLite** | **28.6** | 38.0K/s | 13.00ms | 850.00s | 5200MB |

