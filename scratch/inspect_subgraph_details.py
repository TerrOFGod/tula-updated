import json

with open('video.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

nodes = {n['id']: n for n in data['nodes']}
edges = data['edges']

def dump_sub(name, node_ids):
    print(f"=== {name} ({len(node_ids)} nodes) ===")
    sub_nodes = [nodes[nid] for nid in node_ids]
    for n in sorted(sub_nodes, key=lambda x: (x['position']['y'], x['position']['x'])):
        d = n.get('data', {})
        print(f"  {n['id'][:8]} | type={n['type']:13} | name={d.get('name',''):20} | lbl={d.get('label',''):3} | pos=({n['position']['x']:6.1f}, {n['position']['y']:6.1f})")
    
    id_set = set(node_ids)
    sub_edges = [e for e in edges if e['source'] in id_set and e['target'] in id_set]
    print(f"Edges: {len(sub_edges)}")
    for e in sub_edges:
        sname = nodes[e['source']].get('data',{}).get('name') or nodes[e['source']]['type']
        tname = nodes[e['target']].get('data',{}).get('name') or nodes[e['target']]['type']
        ed = e.get('data',{})
        print(f"  {sname:20} -> {tname:20} | blk={ed.get('edgeBlock',''):8} | sub={ed.get('edgeSubtype',''):13} | cond={str(ed.get('conditionValue'))[:18]:18} | prob={str(ed.get('probabilityValue'))[:10]:10} | val={ed.get('value')}")

# 1. Fig 2c (Player B sync)
sub1_ids = [n['id'] for n in data['nodes'] if 1300 <= n['position']['x'] <= 2400 and 1200 <= n['position']['y'] <= 1800]
dump_sub("Fig 2c: Player B Sync", sub1_ids)

# 2. Fig 2a & 3 (Coordinator)
sub3_ids = [n['id'] for n in data['nodes'] if -250 <= n['position']['x'] <= 1200 and 0 <= n['position']['y'] <= 850]
dump_sub("Fig 2a & 3: Coordinator Pools", sub3_ids)

# 3. Fig 2d (Player B Decide Diamond)
from check_sub5_exact import sub5_nodes as sub5_ids
dump_sub("Fig 2d: Player B Decide", sub5_ids)
