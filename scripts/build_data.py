#!/usr/bin/env python3
"""Rebuild the public market module and coverage audit from frozen WDI snapshots."""
import argparse
import gzip
import hashlib
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
YEAR = 2025
MARKETS = {
    "USA": ("United States", "USD"),
    "GBR": ("United Kingdom", "GBP"),
    "CAN": ("Canada", "CAD"),
    "DEU": ("Germany", "EUR"),
    "AUS": ("Australia", "AUD"),
    "CHN": ("China mainland", "CNY"),
    "JPN": ("Japan", "JPY"),
    "KOR": ("South Korea", "KRW"),
}

def require(ok, label):
    if not ok:
        raise ValueError(label)

def read(key, sources):
    spec = sources[key]
    archive = (ROOT / spec["path"]).read_bytes()
    require(hashlib.sha256(archive).hexdigest() == spec["sha256_archive"], key + ": archive hash mismatch")
    raw = gzip.decompress(archive)
    require(hashlib.sha256(raw).hexdigest() == spec["sha256_decompressed"], key + ": payload hash mismatch")
    header, rows = json.loads(raw)
    require(int(header["pages"]) == 1 and len(rows) == int(header["total"]) == spec["rows"], key + ": incomplete input")
    require(header.get("lastupdated") == spec["source_lastupdated"], key + ": revision metadata differs")
    if spec["indicator"]:
        require(all(row["indicator"]["id"] == spec["indicator"] for row in rows), key + ": wrong indicator")
    return rows

def observation_index(rows, universe):
    values = {}
    seen = set()
    for row in rows:
        iso = row["countryiso3code"]
        year = int(row["date"])
        if iso not in universe:
            continue
        key = iso, year
        require(key not in seen, "Duplicate country/year: " + str(key))
        seen.add(key)
        value = row["value"]
        if type(value) in (int, float) and math.isfinite(value) and value > 0:
            values[key] = float(value)
    return values

def render():
    sources = json.loads((ROOT / "data/provenance.json").read_text())["sources"]
    rows = read("geography", sources)
    universe = {row["id"] for row in rows if row["region"]["id"] != "NA"}
    keep_count = sum(row["region"]["id"] != "NA" for row in rows)
    require(len(universe) == keep_count, "Duplicate geography code")
    lookup = {key: observation_index(read(key, sources), universe) for key in ("fx","ppp")}
    require(all((iso,YEAR) in v for iso in MARKETS for v in lookup.values()), "Missing indicator for a public market")
    published = {iso: {"name": name, "currency": cur, **{k:v[iso,YEAR] for k,v in lookup.items()}} for iso,(name,cur) in MARKETS.items()}
    coverage = {"year":YEAR, "non_aggregate_economies":len(universe),
        "fx":sum(y==YEAR for _,y in lookup["fx"]), "ppp":sum(y==YEAR for _,y in lookup["ppp"]),
        "both":sum(y==YEAR for _,y in lookup["fx"].keys() & lookup["ppp"].keys()),
        "published_markets":list(MARKETS)}
    return {
        "data/markets.mjs": "export const YEAR = "+str(YEAR)+";\nexport const MARKETS = "+json.dumps(published,indent=2)+";\n",
        "data/coverage.json": json.dumps(coverage, indent=2)+"\n",
    }

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Do not write; fail on a difference.")
    args = parser.parse_args()
    for name, expected in render().items():
        path = ROOT / name
        if args.check:
            require(path.is_file() and path.read_bytes()==expected.encode("utf-8"), name+": regenerate and review the diff")
        else:
            path.write_bytes(expected.encode("utf-8"))
        print(("Verified" if args.check else "Wrote"), name)

if __name__ == "__main__":
    main()
