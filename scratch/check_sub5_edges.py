import json
d = json.load(open('video.json', encoding='utf-8'))
nodes = {n['id']: n for n in d['nodes']}
id2name = {n['id']: n.get('data',{}).get('name') or n['id'][:8] for n in d['nodes']}

from check_sub5_exact import sub5_nodes
sub5_set = set(sub5_nodes)

sub5_edges = [e for e in d['edges'] if e['source'] in sub5_set and e['target'] in sub5_set]
print(f"Edges in Subgraph 5: {len(sub5_edges)}")
for e in sub5_edges:
    src = id2name[e['source']]
    tgt = id2name[e['target']]
    cond = e.get('data',{}).get('conditionValue')
    prob = e.get('data',{}).get('probabilityValue')
    val = e.get('data',{}).get('value')
    sh = e.get('sourceHandle')
    th = e.get('targetHandle')
    blk = e.get('data',{}).get('edgeBlock')
    sub = e.get('data',{}).get('edgeSubtype')
    print(f"  {src:18} -> {tgt:18} | {sh:6} -> {th:6} | {blk:8} {str(sub):12} | cond={cond} prob={prob} val={val}")
