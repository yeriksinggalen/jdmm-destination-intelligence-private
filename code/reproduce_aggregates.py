"""Independent reproduction check for the public aggregate snapshot, Python 3 standard library.
Run with no arguments to verify included aggregate tables. Optional normalized source tables
are documented separately; no authentication, document downloads or private files required.
"""
from pathlib import Path
import csv, collections, math
P=Path(__file__).resolve().parent.parent
def read_csv(path):
    with path.open(encoding='utf-8',newline='') as f:
        return list(csv.DictReader(f))
prov=read_csv(P/'data'/'province-aggregates.csv')
monthly=read_csv(P/'data'/'national-monthly-aggregates.csv')
scores=read_csv(P/'data'/'forecast-summary.csv')
assert len(prov)==len({r['code'] for r in prov})==38
assert len(monthly)==12
for yr in (2023,2024,2025):
    key=f'trip_{yr}'; national=f'trips_{yr}'
    a=sum(int(r[key]) for r in prov); b=sum(int(r[national]) for r in monthly)
    assert a==b
    print(f'{yr}: {a:,} trips; national aggregate reconciled')
m25=sum(int(r['trip_2025_jan_oct']) for r in prov)
m26=sum(int(r['trip_2026_jan_oct']) for r in prov)
assert m25==sum(int(r['trips_2025']) for r in monthly[:10])
assert m26==sum(int(r['trips_2026']) for r in monthly[:10])
assert all(r['trips_2026']=='' for r in monthly[10:])
print(f'Jan–Oct 2026: {m26:,}; comparable growth {100*(m26/m25-1):.2f}%')
for row in prov:
    assert math.isclose(float(row['growth_2025_pct']),100*(int(row['trip_2025'])/int(row['trip_2024'])-1),abs_tol=1e-6)
    assert math.isclose(float(row['growth_jan_oct_2026_pct']),100*(int(row['trip_2026_jan_oct'])/int(row['trip_2025_jan_oct'])-1),abs_tol=1e-6)
    n=int(row['positive_training_weeks']); weeks=int(row['training_weeks'])
    assert weeks==156 and 0<=n<=weeks
    expected='strict_training100' if n==weeks else 'eligible_training90' if n/weeks>=.9 else 'below90_training' if n>0 else 'no_positive_index'
    assert row['digital_observability']==expected
    assert 0<=int(row['matched_lakin_2025'])<=int(row['scheduled_2025'])
    assert 0<=int(row['strict_name_links'])<=int(row['scheduled_2025'])
print('Digital classes:',dict(collections.Counter(r['digital_observability'] for r in prov)))
for k in ('scheduled_2025','matched_lakin_2025','strict_name_links'):
    print(k,sum(int(r[k]) for r in prov))
print('Strict-name presence provinces:',sum(int(r['strict_name_links'])>0 for r in prov))
for phase in ('blocked_validation_2025','frozen_holdout_2026'):
    groups=[r for r in scores if r['phase']==phase]
    print(phase,'lowest MAPE:',min(groups,key=lambda r:float(r['mape']))['model'])
print('PASS: snapshot aggregate consistency checks')
