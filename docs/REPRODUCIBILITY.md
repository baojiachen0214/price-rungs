# Reproduce the public release

## Quick check (offline, no credentials)

From a fresh checkout, with Python 3.9+ and Node.js 20+:

```sh
python3 scripts/build_data.py --check
python3 scripts/build_storefronts.py --check
node --test
python3 -m http.server 8080
```

Open http://localhost:8080/. The two build checks verify the original fixture and the current 175-storefront release against frozen inputs. They fail if a generated output differs. Run either command without `--check` to write the outputs. No network access is required by the build or tests.

### Known example

Set base to United States, price to USD 9.99 and target to China mainland. Expected references are CNY 34.56 (household purchasing power) and CNY 71.83 (2025 exchange rate). Both calculations use unrounded inputs; display is rounded by the browser. The website shows the three nearby examples below the references. The test suite exercises this example, base-to-self identity, the eight published markets, invalid input and candidate ranking.

## Data lineage

| Stage | Inputs and outputs | Rules and checks |
| --- | --- | --- |
| Acquire | World Bank public API endpoints listed in [the provenance manifest](../data/provenance.json) | FX (PA.NUS.FCRF) and household PPP (PA.NUS.PRVT.PP): both 2024–2025, one response page each. Geography is a separate World Bank API snapshot. Original fetch parsed JSON and serialized the response objects; we archived those stored payloads without row edits. Not wire-identical HTTP captures. |
| Freeze | [Compressed input payloads](../data/raw/) and SHA-256 for each archive and decompressed payload | Open any input via `gzip -dc data/raw/wdi-fx.json.gz`. Input headers are carried forward, including the indicators' provider revision date. This is not a daily market snapshot. |
| Validate | [build_data.py](../scripts/build_data.py) | Reject changed bytes, the wrong indicator ID, mismatched provider revision, incomplete pagination and duplicate economy/year records. Do not substitute zero for null, non-positive or invalid values. |
| Join and count | [coverage.json](../data/coverage.json) | Keep geography rows with a region other than World Bank aggregate code `NA`. Join observations by ISO3 and year, never name or a broad region. In 2025: 217 non-aggregate geographies, 194 with FX, 168 with PPP, 157 with both. Counts are distinct economies, not Apple storefronts. |
| Project | [markets.mjs](../data/markets.mjs) | Explicit eight-market allowlist, with local currency code and English display name assigned by the project. Missing any required value for a selected market fails the build rather than fabricating it. Use the 2025 values, retaining original numeric precision. |
| Compute and rank | [model.mjs](../src/model.mjs) | Apply FX and PPP ratios separately. Both divide the target factor by the base factor. Generate candidate examples from predefined currency-specific endings and a magnitude-dependent step. Use absolute distance to PPP, resolve exact ties toward the lower point, return three distinct options in price order. This is a heuristically constructed list, not current store eligibility. |
| Render and verify | [app.mjs](../src/app.mjs), [model tests](../test/model.test.mjs) | Browser-local calculation, supported-market selection, invalid-input guard and target-currency display. No network calls for price input and no store write path. |

For this frozen snapshot, do not replace the originals with a fresh API response and assume reproducibility. The provider may revise prior years. To stage a refresh, use `python3 scripts/stage_refresh.py /path/to/new-review-folder`; it downloads the public source endpoints to a new folder, checks response completeness and records new metadata and raw hashes without replacing any published snapshot. Before promoting a revision, review source terms and changed values, refresh the manifest and checksums, regenerate the two outputs, rerun the tests and document the differences or exclusions. Do not silently backfill dates or swap economic indicators.

## Evidence scope and licensing

World Bank WDI and geography inputs: [World Bank data terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Attribute World Bank and the underlying series providers: the IMF International Financial Statistics for official FX, and the International Comparison Program and contributors for household PPP. This is not a World Bank-endorsed product. The repository's MIT license applies to original software and documentation, not the source data.

The public homepage also describes two adjacent research streams: storefront currency checks and household purchase quantity/price checks. Their raw inputs are **not** bundled with the v0.1 public release, they are **not** required by any build step, and neither stream is used as a numerical input by the calculator. Do not describe those underlying studies as independently reproduced by running this repo. If they become model inputs, ship a separately reviewed manifest, rights decision, acquisition and validation scripts, versioned snapshots and relevant tests before making that claim.

## Current storefront release (supersedes the eight-market demo for the website)

The offline `build_data.py` procedure above also verifies the original eight-market regression fixture. The live site now uses `python3 scripts/build_storefronts.py --check` to reproduce the **175-storefront** output from the same frozen WDI responses plus three audited reference inputs:

- [apple-territories.csv](../data/reference/apple-territories.csv) transcribes territory identities from [Apple availability](https://support.apple.com/en-us/118205) and reference currencies from Apple's [subscription price-increase threshold table](https://developer.apple.com/help/app-store-connect/reference/in-app-purchases-and-subscriptions/auto-renewable-subscription-price-increase-thresholds/). The dated source-line anchors are documentary pointers, not stable live line offsets. Reconcile Apple XKS with WDI XKX; BOL is the normalized join key; Niger and Nigeria must stay distinct. The Apple [pricing documentation](https://developer.apple.com/help/app-store-connect/manage-app-pricing/set-a-price/) separately describes 175 storefronts and 43 currencies. The tiny reference crosswalk contains factual values, not third-party HTML or product quotations.
- [currency-issuers.json](../data/reference/currency-issuers.json) assigns each benchmark currency a primary economy's official 2025 FX. DEU supplies the euro reference and the U.S. dollar is anchored to USA. A storefront listing a USD reference currency does not mean that its own WDI local currency is USD.
- [supplemental-fx.csv](../data/reference/supplemental-fx.csv) fills only absent 2025 national FX records using the specifically cited annual series. Tanzania is provisional and Vietnam uses its published central exchange rate; the methods are not assumed identical to WDI interview or market sampling. These are never counted as WDI FX. Taiwan still has no compatible household PPP observation.

Let C_i be the 2025 benchmark storefront currency units per USD, F_i the economy's own local units per USD, and H_i its household PPP in local units per international dollar. For base storefront b, target t, and price p:

- Nominal target = p × C_t / C_b.
- Household target = nominal target × (H_t / F_t) / (H_b / F_b), only with both H/F ratios.
- For the fallback, use the nominal target and name each storefront with missing household input. Do not use same-currency price equality as evidence that local affordability is the same.

The output contains 175 nominal and 147 household-ready entries; this does not imply 147 observed product quotes. The report publishes provenance and analysis counts for other research but those historical benchmark and purchase-study files remain outside the deterministic estimator. The new [coverage checks](../test/storefronts.test.mjs) verify all storefronts, currency separation, fallback, integer rounding, and the US-to-China example.
