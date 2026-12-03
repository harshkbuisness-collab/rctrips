"""Web UI + JSON API. Run: python app.py  -> http://localhost:5000"""
import os
from flask import Flask, jsonify, render_template, request, Response
from transcriber import transcribe_url, to_srt

app = Flask(__name__)


@app.get("/")
def index():
    return render_template("index.html")


@app.post("/api/transcribe")
def api_transcribe():
    data = request.get_json(silent=True) or request.form
    url = (data.get("url") or "").strip()
    try:
        result = transcribe_url(url, data.get("language") or None, str(data.get("translate")).lower() == "true")
    except ValueError as e:
        return jsonify(error=str(e)), 400
    except Exception as e:  # download/transcription failure
        return jsonify(error=f"Failed: {e}"), 502
    if data.get("format") == "srt":
        return Response(to_srt(result["segments"]), mimetype="text/plain")
    return jsonify(result)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", 5000)))
