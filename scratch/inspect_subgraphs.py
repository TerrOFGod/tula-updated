import json

with open('video.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

nodes = {n['id']: n for n in data['nodes']}
edges = data['edges']

# Subgraph 1: Image 1 (Player B sources, SIG_ACQUIRE_B, SIG_RELEASE_B, END_ROUND_Trigger)
# Let's find nodes in x in [1300, 2400], y in [1200, 1800]
sub1_nodes = [n for n in data['nodes'] if 1300 <= n['position']['x'] <= 2400 and 1200 <= n['position']['y'] <= 1800]
print("=== SUBGRAPH 1 (Image 1) ===")
print("Nodes:", len(sub1_nodes))
for n in sub1_nodes:
    print(f"  {n['id'][:8]} | type={n['type']} | name={n.get('data',{}).get('name')} | label={n.get('data',{}).get('label')}")

sub1_ids = {n['id'] for n in sub1_nodes}
sub1_edges = [e for e in edges if e['source'] in sub1_ids and e['target'] in sub1_ids]
print("Edges:", len(sub1_edges))
for e in sub1_edges:
    src = nodes[e['source']].get('data',{}).get('name') or e['source'][:8]
    tgt = nodes[e['target']].get('data',{}).get('name') or e['target'][:8]
    print(f"  {src} -> {tgt} | subtype={e.get('data',{}).get('edgeSubtype')} | block={e.get('data',{}).get('edgeBlock')} | cond={e.get('data',{}).get('conditionValue')} | prob={e.get('data',{}).get('probabilityValue')} | val={e.get('data',{}).get('value')}")
