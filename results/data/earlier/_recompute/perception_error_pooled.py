import json, os, numpy as np, statistics as st
from collections import defaultdict
R='/Users/jeff/project/Qwen_hackathon/prototype/runs'
NM={'alphabet soup':'alphabet_soup_1','tomato sauce':'tomato_sauce_1','basket':'basket_1'}
agg=defaultdict(list)
for run in ['nor186_nothink','nor186_think1500_partial','nor187_flash_partial']:
  for cond in 'CD':
    idx=f'{R}/{run}/{cond}/index.jsonl'
    if not os.path.exists(idx): continue
    for l in open(idx):
      d=f"{R}/{run}/{cond}/raw/{json.loads(l)['rid']}"
      m=json.load(open(d+'/meta.json')); z=np.load(d+'/steps.npz')
      for e in m.get('perception_log') or []:
        if not e.get('found') or e.get('pos') is None or e['name'] not in NM: continue
        gt=z[f"obj__{NM[e['name']]}__pos"][min(e['step'],len(z['eef_pos'])-1)]; p=np.array(e['pos'])
        for nm in (e['name'],'ALL'):
          agg[(e['source'],nm,'xy')].append(np.linalg.norm(p[:2]-gt[:2])); agg[(e['source'],nm,'dy')].append(abs(p[1]-gt[1]))
          if e.get('pos_raw') is not None: agg[(e['source'],nm,'xy_raw')].append(np.linalg.norm(np.array(e['pos_raw'])[:2]-gt[:2]))
for k,v in sorted(agg.items()): print(k,len(v),'median %.1f cm'%(100*st.median(v)))
