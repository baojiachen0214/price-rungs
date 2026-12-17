# Price adjustment strategy

The site answers “which nearby prices should I consider?”, not “what price maximizes profit?”. A reference may be continuous; storefront choices are discrete. Nearby price endings are competing candidates, not universal psychological laws.

## Prepare a candidate set

1. **Fix the unit.** Record the input country's currency, platform, plan, purchase type, billing interval, tax inclusion and effective date. Do not compare a Mac lifetime offer with an app's introductory monthly price.
2. **Keep references separate.** Save the household-PPP and annual-FX references side by side. A material spread justifies a broader sensitivity check, not an average dressed up as certainty. Comparable listed products can independently inform positioning when product type, dates and storefront match. Do not substitute unrelated retail prices for willingness to pay for software.
3. **Use eligible points.** Get the target storefront's current list for that product type. Remove points below the contribution floor and those incompatible with store rules. Compare the nearest eligible point plus a lower and a higher point where available. Indicate if a candidate is mostly an ending change, a move across a major threshold, or a meaningful change in price level. The site's .90, .99 and round examples do not attest eligibility. If a point is unavailable, omit it; do not invent a storefront tier.
4. **Keep changes interpretable.** For an ending-only comparison, avoid large differences, changes in features, simultaneous launches, or different discount copy. A wider price test answers a different question. Do not assume .99 beats .00 or a premium positioning requires a round price.
5. **Log before action.** Record baseline and candidate, allowed-list source/date, exact point, reason for choosing it, baseline rate, planned eligible traffic and observation window, primary metric, refund or renewal guardrails, and stop/revert conditions. Distinguish operator changes from platform FX/tax equalization. A past stable shelf price or store rank cannot substitute for a baseline conversion rate.

## Decide whether to move the price

Prefer randomized assignment only when the platform and product allow it and exposure can be measured; do not infer a causal effect from unrelated storefront comparisons. Otherwise, document a controlled comparison design and its limitations, or report the change descriptively. Set criteria before launch and do not stop on the first apparent win.

A practical comparison metric is contribution per eligible visitor:

```text
contribution per eligible visitor
= paid conversion × (net developer proceeds per paid order − variable cost per paid order)
```

Use the same exposure and maturity windows; subtract refunds once. Subscription comparisons need equivalent renewal horizons. At constant fee and zero variable cost, changing USD 9.99 to USD 10.99 breaks even at a relative conversion of 9.99 / 10.99 = 0.909. This is not a prediction. Promotion, delayed attribution, seasonality, mix shifts and thin data can invalidate a conclusion.

| Evidence at the predeclared decision point | Action |
| --- | --- |
| Net contribution improves and guardrails hold | Consider adopting the eligible point and record the evidence. |
| Conversion rises but contribution falls | Do not promote automatically; review whether growth was the predeclared objective. |
| Refunds, cancellations or other guardrails materially worsen | Pause or revert according to the recorded threshold. |
| Exposure is sparse, data inconsistent or outcome inconclusive | Keep the baseline and record insufficient evidence. |

The project does not run experiments, store private purchase data or apply pricing changes. A change requires an operator decision outside this app.
