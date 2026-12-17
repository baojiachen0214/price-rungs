#!/usr/bin/env python3
"""Fetch new WDI inputs to a new folder for explicit review, never overwriting the release."""
import argparse
import datetime
import hashlib
import json
from pathlib import Path
from urllib.request import Request, urlopen

root = Path(__file__).resolve().parents[1]

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="A new, nonexistent staging directory")
    args = parser.parse_args()
    out = args.destination.resolve()
    if out == root or root in out.parents:
        raise SystemExit("Choose a staging directory outside the repository.")
    out.mkdir(parents=True, exist_ok=False)
    sources = json.loads((root / "data/provenance.json").read_text())["sources"]
    captured = {}
    for key, spec in sources.items():
        url = spec["source_url"]
        if not url.startswith("https://api.worldbank.org/v2/"):
            raise ValueError("Unexpected source domain: " + key)
        with urlopen(Request(url, headers={"Accept":"application/json"}), timeout=30) as response:
            body = response.read(5_000_001)
        if len(body) > 5_000_000:
            raise ValueError("Response too large: " + key)
        header, rows = json.loads(body)
        if int(header["pages"]) != 1 or len(rows) != int(header["total"]):
            raise ValueError("Incomplete response: " + key)
        if spec["indicator"] and any(x["indicator"]["id"] != spec["indicator"] for x in rows):
            raise ValueError("Unexpected indicator: " + key)
        path = out / ("wdi-" + key + ".json")
        path.write_bytes(body)
        captured[key] = {"source_url":url,"file":path.name,"rows":len(rows),
                         "source_lastupdated":header.get("lastupdated"),
                         "fetched_at_utc":datetime.datetime.now(datetime.timezone.utc).isoformat(),
                         "sha256":hashlib.sha256(body).hexdigest()}
    (out / "refresh-review.json").write_text(json.dumps(captured, indent=2)+"\n", encoding="utf-8")

if __name__ == "__main__":
    main()
