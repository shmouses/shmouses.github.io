"""Run the offline budget, continuation, retrieval and whole-source examples."""
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

from context_lab import (
    Budget, Overlong, connect, ingest_document, load_document, map_reduce_count,
    replay, retrieval, submit, wire,
)


def main():
    chat_budget = Budget(360, 72, 24)
    text = "noise " * 200 + " beacon is cyan-7. " + "noise " * 200
    with TemporaryDirectory(prefix="context-lab-") as temp:
        path = Path(temp) / "course.sqlite"
        with closing(connect(path)) as db:
            submit(db, "demo", "r0", "FACT cyan-7", 0, chat_budget)
            for i in range(1, 9):
                submit(db, "demo", f"r{i}", str(i) + " chatter" * 9, i, chat_budget)
            try:
                submit(db, "demo", "whole-source", text, 9, chat_budget)
            except Overlong as exc:
                print("Route B:", exc)
            ingest_document(db, "demo", "source-v1", text)

        with closing(connect(path)) as db:
            rev, facts, tail, through, prompt = replay(db, "demo")
            print(f"Reopened revision {rev}, compacted through {through}, tail {[t[0] for t in tail]}")
            print(f"Kept facts {facts}; last prompt {len(wire(prompt))}/{chat_budget.limit} fixture units")
            result = submit(db, "demo", "recall", "Recall the marker.", rev, chat_budget)
            again = submit(db, "demo", "recall", "Recall the marker.", rev, chat_budget)
            print("Continuation:", result, "| duplicate returns saved result:", result == again)

            source = load_document(db, "demo", "source-v1")
            evidence = retrieval(source, "beacon", Budget(400, 64, 16))["evidence"]
            print("Retrieved source-v1 spans:", [(a, z) for a, z, _ in evidence], "of", len(source))
            count, spans, levels = map_reduce_count("beacon. " * 131, "beacon", Budget(180, 20, 10))
            print(f"Full scan: {count} matches, {len(spans)} map chunks, {levels} reduction levels")


if __name__ == "__main__":
    main()
