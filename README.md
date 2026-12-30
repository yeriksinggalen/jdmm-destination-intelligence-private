# Indonesia Tourism Signals

An independent public reproducibility dashboard for transformed aggregate tourism data. This is not a manuscript or official government publication. Snapshot: 30 December 2026.

- Open `index.html` directly in a browser or serve this directory with a local static server.
- Public data extracts: `data/province-aggregates.csv`, `data/national-monthly-aggregates.csv`, and `data/forecast-summary.csv`.
- Reproducible aggregate validation: `python3 code/reproduce_aggregates.py`. See `code/README.md` for source acquisition and required input structures.
- No private research evidence, uploaded academic articles, exact legal boundary geometry, credentials, contract supplier names, or individual identifiers are included.

## Attribution

BPS, **Jumlah Perjalanan Wisatawan Nusantara Menurut Provinsi Tujuan**, accessed 30 December 2026: https://www.bps.go.id/id/statistics-table/2/MjIwMSMy/jumlah-perjalanan-wisatawan-nusantara-menurut-provinsi-tujuan.html. Terms: https://www.bps.go.id/id/term-of-use. Derived aggregates, not an official BPS product.

Google Trends (https://trends.google.com/trends/), accessed 30 December 2026. Citation guidance: https://support.google.com/trends/answer/4365538. The public data here contain derived measurement observability categories and counts, not raw query volumes.

Kemenpar: official KEN 2025 calendar, LAKIN 2025 and 2025 contract monitoring report, accessed 30 December 2026; links are on the dashboard. Only nonidentifying derived aggregate counts are reproduced. No spend or causal exposure attribution.

BIG province geometry is linked to the official portal, not redistributed. The interactive geographic choropleth instead uses the separate open-licensed OpenStreetMap-derived province boundary dataset from October 2026. All 38 province identities match the BPS aggregates; display geometry is available separately as ODbL 1.0 with provenance in data/BOUNDARY_LICENSE.md. The map is a display reference, not a legal boundary source. Leaflet 1.9.4 is distributed under its accompanying BSD 2-Clause license. Native VOSviewer images are derived scoped analysis outputs; source article files and text corpus are not redistributed. Decorative hero illustration is AI-generated and not evidence.

Source providers retain their respective rights; data may be revised. No provider endorses this independent site.

## Re-estimation and complete safe supporting data

The public data folder now includes a full province-month analysis panel and separately derived forecast feature/result tables. All 252 retrospective evaluation rows and 60 descriptive model sensitivity rows can be reproduced using the supplied Python model scripts, with the required package versions listed. See [the data dictionary](data/analysis/README.md), [file checksums](data/analysis/MANIFEST.json) and [reproducibility guide](code/README.md). The original editable Draw.io research workflow is in `assets/methods`. Protected source documents and confidential reviewer evidence are not included.
