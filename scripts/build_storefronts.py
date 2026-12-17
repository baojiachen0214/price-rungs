#!/usr/bin/env python3
"""Deterministically join the complete Apple storefront roster to dated macro references."""
import argparse
import csv
import json
import math
from collections import Counter

from build_data import ROOT, YEAR, observation_index, read, require

REF = ROOT / "data/reference"

def records(path):
    with path.open(encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    specs = json.loads((ROOT / "data/provenance.json").read_text())["sources"]
    geography = {row["id"] for row in read("geography", specs) if row["region"]["id"] != "NA"}
    fx = observation_index(read("fx", specs), geography)
    ppp = observation_index(read("ppp", specs), geography)
    raw_storefronts = records(REF / "apple-territories.csv")
    require(len(raw_storefronts) == 175 and len({r['storefront_key'] for r in raw_storefronts}) == 175, "Unexpected roster")
    bindings = json.loads((REF / "currency-issuers.json").read_text())
    require(len(bindings) == 43 and set(bindings) == {r["currency_reference"] for r in raw_storefronts}, "Unexpected currency roster")
    supplements = {}
    for row in records(REF / "supplemental-fx.csv"):
        key = row["storefront_key"]
        value = float(row["local_per_usd"])
        require(int(row["year"]) == YEAR and key not in supplements and bindings[row["currency"]] == key
                and math.isfinite(value) and value > 0 and row["source"].startswith("https://"), "Invalid supplemental FX row")
        require((key, YEAR) not in fx, "Supplement must not override WDI")
        supplements[key] = value
    def local_fx(key):
        return fx.get((key,YEAR),supplements.get(key))
    billing_fx = {code:local_fx(issuer) for code,issuer in bindings.items()}
    require(all(v is not None for v in billing_fx.values()), "A reference currency has no same-year FX")
    storefronts = {}
    for row in raw_storefronts:
        key, currency = row["storefront_key"], row["currency_reference"]
        rate, target_ppp = local_fx(key), ppp.get((key,YEAR))
        value = target_ppp / rate if rate and target_ppp else None
        storefronts[key] = [row["territory"], currency, value]
    coverage = {
        "year": YEAR,
        "storefronts": len(storefronts),
        "subscription_reference_currencies": len(billing_fx),
        "storefronts_with_nominal_reference": len(storefronts),
        "storefronts_with_household_reference": sum(values[2] is not None for values in storefronts.values()),
        "storefronts_without_household_reference": [code for code, values in storefronts.items() if values[2] is None],
        "storefronts_with_wdi_fx": sum((code,YEAR) in fx for code in storefronts),
        "storefronts_with_wdi_ppp": sum((code,YEAR) in ppp for code in storefronts),
        "currency_reference_counts": dict(sorted(Counter(v[1] for v in storefronts.values()).items())),
        "input_rows": {"wdi_fx": specs["fx"]["rows"], "wdi_ppp": specs["ppp"]["rows"],
                       "wdi_geography": specs["geography"]["rows"], "apple_territory_reference":len(raw_storefronts),
                       "supplemental_fx":len(supplements)},
    }
    outputs = {
        "data/storefronts.mjs": "".join("export const " + key + " = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
                                     for key,payload in [("STORES",storefronts),("BILLING_FX",billing_fx),("COVERAGE",coverage)]),
        "data/storefront-coverage.json": json.dumps(coverage, indent=2, ensure_ascii=False)+"\n",
    }
    for name, payload in outputs.items():
        file = ROOT/name
        if args.check:
            require(file.is_file() and file.read_bytes()==payload.encode(), "Mismatch: "+name)
        else:
            file.write_bytes(payload.encode())
        print(name)

if __name__ == "__main__":
    main()
