import json

with open('video.json', 'r', encoding='utf-8') as f:
    d = json.load(f)

nodes = {n['id']: n for n in d['nodes']}
edges = d['edges']

from check_sub5_exact import sub5_nodes as sub5_ids

print("=== EXACT 23 NODES OF FIG2D ===")
for nid in sub5_ids:
    n = nodes[nid]
    t = n['type']
    name = n.get('data',{}).get('name') or ''
    lbl = n.get('data',{}).get('label') or ''
    trig = n.get('data',{}).get('triggerEvent') or ''
    x, y = n['position']['x'], n['position']['y']
    print(f"  {nid[:10]} | {t:13} | name={name:18} | lbl={lbl:3} | trig={trig:18} | x={x:7.1f}, y={y:7.1f}")

sub5_set = set(sub5_ids)
sub5_edges = [e for e in edges if e['source'] in sub5_set and e['target'] in sub5_set]
print(f"\n=== EXACT {len(sub5_edges)} EDGES OF FIG2D ===")
for e in sub5_edges:
    src = nodes[e['source']].get('data',{}).get('name') or nodes[e['source']]['type']
    tgt = nodes[e['target']].get('data',{}).get('name') or nodes[e['target']]['type']
    ed = e.get('data',{})
    print(f"  {src:20} -> {tgt:20} | blk={ed.get('edgeBlock',''):8} | sub={ed.get('edgeSubtype',''):13} | cond={str(ed.get('conditionValue'))[:15]:15} | prob={str(ed.get('probabilityValue'))[:10]:10} | val={ed.get('value')} | sh={e.get('sourceHandle')} | th={e.get('targetHandle')}")
