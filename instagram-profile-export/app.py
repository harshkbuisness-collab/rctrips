"""Instagram Profile Export: run `python app.py`, it opens http://localhost:5001"""
import os
import threading
import traceback
import uuid
import webbrowser

from flask import Flask, jsonify, render_template, request, send_file

from excel import write_excel
from scraper import IGError, fetch_profile, load_session, save_session

HERE = os.path.dirname(os.path.abspath(__file__))
EXPORTS = os.path.join(HERE, "exports")
PORT = int(os.getenv("PORT", 5001))
app = Flask(__name__, template_folder=os.path.join(HERE, "templates"))
jobs = {}


def run_job(job_id, link, max_posts):
    job = jobs[job_id]

    def progress(done, total, msg):
        job.update(done=done, total=total, message=msg)

    try:
        result = fetch_profile(link, max_posts, progress)
        path = write_excel(result, EXPORTS)
        job.update(status="done", file=os.path.basename(path), note=result["note"],
                   profile=result["profile"], posts=[{**p, "date": p["date"].strftime("%d-%b-%Y")}
                                                     for p in result["posts"]],
                   message=f"Done: {len(result['posts'])} posts saved to Excel.")
    except IGError as e:
        job.update(status="error", message=str(e))
    except Exception as e:
        traceback.print_exc()
        job.update(status="error", message=f"{type(e).__name__}: {e}")


@app.get("/")
def index():
    return render_template("index.html", has_session=bool(load_session()))


@app.post("/api/session")
def set_session():
    save_session((request.get_json(silent=True) or {}).get("sessionid", ""))
    return jsonify(ok=True, has_session=bool(load_session()))


@app.post("/api/export")
def export():
    data = request.get_json(silent=True) or {}
    job_id = uuid.uuid4().hex
    jobs[job_id] = {"status": "running", "done": 0, "total": 0, "message": "Starting..."}
    max_posts = int(data.get("max_posts") or 0)
    threading.Thread(target=run_job, args=(job_id, data.get("url", ""), max_posts), daemon=True).start()
    return jsonify(job_id=job_id)


@app.get("/api/status/<job_id>")
def status(job_id):
    return jsonify(jobs.get(job_id, {"status": "error", "message": "Unknown job"}))


@app.get("/download/<name>")
def download(name):
    return send_file(os.path.join(EXPORTS, os.path.basename(name)), as_attachment=True)


if __name__ == "__main__":
    threading.Timer(1.5, lambda: webbrowser.open(f"http://localhost:{PORT}")).start()
    app.run(host="127.0.0.1", port=PORT)
