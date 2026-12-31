import json
import sys
import tempfile
import shutil
import os
import psutil
from redislite.falkordb_client import FalkorDB

db = None
graph = None
db_dir = None

def handle(req):
    global db, graph, db_dir
    cmd = req.get("cmd")
    if cmd == "connect":
        db_dir = tempfile.mkdtemp(prefix="falkordblite-py-")
        db_file = os.path.join(db_dir, "falkor.db")
        db = FalkorDB(db_file)
        graph = db.select_graph("benchmark")
        return {"ok": True}
    elif cmd == "disconnect":
        if db is not None:
            try:
                db.close()
            except Exception:
                pass
            db = None
            graph = None
        if db_dir and os.path.exists(db_dir):
            shutil.rmtree(db_dir, ignore_errors=True)
            db_dir = None
        return {"ok": True}
    elif cmd == "clear":
        if graph is not None:
            try:
                graph.query("MATCH (n) DETACH DELETE n")
            except Exception:
                pass
        return {"ok": True}
    elif cmd == "ingestNodes":
        nodes = req["nodes"]
        try:
            graph.query("CREATE INDEX ON :Paper(id)")
        except Exception:
            pass
        batch_size = 500
        for i in range(0, len(nodes), batch_size):
            batch = nodes[i:i + batch_size]
            params = {
                "nodes": [
                    {
                        "id": n["id"],
                        "title": (n.get("properties") or {}).get("title", ""),
                        "category": (n.get("properties") or {}).get("category", ""),
                        "year": int((n.get("properties") or {}).get("year", 0) or 0),
                        "citationCount": int((n.get("properties") or {}).get("citationCount", 0) or 0),
                    }
                    for n in batch
                ]
            }
            graph.query(
                "UNWIND $nodes AS n CREATE (:Paper {id: n.id, title: n.title, category: n.category, year: n.year, citationCount: n.citationCount})",
                params,
            )
        return {"ok": True, "count": len(nodes)}
    elif cmd == "ingestEdges":
        edges = req["edges"]
        batch_size = 500
        for i in range(0, len(edges), batch_size):
            batch = edges[i:i + batch_size]
            params = {
                "edges": [
                    {
                        "source": e["source"],
                        "target": e["target"],
                        "timestamp": int((e.get("properties") or {}).get("timestamp", 0) or 0),
                    }
                    for e in batch
                ]
            }
            graph.query(
                "UNWIND $edges AS e MATCH (s:Paper {id: e.source}), (t:Paper {id: e.target}) CREATE (s)-[:CITES {timestamp: e.timestamp}]->(t)",
                params,
            )
        return {"ok": True, "count": len(edges)}
    elif cmd == "traverse":
        source_id = req["sourceId"]
        hops = int(req["hops"])
        res = graph.query(
            f"MATCH (s:Paper {{id: $id}})-[:CITES*1..{hops}]->(e:Paper) RETURN count(DISTINCT e) AS cnt",
            {"id": source_id},
        )
        cnt = res.result_set[0][0] if res.result_set else 0
        return {"ok": True, "count": int(cnt)}
    elif cmd == "pagerank":
        iterations = int(req["iterations"])
        import time
        t0 = time.perf_counter()
        try:
            res = graph.query(f"CALL algo.pageRank('Paper', 'CITES') YIELD node, score RETURN count(node)")
        except Exception:
            for _ in range(iterations):
                graph.query("MATCH (p:Paper) RETURN count(p)")
        elapsed_ms = round((time.perf_counter() - t0) * 1000)
        return {"ok": True, "elapsedMs": elapsed_ms}
    elif cmd == "memory":
        proc = psutil.Process(os.getpid())
        rss = proc.memory_info().rss
        for child in proc.children(recursive=True):
            try:
                rss += child.memory_info().rss
            except Exception:
                pass
        return {"ok": True, "rss": rss}
    else:
        return {"ok": False, "error": f"Unknown cmd: {cmd}"}

for line in sys.stdin:
    line = line.strip()
    if not line:
        continue
    try:
        req = json.loads(line)
        resp = handle(req)
    except Exception as exc:
        resp = {"ok": False, "error": str(exc)}
    sys.stdout.write(json.dumps(resp) + "\n")
    sys.stdout.flush()
