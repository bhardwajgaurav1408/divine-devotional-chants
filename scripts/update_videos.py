"""Fetch the latest videos from the YouTube channel feed and write data/videos.json.

Uses only the Python standard library. Saves video IDs, titles and dates only.
"""
import json
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

CHANNEL_ID = "UCHE_-TtLlMgEe-2S-VXLEjw"
FEED_URL = f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL_ID}"
CHANNEL_URL = "https://www.youtube.com/@DivinedevotionalChants"
OUT = Path(__file__).resolve().parent.parent / "data" / "videos.json"
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}


def main():
    req = urllib.request.Request(FEED_URL, headers={"User-Agent": "DevotionalSiteUpdater/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        root = ET.fromstring(resp.read())

    items = []
    for entry in root.findall("a:entry", NS):
        vid = entry.findtext("yt:videoId", default="", namespaces=NS).strip()
        title = entry.findtext("a:title", default="", namespaces=NS).strip()
        published = entry.findtext("a:published", default="", namespaces=NS)[:10]
        if not vid or not title:
            continue
        items.append({"id": vid, "title": title, "published": published})

    if not items:
        print("No videos found; leaving the existing videos.json unchanged.")
        return

    # Merge with older videos already on the site so the list never shrinks
    # (the feed only returns the latest 15).
    known = {}
    if OUT.exists():
        try:
            for old in json.loads(OUT.read_text(encoding="utf-8")).get("items", []):
                known[old["id"]] = old
        except (ValueError, KeyError):
            pass
    for it in items:
        known[it["id"]] = it

    merged = sorted(known.values(), key=lambda i: i.get("published", ""), reverse=True)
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
