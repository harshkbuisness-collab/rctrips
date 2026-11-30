#!/usr/bin/env python3
"""Usage: launch.py jobs.tsv  (columns: name, refs, prompt, orientation) - runs 3 jobs in parallel."""
import csv, subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
RUN = os.path.join(os.path.dirname(os.path.abspath(__file__)), "run.sh")
def job(row):
    name, refs, prompt = row[0], row[1] if len(row) > 1 else "", row[2]
    orient = row[3] if len(row) > 3 and row[3] else "square"
    r = subprocess.run(["bash", RUN, name, refs, prompt, orient], capture_output=True, text=True)
    return (r.stdout or r.stderr).strip()
rows = [r for r in csv.reader(open(sys.argv[1]), delimiter="\t") if r and r[0] != "name" and not r[0].startswith("#")]
with ThreadPoolExecutor(max_workers=3) as ex:
    for out in ex.map(job, rows): print(out)
