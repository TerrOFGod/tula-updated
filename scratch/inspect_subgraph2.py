import json

with open('video.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

nodes = {n['id']: n for n in data['nodes']}
edges = data['edges']

sub2_nodes = [n for n in data['nodes'] if -2400 <= n['position']['x'] <= -1400 and 650 <= n['position']['y'] <= 1250]
print("=== SUBGRAPH 2 (Image 2) ===")
print("Nodes:", len(sub2_nodes))
for n in sub2_nodes:
    print(f"  {n['id'][:8]} | type={n['type']} | name={n.get('data',{}).get('name')} | label={n.get('data',{}).get('label')}")

sub2_ids = {n['id'] for n in sub2_nodes}
sub2_edges = [e for e in edges if e['source'] in sub2_ids and e['target'] in sub2_ids]
print("Edges:", len(sub2_edges))
for e in sub2_edges:
    src = nodes[e['source']].get('data',{}).get('name') or e['source'][:8]
    tgt = nodes[e['target']].get('data',{}).get('name') or e['target'][:8]
    print(f"  {src} -> {tgt} | subtype={e.get('data',{}).get('edgeSubtype')} | block={e.get('data',{}).get('edgeBlock')} | cond={e.get('data',{}).get('conditionValue')} | prob={e.get('data',{}).get('probabilityValue')} | val={e.get('data',{}).get('value')}")
