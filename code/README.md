# Reproducibility guide

This public release contains derived aggregate facts only. The executable script validates the released snapshot; it does not claim to redo network retrieval or forecast model estimation from inputs that are not redistributed.

## Source reacquisition

1. Download the BPS table “Jumlah Perjalanan Wisatawan Nusantara Menurut Provinsi Tujuan” from the official link on the site, separately for 2023, 2024, 2025 and 2026. Preserve the source title, timestamp, original reported cells and national totals. Normalize each row to `year, month, province, trips`; maintain blank values as missing and verify the 46 complete months against reported national totals.
2. Download official KEN 2025 calendar and LAKIN reporting from the linked provider. Normalize to a stable event name, destination province, start date and end date. Match the LAKIN list by explicit event identity and retain mismatches. Aggregate start counts by province. In the official contract report, count only explicitly verified event-name links in the observed eleven bundles; do not allocate bundle amounts.
3. In Google Trends select Indonesia, Travel category, weekly frequency and the exact search window (1 January 2023 through 25 October 2026). Query “wisata [province name]” terms with a common “wisata Bali” anchor and respect the provider's limits. Use complete weeks ending before 1 January 2026 for the training gate (156 weeks); ≥90% positive reported indices qualify. An all-zero display is not absence of searches.
4. Aggregate provincial annual volumes and Jan–Oct comparable totals. Compute annual growth as 100 × (current/prior − 1). Join geography by verified official province identity, not silently by raw source code; six Papua BIG/BPS codes differ in the examined display package. Keep geography in your local QGIS project.
5. For chronological model evaluation, use seasonal naïve prior-year trips, province indicators and two-month lagged BPS annual log growth in the BPS-only ridge model. Add preceding full-calendar-month Trends annual log ratios to the augmented model. Standardize continuous features on training observations only, keep ridge alpha 10 fixed, fit on 2024–2025 and evaluate on paired January–October 2026 observations. The full-window Trends normalization and later BPS revisions mean this is retrospective, not a real-time archive. Do not use target month search inputs.

Run the supplied independent aggregate verification script:

```sh
python3 code/reproduce_aggregates.py
```

The expected published snapshot contains 38 provinces, 46 published months, consistent national/province sums, 4 digitally eligible provinces, 110 scheduled KEN starts, 99 LAKIN-listed matches, and 52 verified event-name links spanning 27 provinces. The 2026 forecast comparison is based on 40 paired observations. For source revisions, reacquire and recalculate rather than overwriting with assumed values.
