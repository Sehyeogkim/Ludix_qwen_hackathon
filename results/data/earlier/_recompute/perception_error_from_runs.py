import json, os, sys, numpy as np, statistics as st
from collections import defaultdict
R='/Users/jeff/project/Qwen_hackathon/prototype/runs'
NM={'alphabet soup':'alphabet_soup_1','tomato sauce':'tomato_sauce_1','basket':'basket_1','water bottle':'water_bottle_1'}
out={}
for run in sys.argv[1:]:
    agg=defaultdict(list)
    for cond in ('C','D'):
        idx=f'{R}/{run}/{cond}/index.jsonl'
        if not os.path.exists(idx): continue
        for l in open(idx):
            rid=json.loads(l)['rid']; d=f'{R}/{run}/{cond}/raw/{rid}'
            m=json.load(open(d+'/meta.json')); z=np.load(d+'/steps.npz',allow_pickle=True)
            n=z['eef_pos'].shape[0]
            for e in m.get('perception_log') or []:
                if not e.get('found') or e.get('pos') is None: continue
                key=f"obj__{NM.get(e['name'],'?')}__pos"
                if key not in z.files: continue
                k=min(e['step'],n-1); gt=z[key][k]
                p=np.array(e['pos']); err=float(np.linalg.norm(p[:2]-gt[:2])); dy=float(abs(p[1]-gt[1]))
                agg[(e['source'],e['name'],'pos')].append(err)
                if e.get('pos_raw') is not None:
                    pr=np.array(e['pos_raw']); agg[(e['source'],e['name'],'pos_raw')].append(float(np.linalg.norm(pr[:2]-gt[:2])))
                agg[(e['source'],'ALL','pos')].append(err)
                agg[(e['source'],'ALL','dy')].append(dy)
    res={}
    for k,v in sorted(agg.items()):
        res['|'.join(k)]={'n':len(v),'median_cm':round(100*st.median(v),1),'max_cm':round(100*max(v),1)}
        print(run,k,len(v),'median %.1f cm'%(100*st.median(v)),'max %.1f'%(100*max(v)))
    out[run]=res
json.dump(out,open(sys.argv[0].replace('.py','.json'),'w'),indent=1)
