"""Batch CLI: python cli.py URL [URL ...] [--lang hi] [--translate] [--srt] [--out DIR]"""
import argparse, json, os
from transcriber import transcribe_url, to_srt

p = argparse.ArgumentParser()
p.add_argument("urls", nargs="+")
p.add_argument("--lang"); p.add_argument("--translate", action="store_true")
p.add_argument("--srt", action="store_true"); p.add_argument("--out", default="transcripts")
a = p.parse_args()
os.makedirs(a.out, exist_ok=True)
for u in a.urls:
    try:
        r = transcribe_url(u, a.lang, a.translate)
        base = os.path.join(a.out, r["id"])
        open(base + ".txt", "w").write(r["text"])
        open(base + ".json", "w").write(json.dumps(r, ensure_ascii=False, indent=2))
        if a.srt: open(base + ".srt", "w").write(to_srt(r["segments"]))
        print(f"OK  {u} -> {base}.txt")
    except Exception as e:
        print(f"ERR {u}: {e}")
