#!/usr/bin/env python3
"""Fetch the Stormbites YouTube RSS feed and write videos.json."""
from __future__ import annotations

import json
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

CHANNEL_ID = "UC3rBkVcyx5uCUQpcDJMr_7A"
FEED = f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL_ID}"
ATOM = "http://www.w3.org/2005/Atom"
MEDIA = "http://search.yahoo.com/mrss/"
YT = "http://www.youtube.com/xml/schemas/2015"
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "videos.json"


def text(el, path, default=""):
    found = el.find(path)
    return (found.text or default) if found is not None else default


def main() -> None:
    req = urllib.request.Request(
        FEED,
        headers={"User-Agent": "StormbitesSite/1.0 (feed refresh)"},
    )
    with urllib.request.urlopen(req, timeout=30) as res:
        raw = res.read()
    root = ET.fromstring(raw)
    videos = []
    for entry in root.findall(f"{{{ATOM}}}entry"):
        vid = text(entry, f"{{{YT}}}videoId")
        title = text(entry, f"{{{ATOM}}}title")
        published = text(entry, f"{{{ATOM}}}published")
        link_el = entry.find(f"{{{ATOM}}}link")
        url = link_el.get("href") if link_el is not None else ""
        if not url and vid:
            url = f"https://www.youtube.com/watch?v={vid}"
        thumb = ""
        group = entry.find(f"{{{MEDIA}}}group")
        if group is not None:
            th = group.find(f"{{{MEDIA}}}thumbnail")
            if th is not None:
                thumb = th.get("url") or ""
        if not thumb and vid:
            thumb = f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg"
        if not vid:
            continue
        videos.append(
            {
                "id": vid,
                "title": title,
                "url": url,
                "published": published,
                "thumbnail": thumb,
            }
        )
    payload = {
        "updated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "channel_id": CHANNEL_ID,
        "videos": videos,
    }
    OUT.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(videos)} video(s) to {OUT}")


if __name__ == "__main__":
    main()
