#!/usr/bin/env python3
"""Reproduce descriptive fixed-effects sensitivity comparisons from safe aggregate panel.
These associations are descriptive, not causal estimates.
"""
from pathlib import Path
import pandas as pd,numpy as np,statsmodels.formula.api as smf
P=Path(__file__).resolve().parents[1]/'data/analysis'
x=pd.read_csv(P/'province-month-panel.csv')
assert len(x)==456 and x.province.nunique()==38 and x.trips_2026.notna().sum()==380
assert x.start_count.sum()==110 and x.lakin_starts.sum()==99
assert x.trips_2025.sum()==1200332559
out=[]
for scope,z in [('all',x),('exclude Java and Bali',x[~x.province.isin(['DKI JAKARTA','JAWA BARAT','JAWA TENGAH','DI YOGYAKARTA','JAWA TIMUR','BANTEN','BALI'])]),('exclude Papua and split provinces',x[~x.province.str.startswith('PAPUA')]),('Apr-Nov',x[x.month.between(4,11)]),('exclude top-ten months',x[x.top10_count==0])]:
 for y in ['log_yoy_2025','log_yoy_2024','log_accel']:
  for var in ['event_any','event_count','start_count','event_days']:
    fit=smf.ols(f'{y} ~ {var} + C(province) + C(month)',z).fit(cov_type='cluster',cov_kwds={'groups':z.province},use_t=True)
    lo,hi=fit.conf_int().loc[var]; out.append(dict(scope=scope,outcome=y,exposure=var,n=int(fit.nobs),clusters=z.province.nunique(),coefficient=fit.params[var],se=fit.bse[var],ci95_lo=lo,ci95_hi=hi,p=fit.pvalues[var],r2=fit.rsquared))
R=pd.DataFrame(out)

reference=pd.read_csv(P/'descriptive-associations.csv')
keys=['scope','outcome','exposure']
actual=R.merge(reference,on=keys,validate='one_to_one',suffixes=('_computed','_released'))
assert len(actual)==len(R)==len(reference)
for metric in ['n','clusters','coefficient','se','ci95_lo','ci95_hi','p','r2']:
    np.testing.assert_allclose(actual[metric+'_computed'],actual[metric+'_released'],rtol=1e-6,atol=1e-6)
print(f'All {len(R)} descriptive sensitivity rows reproduced.')
print(R.query("scope=='all'").to_string(index=False))
