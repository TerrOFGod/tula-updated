import json

with open('video.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

nodes = {n['id']: n for n in data['nodes']}
edges = data['edges']

# Check all node types and icons needed
type_counts = {}
for n in data['nodes']:
    t = n.get('type')
    type_counts[t] = type_counts.get(t, 0) + 1
print("Node type counts:", type_counts)

# Check all edge subtypes
edge_subtypes = {}
for e in data['edges']:
    st = e.get('data', {}).get('edgeSubtype')
    blk = e.get('data', {}).get('edgeBlock')
    key = f"{blk}:{st}"
    edge_subtypes[key] = edge_subtypes.get(key, 0) + 1
print("Edge subtype counts:", edge_subtypes)
