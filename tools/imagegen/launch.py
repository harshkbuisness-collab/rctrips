#!/usr/bin/env python3
"""Run image jobs from a TSV, 3 at a time, via run.sh (Codex CLI + ChatGPT Plus).

Usage: python3 launch.py jobs.tsv
TSV columns (tab-separated, no header): name, refs (comma-separated or empty/-), prompt, orientation
"""
import csv, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
RUN = HERE / "run.sh"


def run(job):
    name, refs, prompt, orient = (job + ["", "", "", "square"])[:4]
    r = subprocess.run(["bash", str(RUN), name, refs or "-", prompt, orient or "square"],
                       stdin=subprocess.DEVNULL, capture_output=True, text=True)
    return name, r.returncode, (r.stdout + r.stderr).strip()


def main():
    if len(sys.argv) != 2:
        sys.exit("usage: python3 launch.py jobs.tsv")
    with open(sys.argv[1], newline="", encoding="utf-8") as f:
        jobs = [row for row in csv.reader(f, delimiter="\t") if row and row[0].strip() and not row[0].startswith("#")]
    failed = []
    with ThreadPoolExecutor(max_workers=3) as ex:
        for name, code, out in ex.map(run, jobs):
            print(out or f"{name}: exit {code}", flush=True)
            if code != 0:
                failed.append(name)
    print(f"\nDone: {len(jobs) - len(failed)}/{len(jobs)} ok" + (f", failed: {', '.join(failed)}" if failed else ""))
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
