# Supplementary reproducibility datasets — December 30, 2026 snapshot

These are independently transformed, non-personal aggregate or model-derived data. They are not official publications or original source downloads. BPS destination domestic trip statistics: [official table](https://www.bps.go.id/id/statistics-table/2/MjIwMSMy/jumlah-perjalanan-wisatawan-nusantara-menurut-provinsi-tujuan.html), [terms](https://www.bps.go.id/id/term-of-use). Official Ministry of Tourism KEN calendar, LAKIN and contract-monitoring source links are in the dashboard. [Google Trends](https://trends.google.com/trends/) measures normalized relative search interest, [citation guidance](https://support.google.com/trends/answer/4365538). Each source was accessed 30 December 2026.

| File | Contents and units |
|---|---|
| province-month-panel.csv | 38 provinces × 12 calendar months, trip counts in 2023–2026 (2026 Nov–Dec blank), 2025 KEN calendar counts and summed scheduled event-days, LAKIN-listed name matches retaining calendar timing, annual percent and log-point descriptive changes. Event counts are not observed attendance; no named event, individual or supplier records are included. |
| digital-observability-audit.csv | 38 province query labels, 200 reported weeks, training/holdout positive-report counts and percentages; zeros do not establish no demand. |
| paired-forecast-features.csv | Four training-eligible province-month groups, prior-year actual and current outcomes, lagged annual log ratios and positive-week counts; no raw weekly indices. |
| retrospective-predictions.csv | Model-derived historical predictions and actual paired aggregate outcomes across cohorts, phases, and fixed alphas. |
| forecast-evaluation.csv | Published validation/holdout metrics (MAE and RMSE in trips, MAPE/WAPE in percentage points, log errors in log points). |
| coverage-cohorts.csv | Annual share of total provincial trips covered by the eligible and stricter search cohorts. |
| event-name-linkage-province.csv | Province-level counts of event names linked to explicitly observed contract bundles; not marketing exposure or spend. |
| descriptive-associations.csv | Province/month fixed effects and province-clustered exploratory associations, with sensitivity subsets and descriptive inference. |
| descriptive-matched-sensitivity.csv | Sensitivity using LAKIN-listed matched names and scheduled register timing, not event attendance or causal attribution. |

The released features permit exact re-estimation of the published retrospective models, and the province-month panel permits exact reproduction of descriptive fixed-effects specifications. For original source acquisition, query definitions, and preparation rules see [the method guide](../../code/README.md). The original event records, contract bundles, source PDFs/screenshots, author manuscripts and reviewer documentation are not redistributed.
