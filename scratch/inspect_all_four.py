import json

with open('video.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

nodes = {n['id']: n for n in data['nodes']}
edges = data['edges']

# Subgraph 1: fig2c (Player B sync)
sub1_nodes = [n for n in data['nodes'] if 1300 <= n['position']['x'] <= 2400 and 1200 <= n['position']['y'] <= 1800]
print("=== SUBGRAPH 1: fig2c (Player B Sync & End Round) ===")
print("Nodes:", len(sub1_nodes))
for n in sorted(sub1_nodes, key=lambda x: (x['position']['y'], x['position']['x'])):
    print(f"  {n['id'][:8]} | type={n['type']} | name={n.get('data',{}).get('name')} | pos=({n['position']['x']:.0f}, {n['position']['y']:.0f})")

sub1_ids = {n['id'] for n in sub1_nodes}
sub1_edges = [e for e in edges if e['source'] in sub1_ids and e['target'] in sub1_ids]
print("Edges:", len(sub1_edges))
for e in sub1_edges:
    src = nodes[e['source']].get('data',{}).get('name') or e['source'][:8]
    tgt = nodes[e['target']].get('data',{}).get('name') or e['target'][:8]
    print(f"  {src} -> {tgt} | block={e.get('data',{}).get('edgeBlock')} | subtype={e.get('data',{}).get('edgeSubtype')} | val={e.get('data',{}).get('value')}")

# Subgraph 5: fig2d (Player B Decision Diamond)
from check_sub5_exact import sub5_nodes as sub5_ids_list
sub5_nodes = [nodes[nid] for nid in sub5_ids_list]
print("\n=== SUBGRAPH 5: fig2d (Player B Decision Diamond) ===")
print("Nodes:", len(sub5_nodes))
for n in sorted(sub5_nodes, key=lambda x: (x['position']['x'], x['position']['y'])):
    print(f"  {n['id'][:8]} | type={n['type']} | name={n.get('data',{}).get('name')} | pos=({n['position']['x']:.0f}, {n['position']['y']:.0f})")

sub5_ids = set(sub5_ids_list)
sub5_edges = [e for e in edges if e['source'] in sub5_ids and e['target'] in sub5_ids]
print("Edges:", len(sub5_edges))
for e in sub5_edges:
    src = nodes[e['source']].get('data',{}).get('name') or e['source'][:8]
    tgt = nodes[e['target']].get('data',{}).get('name') or e['target'][:8]
    cond = e.get('data',{}).get('conditionValue')
    prob = e.get('data',{}).get('probabilityValue')
    print(f"  {src} -> {tgt} | block={e.get('data',{}).get('edgeBlock')} | cond={cond} | prob={prob} | val={e.get('data',{}).get('value')}")
