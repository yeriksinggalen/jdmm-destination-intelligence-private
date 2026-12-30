#!/usr/bin/env python3
"""Reproduce the actual chronological models using publicly released derived, paired feature rows.
The full-period retrospective index normalization and later data revisions remain limitations.
No raw source downloads, supplier identities or personal data are required.
"""
from pathlib import Path
import pandas as pd, numpy as np
from sklearn.linear_model import Ridge
from sklearn.preprocessing import StandardScaler
P=Path(__file__).resolve().parents[1]/'data/analysis'
d=pd.read_csv(P/'paired-forecast-features.csv')
coverage=pd.read_csv(P/'digital-observability-audit.csv')
eligible=coverage[coverage.eligible90_training].province.tolist()
full=coverage[coverage.fully_observed_training].province.tolist()
assert len(eligible)==4 and len(full)==3 and coverage.province.nunique()==38
def design(tr,te,cols,provinces):
 def dummy(z):return np.column_stack([(z.province==p).astype(float) for p in provinces[1:]])
 sc=StandardScaler().fit(tr[cols])
 return np.column_stack([dummy(tr),sc.transform(tr[cols])]),np.column_stack([dummy(te),sc.transform(te[cols])])
def score(a):
 err=a.predicted-a.actual; de=np.log(a.predicted/a.actual)*100
 return dict(n=len(a),MAE_trips=np.abs(err).mean(),RMSE_trips=np.sqrt(np.mean(err**2)),MAPE_pct=100*np.mean(np.abs(err)/a.actual),WAPE_pct=100*np.abs(err).sum()/a.actual.sum(),MAE_log_points=np.abs(de).mean(),bias_log_points=de.mean())
out=[]; predrows=[]
for cohort,provs,gt in [('primary_training90',eligible,'gt_lag_growth'),('strict_training100',full,'gt_lag_growth'),('positive_only_sensitivity',eligible,'gt_lag_growth_positive_only')]:
 z=d[d.province.isin(provs)].dropna(subset=['lag_bps_yoy',gt]).copy()
 for phase,train_end,evalyear in [('blocked_validation_2025',2024,2025),('frozen_holdout_2026',2025,2026)]:
  tr=z[z.year<=train_end]; te=z[z.year==evalyear]
  assert len(tr)>0 and len(te)>0 and max(tr.period)<min(te.period)
  for alpha in [1,10,100]:
   for mod,cols in [('Seasonal naive',None),('BPS seasonal growth',['lag_bps_yoy']),('BPS + lagged Trends',['lag_bps_yoy',gt])]:
    if mod=='Seasonal naive': yp=np.zeros(len(te))
    else:
     a,b=design(tr,te,cols,sorted(provs)); fit=Ridge(alpha=alpha).fit(a,tr.y100log); yp=fit.predict(b)
    zz=te[['province','period','actual','prior_year']].copy(); zz['predicted']=zz.prior_year*np.exp(yp/100); zz['model']=mod; zz['cohort']=cohort; zz['phase']=phase; zz['alpha']=alpha; zz['train_n']=len(tr)
    predrows.extend(zz.to_dict('records'))
    for p,q in [('ALL',zz),*list(zz.groupby('province'))]:
     out.append(dict(cohort=cohort,phase=phase,alpha=alpha,model=mod,province=p,train_n=len(tr),**score(q)))
pred=pd.DataFrame(predrows); 
R=pd.DataFrame(out)

p=pred[(pred.cohort=='primary_training90')&(pred.phase=='frozen_holdout_2026')&(pred.alpha==10)]
assert p.groupby('model').size().eq(40).all()


reference=pd.read_csv(P/'forecast-evaluation.csv')
keys=['cohort','phase','alpha','model','province']
actual=R.merge(reference,on=keys,validate='one_to_one',suffixes=('_computed','_released'))
assert len(actual)==len(R)==len(reference)
for metric in ['n','train_n','MAE_trips','RMSE_trips','MAPE_pct','WAPE_pct','MAE_log_points','bias_log_points']:
    np.testing.assert_allclose(actual[metric+'_computed'],actual[metric+'_released'],rtol=1e-7,atol=1e-6)
print(f'All {len(R)} published evaluation rows reproduced.')
print(R[(R.alpha==10)&(R.province=='ALL')].to_string(index=False))
