"""YouTube helper: downloads videos and MP3 with yt-dlp when the browser extension asks.

Listens only on this computer (127.0.0.1) and only answers the extension.
"""
import json
import os
import re
import subprocess
import sys
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PORT = 47615
HERE = Path(__file__).resolve().parent
LAST_UPDATE = HERE / "last-update.txt"
VIDEO_PAGE = os.getenv("MEDIA_HELPER_TEST_URL", "https://www.youtube.com/watch?v={}")
NO_WINDOW = {"creationflags": 0x08000000} if os.name == "nt" else {}
QUALITY = {"best": "res", "1080": "res:1080", "720": "res:720", "480": "res:480"}
UTF8 = {**os.environ, "PYTHONUTF8": "1", "PYTHONIOENCODING": "utf-8"}

jobs = {}
update_lock = threading.Lock()


def downloads_folder() -> Path:
    if os.getenv("MEDIA_HELPER_FOLDER"):
        return Path(os.environ["MEDIA_HELPER_FOLDER"])
    if os.name == "nt":  # the folder may have been moved to another drive
        import winreg
        try:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders") as key:
                return Path(os.path.expandvars(winreg.QueryValueEx(key, "{374DE290-123F-4565-9164-39C4925E467B}")[0]))
        except OSError:
            pass
    return Path.home() / "Downloads"


def python_exe() -> str:
    return str(Path(sys.executable).with_name("python.exe")) if os.name == "nt" else sys.executable


def update_ytdlp(max_age_days: float) -> bool:
    """YouTube changes often; yt-dlp must stay fresh. True if an update was run."""
    with update_lock:
        age = time.time() - LAST_UPDATE.stat().st_mtime if LAST_UPDATE.exists() else 1e9
        if age < max_age_days * 86400:
            return False
        done = subprocess.run([python_exe(), "-m", "pip", "install", "-q", "-U", "yt-dlp[default]", "deno"],
                              capture_output=True, env=UTF8, **NO_WINDOW)
        if done.returncode == 0:
            LAST_UPDATE.write_text("ok")
        return done.returncode == 0


def command(job) -> list:
    import imageio_ffmpeg
    deno = Path(python_exe()).with_name("deno.exe" if os.name == "nt" else "deno")
    cmd = [python_exe(), "-m", "yt_dlp", "--ignore-config", "--no-playlist", "--newline", "--no-simulate", "--no-mtime",
           "--windows-filenames", "--ffmpeg-location", imageio_ffmpeg.get_ffmpeg_exe(),
           "--progress", "--progress-template", "download:PROGRESS %(progress._percent_str)s",
           "--print", "after_move:FILE %(filepath)s",
           "-P", str(downloads_folder())]
    if deno.exists():
        cmd += ["--js-runtimes", f"deno:{deno}"]
    if job["format"] == "mp3":
        cmd += ["-f", "ba/b", "-x", "--audio-format", "mp3", "--audio-quality", "0", "-o", "%(title).150B [%(id)s].%(ext)s"]
    else:
        # "res" counts the shorter side, so vertical Shorts are handled correctly. H.264 + AAC plays everywhere.
        cmd += ["-f", "bv*+ba/b", "-S", QUALITY[job["quality"]] + ("" if job["quality"] == "best" else ",vcodec:h264,acodec:aac"),
                "--merge-output-format", "mp4/mkv", "-o", "%(title).150B [%(id)s] %(height)sp.%(ext)s"]
    return cmd + ["--", job["url"]]


def explain(error: str) -> str:
    if "not a bot" in error:
        return "YouTube wants to check that you are not a bot. Wait an hour or restart your internet router, then try again."
    if "Private video" in error or "members-only" in error or "confirm your age" in error:
        return "This video is private, members-only or age-restricted, so it cannot be downloaded."
    return f"Download failed: {re.sub(r'^ERROR: ', '', error)[:250]}"


def download(job, retry=True):
    errors, part = [], 0
    job["process"] = process = subprocess.Popen(command(job), stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                                stdin=subprocess.DEVNULL, text=True, encoding="utf-8", errors="replace", env=UTF8, **NO_WINDOW)
    if job["state"] == "cancelled":
        stop(process)
    last = 101.0
    for line in process.stdout:
        line = line.strip()
        if line.startswith("PROGRESS"):
            found = re.search(r"([\d.]+)%", line)
            if found:
                now = float(found[1])
                part += now < last - 50 or last == 101.0  # picture and sound come as two parts
                last = now
                job["text"] = f"{now:.0f}%" + (" (sound)" if part > 1 else "")
        elif line.startswith("FILE "):
            job["file"] = Path(line[5:]).name
        elif line.startswith("ERROR"):
            errors.append(line)
        elif line.startswith(("[Merger]", "[ExtractAudio]")):
            job["text"] = "finishing…"
    code = process.wait()
    if job["state"] == "cancelled":
        return
    if code == 0 and job["file"]:
        job["state"] = "done"
    elif retry and "not a bot" not in " ".join(errors):
        job["text"] = "updating…"
        if update_ytdlp(0.25):  # most failures are cured by a newer yt-dlp
            return download(job, retry=False)
        job.update(state="failed", message=explain(errors[-1] if errors else "unknown reason"))
    else:
        job.update(state="failed", message=explain(errors[-1] if errors else "unknown reason"))


def run(job):
    try:
        download(job)
    except Exception as e:  # shown in the browser
        if job["state"] != "cancelled":
            job.update(state="failed", message=f"Helper problem: {type(e).__name__}: {e}")


def stop(process):
    if os.name == "nt":  # also stops ffmpeg started by yt-dlp
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(process.pid)], capture_output=True, **NO_WINDOW)
    else:
        process.terminate()


class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        origin = self.headers.get("Origin", "")
        allowed = (self.headers.get("X-Media-Helper") == "1"
                   and self.headers.get("Host") == f"127.0.0.1:{PORT}"
                   and (not origin or origin.startswith("chrome-extension://")))
        if not allowed:
            return self.answer({"error": "Not allowed"}, 403)
        try:
            body = json.loads(self.rfile.read(min(int(self.headers.get("Content-Length", 0)), 10000)) or b"{}")
            self.answer(self.act(self.path.strip("/"), body))
        except Exception as e:
            self.answer({"error": f"{type(e).__name__}: {e}"}, 400)

    def act(self, path, body):
        if path == "ping":
            return {"version": 1}
        if path == "start":
            video, fmt, quality = str(body.get("video")), body.get("format"), str(body.get("quality"))
            if not re.fullmatch(r"[\w-]{11}", video, re.ASCII) or fmt not in ("mp4", "mp3") or quality not in QUALITY:
                return {"error": "Wrong request"}
            job_id = uuid.uuid4().hex
            jobs[job_id] = job = {"url": VIDEO_PAGE.format(video), "format": fmt, "quality": quality,
                                  "state": "working", "text": "…", "file": "", "message": ""}
            threading.Thread(target=run, args=(job,), daemon=True).start()
            return {"id": job_id}
        job = jobs.get(body.get("id"))
        if not job:
            return {"error": "This download is not known any more. Try again."}
        if path == "cancel" and job["state"] == "working":
            job["state"] = "cancelled"
            if job.get("process"):
                stop(job["process"])
        return {k: job[k] for k in ("state", "text", "file", "message")}

    def answer(self, data, code=200):
        raw = json.dumps(data).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    ThreadingHTTPServer.allow_reuse_address = os.name != "nt"  # on Windows a second copy must fail, not share the port
    try:
        server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    except OSError:
        sys.exit("The helper is already running.")
    if not os.getenv("MEDIA_HELPER_TEST_URL"):
        threading.Thread(target=update_ytdlp, args=(3,), daemon=True).start()
    print("YouTube helper is running.") if sys.stdout else None
    server.serve_forever()
