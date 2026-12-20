"""RC Humanizer: local web app. Run: python app.py  then open http://127.0.0.1:5000"""
import os

import anthropic
from flask import Flask, jsonify, request, send_from_directory

import detector
import humanizer

MAX_WORDS = int(os.environ.get("MAX_WORDS", "3000"))
app = Flask(__name__, static_folder="static")


@app.get("/")
def index():
    return send_from_directory("static", "index.html")


@app.get("/api/tones")
def tones():
    return jsonify(list(humanizer.TONES.keys()))


@app.post("/api/detect")
def detect():
    text = (request.get_json(force=True) or {}).get("text", "")
    return jsonify(detector.analyze(text))


@app.post("/api/humanize")
def humanize():
    d = request.get_json(force=True) or {}
    text = (d.get("text") or "").strip()
    words = len(text.split())
    if words < 20:
        return jsonify(error="Please enter at least 20 words."), 400
    if words > MAX_WORDS:
        return jsonify(error=f"Limit is {MAX_WORDS} words (you sent {words})."), 400
    try:
        outs = humanizer.humanize(
            text,
            tone=d.get("tone", "standard"),
            language=d.get("language", "auto"),
            enhanced=bool(d.get("enhanced")),
            variations=d.get("variations", 1),
        )
    except anthropic.AuthenticationError:
        return jsonify(error="API key missing or wrong. See README step 3."), 500
    except anthropic.RateLimitError:
        return jsonify(error="Rate limited. Wait a minute and try again."), 429
    except anthropic.APIConnectionError:
        return jsonify(error="Could not reach the Claude API. Check internet."), 502
    except (anthropic.APIStatusError, RuntimeError) as e:
        return jsonify(error=str(e)), 500
    return jsonify(
        input_score=detector.analyze(text)["overall"],
        results=[{"text": o, "analysis": detector.analyze(o)} for o in outs],
    )


if __name__ == "__main__":
    import threading, webbrowser
    port = int(os.environ.get("PORT", "5000"))
    threading.Timer(1.5, lambda: webbrowser.open(f"http://127.0.0.1:{port}")).start()
    print(f"RC Humanizer running at http://127.0.0.1:{port}  (close this window to stop)")
    app.run(host="127.0.0.1", port=int(os.environ.get("PORT", "5000")), debug=False)
