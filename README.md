# PriceRungs

**Designed for App Store pricing across all 175 storefronts.**

[Open the explorer](https://baojiachen0214.github.io/price-rungs/) · [Browse research and source tables](https://baojiachen0214.github.io/price-rungs/data.html) · [Reproduce the data](docs/REPRODUCIBILITY.md) · [Price adjustment strategy](docs/PRICE-STRATEGY.md)

Set a base storefront and price, then choose a target storefront. Compare nominal exchange-rate and household purchasing-power references and see three nearby example prices. The examples are not eligible App Store price points, real app quotes, platform equalization or demand forecasts. No login or network calls are needed for calculations. The project never changes a live App Store price.

## What is counted

| Frozen input | Source records | Analytic use |
| --- | ---: | --- |
| World Bank official FX, 2024–2025 | 532 | 194 economically distinct WDI geographies with a 2025 FX observation; 159 overlap the App Store roster. |
| World Bank household PPP, 2024–2025 | 532 | 168 WDI geographies with a 2025 PPP observation; 152 overlap the roster before requiring same-year local FX. |
| World Bank geography | 296 | 217 non-aggregate geographies provide join keys. |
| Apple territory and subscription currency crosswalk | 175 | All 175 selectable storefronts and 43 benchmarked reference currencies. |
| Supplemental annual FX | 3 | Taiwan, Tanzania and Vietnam, cited individually and kept separate from WDI. |
| **Total raw/reference input records for this release** | **1,538** | Types differ; this is not 1,538 app offers, customers or transactions. |

**175** storefronts support the nominal reference. **147** also support the household purchasing-power calculation from a compatible base storefront; **28** have missing household inputs and show the FX fallback. [Coverage data](data/storefront-coverage.json) lists the 28 explicitly. Pricing references use currencies from Apple's subscription price-increase-threshold table; that table does not establish a purchase price, payment currency or payout currency for a specific product. A separate audit matched quote currency for 56 dated listings across 14 storefronts, not all 175.

## Run and verify

Python 3.9+ for the data build and Node.js 20+ for tests. Open http://localhost:8080/ after starting the static server.

```sh
python3 scripts/build_data.py --check
python3 scripts/build_storefronts.py --check
node --test
python3 -m http.server 8080
```

## How the analysis works

1. Validate, hash and retain the archival World Bank input payloads. Filter aggregate geography, then match on economy code and year. Align Apple's availability and subscription currency references with explicit exceptions for territory codes. Keep local macroeconomic currency separate from the Apple reference currency.
2. Convert from the base benchmark currency to USD and back into the target benchmark currency at same-year FX. Apply no store fee or tax.
3. For a household comparison, first express each economy's household PPP in USD-equivalent units by dividing by its own local FX. Then multiply the nominal storefront quote by target normalized PPP ÷ base normalized PPP. If either economy lacks comparable inputs, do not estimate its PPP.
4. Generate three nearby distinct round or familiar-looking prices, using currency precision, and rank by distance to PPP or nominal FX when PPP is missing. The rounded examples are separate from the underlying reference. There is no assumed .99 lift, no machine-learned weight and no automated repricing.
5. Verify eligible tiers in App Store Connect separately, then use measured conversion and net proceeds at a comparable maturity window. See the [adjustment strategy](docs/PRICE-STRATEGY.md).

## Research beyond the calculator

The source register records each source, vintage, source count, usable count, scope and release status. It includes the software listed-price benchmark, currency checks, retail price snapshots and household price/quantity validation. For example, 3,120 OpenTheRank source rows from 18 storefronts produced 193 matched monthly and 16 annual pairs. On the 193 monthly pairs, same-store software peers had median absolute log error 0.100 versus 0.177 for FX, with a South Korea exception. That is retrospective fit to listings, not sales. The research streams contain overlapping samples and different units; they are not summed or silently inserted into the live model. Larger third-party datasets are linked at source rather than mirrored indiscriminately.

The original code/docs are MIT. The frozen WDI data are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) under [World Bank data terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets). Apple reference files contain extracted territory and currency facts, not redistributed source pages or an official pricing catalogue. This project is not affiliated with Apple or the World Bank.
