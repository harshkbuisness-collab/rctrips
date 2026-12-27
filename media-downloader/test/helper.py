"""Runs the real helper against a local video. Usage: python test/helper.py <python of a venv with yt-dlp> <output folder>"""
import http.client, json, os, pathlib, subprocess, sys, time
py, out = sys.argv[1:3]
helper = pathlib.Path(__file__).resolve().parent.parent / "helper" / "helper.py"
env = {"MEDIA_HELPER_TEST_URL": "http://127.0.0.1:8099/{}.mp4", "MEDIA_HELPER_FOLDER": out, "HOME": out, "PATH": "/nonexistent"}  # no system ffmpeg
p = subprocess.Popen([py, str(helper)], env=env)
def call(path, body=None, method="POST", **headers):
    c = http.client.HTTPConnection("127.0.0.1", 47615, timeout=10)
    c.request(method, "/" + path, json.dumps(body or {}), {"X-Media-Helper": "1", **headers})
    r = c.getresponse(); raw = r.read()
    return r.status, json.loads(raw) if raw[:1] == b"{" else raw
def finish(body, seconds=60):
    job = call("start", body)[1]["id"]; seen = []
    for _ in range(seconds * 5):
        s = call("status", {"id": job})[1]
        if s["text"] not in seen: seen.append(s["text"])
        if s["state"] != "working": return s, seen
        time.sleep(.2)
    raise SystemExit("timeout")
try:
    for _ in range(50):
        try: call("ping"); break
        except OSError: time.sleep(.2)
    assert call("ping")[1] == {"version": 1}
    assert call("ping", Origin="chrome-extension://abc")[0] == 200
    assert call("ping", Origin="https://evil.example")[0] == 403
    assert call("ping", Host="evil.example")[0] == 403
    assert call("ping", **{"X-Media-Helper": "0"})[0] == 403
    assert call("ping", method="GET")[0] == 501
    good = {"video": "abcdefghijk", "format": "mp4", "quality": "1080"}
    for bad in ({"video": "--exec=calc"}, {"video": "a/../../etc"}, {"format": "exe"}, {"quality": "9"}):
        assert "error" in call("start", {**good, **bad})[1], bad
    for body in (good, {**good, "format": "mp3"}, {**good, "format": "mp3"}):
        s, seen = finish(body); print(s, seen)
        assert s["state"] == "done" and (pathlib.Path(out) / s["file"]).stat().st_size > 10000
    s, _ = finish({**good, "video": "missing0000"}); print(s)
    assert s["state"] == "failed" and "404" in s["message"]
    job = call("start", good)[1]["id"]; time.sleep(.5)
    assert call("cancel", {"id": job})[1]["state"] == "cancelled"
    second = subprocess.run([py, str(helper)], env=env, capture_output=True, text=True, timeout=10)
    assert "already running" in second.stderr
    print("HELPER ALL OK")
finally:
    p.terminate()
