"""Write data/videos.json with every public video on the YouTube channel.

If the environment variable YOUTUBE_API_KEY is set, the full upload list is read
from the YouTube Data API v3 (all videos, Shorts included), and the file mirrors
the channel: new videos are added and videos no longer on the channel are removed.

If no key is set, the script falls back to the public channel feed, which holds
only the latest 15 videos. In that mode it only adds to the file, as before.

Uses only the Python standard library.
"""
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

CHANNEL_ID = "UCHE_-TtLlMgEe-2S-VXLEjw"
FEED_URL = f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL_ID}"
API_BASE = "https://www.googleapis.com/youtube/v3"
CHANNEL_URL = "https://www.youtube.com/@DivinedevotionalChants"
OUT = Path(__file__).resolve().parent.parent / "data" / "videos.json"
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}
USER_AGENT = "DevotionalSiteUpdater/1.0"

ATTEMPTS = 4
RETRY_WAITS = [30, 60, 120]  # seconds to wait before attempts 2, 3, 4


def get_url(url):
    """GET a URL and return the body bytes.

    Retries on server errors (5xx) and network errors, because YouTube sometimes
    answers 503 for a few minutes. Client errors (4xx) are not retried.
    """
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    for attempt in range(1, ATTEMPTS + 1):
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                return resp.read()
        except urllib.error.HTTPError as err:
            if err.code < 500 or attempt == ATTEMPTS:
                raise
            reason = f"HTTP {err.code}"
        except (urllib.error.URLError, TimeoutError) as err:
            if attempt == ATTEMPTS:
                raise
            reason = f"network error: {err}"
        wait = RETRY_WAITS[attempt - 1]
        print(f"Attempt {attempt} failed ({reason}); retrying in {wait}s.")
        time.sleep(wait)


def api_get(endpoint, params, key):
    query = urllib.parse.urlencode({**params, "key": key})
    return json.loads(get_url(f"{API_BASE}/{endpoint}?{query}"))


def fetch_all_uploads(key):
    """Return every upload on the channel as a list of {id, title, published}.

    Uses the channel's uploads playlist, which includes Shorts. Private and
    unlisted videos are not in it, so they are not listed (as intended).
    """
    chan = api_get("channels", {"part": "contentDetails", "id": CHANNEL_ID}, key)
    if not chan.get("items"):
        raise RuntimeError("YouTube API returned no channel for CHANNEL_ID")
    uploads = chan["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]

    items, page = [], None
    while True:
        params = {"part": "snippet,contentDetails", "playlistId": uploads, "maxResults": 50}
        if page:
            params["pageToken"] = page
        data = api_get("playlistItems", params, key)
        for entry in data.get("items", []):
            snip = entry["snippet"]
            vid = entry["contentDetails"]["videoId"]
            title = snip.get("title", "").strip()
            published = (entry["contentDetails"].get("videoPublishedAt") or snip.get("publishedAt") or "")[:10]
            if not title or title == "Deleted video" or title == "Private video":
                continue
            items.append({"id": vid, "title": title, "published": published})
        page = data.get("nextPageToken")
        if not page:
            break
    return items


def fetch_feed_latest():
    """Return the latest 15 videos from the public channel feed (no key needed)."""
    root = ET.fromstring(get_url(FEED_URL))
    items = []
    for entry in root.findall("a:entry", NS):
        vid = entry.findtext("yt:videoId", default="", namespaces=NS).strip()
        title = entry.findtext("a:title", default="", namespaces=NS).strip()
        published = entry.findtext("a:published", default="", namespaces=NS)[:10]
        if not vid or not title:
            continue
        items.append({"id": vid, "title": title, "published": published})
    return items


def load_existing():
    if OUT.exists():
        try:
            return {old["id"]: old for old in json.loads(OUT.read_text(encoding="utf-8")).get("items", [])}
        except (ValueError, KeyError):
            pass
    return {}


def main():
    key = os.environ.get("YOUTUBE_API_KEY", "").strip()

    if key:
        items = fetch_all_uploads(key)
        if not items:
            print("API returned no videos; leaving the existing videos.json unchanged.")
            return
        # Mirror the channel: the API list is the full truth, so videos that were
        # deleted or made private on YouTube drop out of the file.
        merged_map = {it["id"]: it for it in items}
        print(f"Channel has {len(merged_map)} public uploads (YouTube Data API).")
    else:
        items = fetch_feed_latest()
        if not items:
            print("No videos found; leaving the existing videos.json unchanged.")
            return
        # Feed mode only sees the latest 15, so keep older entries already on the site.
        merged_map = load_existing()
        for it in items:
            merged_map[it["id"]] = it
        print("No YOUTUBE_API_KEY set; used the 15-video feed and kept older entries.")

    merged = sorted(merged_map.values(), key=lambda i: i.get("published", ""), reverse=True)
    data = {
        "updated": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
        "channel": CHANNEL_URL,
        "items": merged,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {len(merged)} videos to {OUT}")


if __name__ == "__main__":
    main()
