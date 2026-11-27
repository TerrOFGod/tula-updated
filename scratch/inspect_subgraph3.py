import json

with open('video.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

nodes = {n['id']: n for n in data['nodes']}
edges = data['edges']

sub3_nodes = [n for n in data['nodes'] if -250 <= n['position']['x'] <= 1200 and 0 <= n['position']['y'] <= 850]
print("=== SUBGRAPH 3 (Images 3 & 4) ===")
print("Nodes:", len(sub3_nodes))
for n in sub3_nodes:
    print(f"  {n['id'][:8]} | type={n['type']} | name={n.get('data',{}).get('name')} | label={n.get('data',{}).get('label')}")

sub3_ids = {n['id'] for n in sub3_nodes}
sub3_edges = [e for e in edges if e['source'] in sub3_ids and e['target'] in sub3_ids]
print("Edges:", len(sub3_edges))
for e in sub3_edges:
    src = nodes[e['source']].get('data',{}).get('name') or e['source'][:8]
    tgt = nodes[e['target']].get('data',{}).get('name') or e['target'][:8]
    print(f"  {src} -> {tgt} | subtype={e.get('data',{}).get('edgeSubtype')} | block={e.get('data',{}).get('edgeBlock')} | cond={e.get('data',{}).get('conditionValue')} | prob={e.get('data',{}).get('probabilityValue')} | val={e.get('data',{}).get('value')}")
