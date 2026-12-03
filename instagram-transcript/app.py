"""Web UI + JSON API. Run: python app.py  -> http://localhost:5000"""
import os
import traceback
from flask import Flask, jsonify, render_template, request, Response
from transcriber import transcribe_url, to_srt

app = Flask(__name__, template_folder=os.path.join(os.path.dirname(os.path.abspath(__file__)), "templates"))


@app.errorhandler(Exception)
def handle_error(e):
    """Show the real reason instead of a bare 500 page."""
    traceback.print_exc()
    code = getattr(e, "code", 500)
    return jsonify(error=f"{type(e).__name__}: {e}"), code if isinstance(code, int) else 500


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
        traceback.print_exc()
        return jsonify(error=f"Failed: {type(e).__name__}: {e}"), 502
    if data.get("format") == "srt":
        return Response(to_srt(result["segments"]), mimetype="text/plain")
    return jsonify(result)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", 5000)))
