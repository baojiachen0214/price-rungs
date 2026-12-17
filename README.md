# PriceRungs

Explore a few sensible local prices instead of relying on a single exact conversion.

Select a base market, enter its price and choose a comparison market. PriceRungs shows two independent references and three nearby price points. No account, API key or build step is required.

## Run locally

Use Python 3 to serve the repository root, then open http://localhost:8080/.

```sh
python3 -m http.server 8080
node --test
```

Node.js 20 or newer is recommended for the test suite. Deploy the repository root as a static site; relative paths also work under a GitHub Pages project path. All calculation happens in the browser. The site does not send an entered price anywhere.

## Data and method

- **Purchasing power reference:** base price × target household PPP / base household PPP.
- **Exchange-rate reference:** base price × target annual FX / base annual FX.
- **Nearby points:** a small illustrative set of round and familiar-looking endings, ordered by price. The closest point is marked by distance to the PPP reference, not a recommendation or a demand estimate. Examples are not official App Store tiers. Check the storefront before making a pricing decision.

The bundled snapshot selects eight economies and two indicators for 2025 from the World Bank's World Development Indicators, repackaged into `data/markets.mjs` with currency labels. Indicator values are not rounded in the source module. [Household PPP (PA.NUS.PRVT.PP)](https://data.worldbank.org/indicator/PA.NUS.PRVT.PP) and [official FX, annual average (PA.NUS.FCRF)](https://data.worldbank.org/indicator/PA.NUS.FCRF) are provided under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The snapshot is historical, not live market data. The MIT license covers the original source code and documentation, not the WDI data.

PriceRungs does not estimate demand, expected revenue, taxes or store commissions. [Apple's pricing guidance](https://developer.apple.com/help/app-store-connect/manage-app-pricing/set-a-price/) explains how to find eligible price points.

## Structure

- `index.html` and `assets/` — public landing page and browser interface
- `data/` — frozen and attributed input snapshot
- `src/model.mjs` — pure calculations and price-endings policy
- `src/app.mjs` — browser controls and accessible output
- `test/` — automated model checks

## Reproduce the data, not just the UI

Run `python3 scripts/build_data.py --check` and `node --test` from a fresh checkout. The frozen raw World Bank responses, source URLs, checksums, coverage audit and deterministic rebuild are included. See the [reproduction guide](docs/REPRODUCIBILITY.md) and [price adjustment strategy](docs/PRICE-STRATEGY.md).
