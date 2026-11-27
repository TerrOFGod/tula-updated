import json

with open('video.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

nodes = {n['id']: n for n in data['nodes']}
edges = data['edges']

# Subgraph 5: Player B decision logic
# Let's find nodes in y > 1200 and not in sub1 (i.e. x < 1200)
sub5_nodes = [n for n in data['nodes'] if n['position']['y'] >= 950 and n['position']['x'] <= 1200]
print("=== SUBGRAPH 5 (Image 5) ===")
print("Nodes:", len(sub5_nodes))
for n in sorted(sub5_nodes, key=lambda x: (x['position']['y'], x['position']['x'])):
    print(f"  x={n['position']['x']:7.1f}, y={n['position']['y']:7.1f} | type={n['type']:12} | name={n.get('data',{}).get('name'):20} | lbl={n.get('data',{}).get('label')}")

sub5_ids = {n['id'] for n in sub5_nodes}
sub5_edges = [e for e in edges if e['source'] in sub5_ids and e['target'] in sub5_ids]
print("Edges:", len(sub5_edges))
for e in sub5_edges:
    src = nodes[e['source']].get('data',{}).get('name') or e['source'][:8]
    tgt = nodes[e['target']].get('data',{}).get('name') or e['target'][:8]
    print(f"  {src} -> {tgt} | subtype={e.get('data',{}).get('edgeSubtype')} | block={e.get('data',{}).get('edgeBlock')} | cond={e.get('data',{}).get('conditionValue')} | prob={e.get('data',{}).get('probabilityValue')} | val={e.get('data',{}).get('value')}")
