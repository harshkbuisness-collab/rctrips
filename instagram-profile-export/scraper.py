"""Fetch all posts/reels of an Instagram profile with views, likes, comments."""
import os
import re
import time
from datetime import datetime
from http.cookiejar import MozillaCookieJar

import requests

HERE = os.path.dirname(os.path.abspath(__file__))
SESSION_FILE = os.path.join(HERE, "session.txt")  # your Instagram sessionid (optional)
COOKIES_FILE = os.path.join(HERE, "cookies.txt")  # or a cookies.txt export (optional)
APP_ID = "936619743392459"  # Instagram web app id, sent by the instagram.com website itself
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0 Safari/537.36")


class IGError(Exception):
    pass


def parse_username(text: str) -> str:
    text = text.strip().lstrip("@")
    m = re.search(r"instagram\.com/([A-Za-z0-9._]+)", text)
    name = m.group(1) if m else text
    if name.lower() in ("p", "reel", "reels", "stories", "explore") or not re.fullmatch(r"[A-Za-z0-9._]{1,30}", name):
        raise IGError("Please give a profile link like https://www.instagram.com/username/")
    return name


def load_session() -> str:
    if os.path.exists(SESSION_FILE):
        return open(SESSION_FILE, encoding="utf-8").read().strip()
    return ""


def save_session(value: str) -> None:
    with open(SESSION_FILE, "w", encoding="utf-8") as f:
        f.write(value.strip())


def make_client() -> requests.Session:
    s = requests.Session()
    s.headers.update({"User-Agent": UA, "x-ig-app-id": APP_ID, "Referer": "https://www.instagram.com/",
                      "Accept": "*/*", "X-Requested-With": "XMLHttpRequest"})
    if os.path.exists(COOKIES_FILE):
        jar = MozillaCookieJar(COOKIES_FILE)
        jar.load(ignore_discard=True, ignore_expires=True)
        s.cookies.update(jar)
    sid = load_session()
    if sid:
        if "=" in sid:  # a full cookie string was pasted
            for part in sid.split(";"):
                if "=" in part:
                    k, v = part.strip().split("=", 1)
                    s.cookies.set(k, v, domain=".instagram.com")
        else:
            s.cookies.set("sessionid", sid, domain=".instagram.com")
    if s.cookies.get("csrftoken"):
        s.headers["x-csrftoken"] = s.cookies.get("csrftoken")
    return s


def get_json(client, url, params=None):
    for attempt in range(3):
        r = client.get(url, params=params, timeout=30, allow_redirects=False)
        if r.status_code == 429:
            time.sleep(20 * (attempt + 1))
            continue
        if r.status_code in (301, 302, 401, 403) or "login" in r.headers.get("Location", ""):
            raise IGError("Instagram asked for login. Add your Instagram sessionid (see the help box on the page).")
        if r.status_code == 404:
            raise IGError("Profile not found. Check the link.")
        try:
            data = r.json()
        except ValueError:
            raise IGError(f"Instagram sent an unexpected reply (HTTP {r.status_code}). Try again in a few minutes.")
        if data.get("message") == "login_required" or data.get("require_login"):
            raise IGError("Instagram asked for login. Add your Instagram sessionid (see the help box on the page).")
        return data
    raise IGError("Instagram is rate-limiting you. Wait 15-30 minutes and try again.")


def _post_url(code, is_reel):
    return f"https://www.instagram.com/{'reel' if is_reel else 'p'}/{code}/"


def _from_feed_item(it):
    is_reel = it.get("product_type") == "clips"
    kind = "Reel" if is_reel else {1: "Photo", 2: "Video", 8: "Carousel"}.get(it.get("media_type"), "Post")
    return {
        "type": kind,
        "url": _post_url(it["code"], is_reel),
        "date": datetime.fromtimestamp(it.get("taken_at", 0)),
        "views": it.get("play_count") or it.get("ig_play_count") or it.get("view_count") or it.get("video_view_count"),
        "likes": it.get("like_count"),
        "comments": it.get("comment_count"),
        "duration": round(it["video_duration"], 1) if it.get("video_duration") else None,
        "caption": ((it.get("caption") or {}).get("text") or "").strip(),
    }


def _from_graph_node(n):
    is_reel = n.get("product_type") == "clips"
    kind = "Reel" if is_reel else ("Carousel" if n.get("__typename") == "GraphSidecar"
                                   else "Video" if n.get("is_video") else "Photo")
    cap = n.get("edge_media_to_caption", {}).get("edges") or [{}]
    return {
        "type": kind,
        "url": _post_url(n["shortcode"], is_reel),
        "date": datetime.fromtimestamp(n.get("taken_at_timestamp", 0)),
        "views": n.get("video_view_count"),
        "likes": (n.get("edge_liked_by") or n.get("edge_media_preview_like") or {}).get("count"),
        "comments": (n.get("edge_media_to_comment") or {}).get("count"),
        "duration": round(n["video_duration"], 1) if n.get("video_duration") else None,
        "caption": (cap[0].get("node", {}).get("text") or "").strip(),
    }


def fetch_profile(link: str, max_posts: int = 0, progress=lambda done, total, msg: None) -> dict:
    username = parse_username(link)
    client = make_client()
    logged_in = bool(client.cookies.get("sessionid"))
    progress(0, 0, f"Opening @{username}...")
    info = get_json(client, "https://www.instagram.com/api/v1/users/web_profile_info/",
                    {"username": username})
    user = (info.get("data") or {}).get("user")
    if not user:
        raise IGError("Profile not found. Check the link.")
    profile = {
        "username": username,
        "full_name": user.get("full_name"),
        "followers": (user.get("edge_followed_by") or {}).get("count"),
        "following": (user.get("edge_follow") or {}).get("count"),
        "total_posts": (user.get("edge_owner_to_timeline_media") or {}).get("count"),
        "is_private": user.get("is_private"),
    }
    total = profile["total_posts"] or 0
    if max_posts:
        total = min(total, max_posts)
    posts, note = [], ""

    if not logged_in:
        for e in (user.get("edge_owner_to_timeline_media") or {}).get("edges", []):
            posts.append(_from_graph_node(e["node"]))
        note = ("Without login Instagram only shows the latest 12 posts. "
                "Add your sessionid to get all posts and exact reel views.")
    else:
        max_id = None
        while True:
            params = {"count": 33}
            if max_id:
                params["max_id"] = max_id
            data = get_json(client, f"https://www.instagram.com/api/v1/feed/user/{user['id']}/", params)
            for it in data.get("items", []):
                posts.append(_from_feed_item(it))
            progress(len(posts), total, f"Collected {len(posts)} of {total} posts...")
            max_id = data.get("next_max_id")
            if not data.get("more_available") or not max_id or (max_posts and len(posts) >= max_posts):
                break
            time.sleep(2)  # be gentle so Instagram does not block your account
    if max_posts:
        posts = posts[:max_posts]
    return {"profile": profile, "posts": posts, "note": note}
