#!/usr/bin/env python3
"""Prepare independent public display geometry from ODbL OSM-derived source; data remain separate."""
import csv, json, pathlib, sys
from shapely.geometry import shape, mapping, MultiPolygon
from shapely.ops import unary_union
from shapely.validation import make_valid
src=pathlib.Path(sys.argv[1]); base=pathlib.Path(__file__).resolve().parents[1]
rows=list(csv.DictReader(open(base/'data/province-aggregates.csv')))
alias={'Daerah Istimewa Yogyakarta':'DI YOGYAKARTA','Daerah Khusus Jakarta':'DKI JAKARTA','Kepulauan Bangka Belitung':'KEP. BANGKA BELITUNG','Kepulauan Riau':'KEP. RIAU'}
by_name={r['province']:r['code'] for r in rows}; data=json.load(open(src)); out=[]; paired=set()
for f in data['features']:
    name=f['properties']['province']; code=by_name[alias.get(name,name.upper())]
    g=shape(f['geometry']); assert g.is_valid and not g.is_empty,(name,g.is_valid)
    s=g.simplify(0.008,preserve_topology=True)
    if not s.is_valid:
        fixed=make_valid(s)
        if fixed.geom_type=="GeometryCollection":
            polys=[p for p in fixed.geoms if p.geom_type in ("Polygon","MultiPolygon")]
            fixed=unary_union(polys)
        s=fixed
    if not s.is_valid or s.is_empty or s.geom_type not in ("Polygon","MultiPolygon") or abs(g.area-s.area)/g.area>=0.015:
        s=g; print("Retained original geometry:",name)
    assert s.is_valid and not s.is_empty
    assert abs(g.area-s.area)/g.area<0.015,(name,g.area,s.area)
    assert code not in paired; paired.add(code)
    out.append({'type':'Feature','properties':{'province':name,'bps_code':code,'osm_iso':f['properties']['code']},'geometry':mapping(s)})
assert len(out)==len(rows)==len(paired)==38
path=base/'data/indonesia-province-boundaries-odbl.geojson'
path.write_text(json.dumps({'type':'FeatureCollection','features':out},separators=(',',':')))
print('38/38 complete valid geometry and unique exact/crosswalked names; display simplification up to 0.008 degrees with validity fallback; area difference <1.5% per province; output',path.stat().st_size)
