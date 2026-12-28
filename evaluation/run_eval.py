"""Test the RuleWise pipeline on a question file. Reads the app and the database, changes neither.

Run from the project root:
    venv/bin/python evaluation/run_eval.py evaluation/questions.json evaluation/results.json
"""
import copy
import json
import os
import re
import shutil
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT))

# ChromaDB writes to its files even when it is only opened. app/db.py uses the relative path
# "chroma_db", so work inside a temporary folder that holds a copy. The real one is never opened.
ARGS = [Path(a).resolve() for a in sys.argv[1:3]]
WORK_DIR = tempfile.TemporaryDirectory()
shutil.copytree(ROOT / "chroma_db", Path(WORK_DIR.name) / "chroma_db")
os.chdir(WORK_DIR.name)

from rank_bm25 import BM25Okapi

from app.db import get_collection
from app.services.llm import LLM
from app.services.reranker import Reranker
from app.services.retriever import Retriever

APP_TOP_K = 10


def squash(text):
    return " ".join(text.split())


def tokenize(text):
    return re.findall(r"[a-z0-9]+", text.lower())


def rank_of(ids, right):
    """Position (from 1) of the first right chunk, or None."""
    return next((i for i, x in enumerate(ids, 1) if x in right), None)


def main(question_file, result_file):
    questions = json.loads(Path(question_file).read_text())

    collection = get_collection()
    retriever, reranker, llm = Retriever(collection), Reranker(), LLM()

    stored = collection.get()
    ids, docs, metas = stored["ids"], stored["documents"], stored["metadatas"]
    id_of = dict(zip(docs, ids))
    assert len(id_of) == len(ids), "two chunks have the same text"
    chunk_of = {
        i: {"text": d, "page": m["page"], "file_name": m["file_name"]}
        for i, d, m in zip(ids, docs, metas)
    }
    bm25 = BM25Okapi([tokenize(d) for d in docs])

    # Check every proof before spending time on the LLM.
    for q in questions:
        q["right"] = [
            i for i, d, m in zip(ids, docs, metas)
            if squash(q["proof"]) in squash(d)
            and m["page"] == q["page"] and m["file_name"] == q["file_name"]
        ]
        assert q["right"], f"proof not found in any chunk: {q['id']} {q['proof']}"
    print(f"{len(questions)} proofs found, {len(ids)} chunks", flush=True)

    results = []
    for q in questions:
        text, right = q["question"], set(q["right"])

        full = [id_of[c["text"]] for c in retriever.search(text, len(ids), 2.0)]

        # Same three steps as app/routers/ask.py
        fetched = retriever.search(text, APP_TOP_K)
        if fetched:
            top = reranker.rerank(text, copy.deepcopy(fetched))
            answer = llm.generate(text, top)
        else:
            top, answer = [], "Information not found in the rulebook"
        fetched_ids = [id_of[c["text"]] for c in fetched]
        top_ids = [id_of[c["text"]] for c in top]

        scores = bm25.get_scores(tokenize(text))
        order = sorted(range(len(ids)), key=lambda n: -scores[n])
        bm25_ids = [ids[n] for n in order if scores[n] > 0]

        # What if BM25 results were added to the vector results? (only a test, not app code)
        pool = list(dict.fromkeys(fetched_ids + bm25_ids[:APP_TOP_K]))
        hybrid = reranker.rerank(text, [copy.deepcopy(chunk_of[i]) for i in pool])
        hybrid_ids = [id_of[c["text"]] for c in hybrid]
        # Rank inside the reranked list, to see how close a miss was
        rerank_all = reranker.rerank(text, copy.deepcopy(fetched), top_n=len(ids)) if fetched else []

        # Extra checks, only for search misses: is the 0.75 distance limit the real cause,
        # and does the LLM answer correctly when it gets the hybrid chunks?
        missed = not right & set(fetched_ids)
        no_limit = reranker.rerank(text, retriever.search(text, APP_TOP_K, 2.0)) if missed else []
        no_limit_ids = [id_of[c["text"]] for c in no_limit]

        near = collection.query(query_embeddings=[retriever._embed(f"task: search result | query: {text}")],
                                n_results=len(ids))
        distance = dict(zip(near["ids"][0], near["distances"][0]))

        r = {
            "id": q["id"], "question": text, "correct_answer": q["correct_answer"],
            "file_name": q["file_name"], "page": q["page"], "right_chunks": q["right"],
            "vector_rank": rank_of(full, right),
            "vector_returned": len(full),
            "bm25_rank": rank_of(bm25_ids, right),
            "fetched_count": len(fetched),
            "in_fetched_10": bool(right & set(fetched_ids)),
            "rerank_position": rank_of([id_of[c["text"]] for c in rerank_all], right),
            "in_final_3": bool(right & set(top_ids)),
            "final_3": top_ids,
            "hybrid_final_3": hybrid_ids,
            "in_hybrid_final_3": bool(right & set(hybrid_ids)),
            "app_answer": answer,
            "right_chunk_distance": round(min(distance[i] for i in right if i in distance), 3),
            "in_final_3_without_distance_limit": bool(right & set(no_limit_ids)) if missed else None,
            "no_limit_final_3": no_limit_ids,
            "hybrid_answer": llm.generate(text, hybrid) if missed else None,
        }
        results.append(r)
        Path(result_file).write_text(json.dumps(results, indent=2, ensure_ascii=False))
        print(
            f"\n{r['id']}. {text}\n   vec={r['vector_rank']}/{len(full)} bm25={r['bm25_rank']} "
            f"fetched={len(fetched)} in10={r['in_fetched_10']} rr={r['rerank_position']} "
            f"in3={r['in_final_3']} hybrid3={r['in_hybrid_final_3']}\n"
            f"   right={q['right']}\n   final={top_ids}\n   OK : {q['correct_answer']}\n   APP: {answer}\n"
            f"   dist={r['right_chunk_distance']} nolimit3={r['in_final_3_without_distance_limit']} "
            f"hyb={hybrid_ids} HYB-ANS: {r['hybrid_answer']}",
            flush=True,
        )


if __name__ == "__main__":
    main(*ARGS)
