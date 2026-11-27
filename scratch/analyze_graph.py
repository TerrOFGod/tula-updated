import json

with open('video.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

nodes = data['nodes']
edges = data['edges']

print(f"Total nodes: {len(nodes)}, Total edges: {len(edges)}")

node_by_id = {n['id']: n for n in nodes}

for n in sorted(nodes, key=lambda x: (x['position']['y'], x['position']['x'])):
    name = n.get('data', {}).get('name') or ''
    lbl = n.get('data', {}).get('label') or ''
    t = n.get('type')
    x = n['position']['x']
    y = n['position']['y']
    print(f"x={x:7.1f}, y={y:7.1f} | type={t:13} | name={name:22} | lbl={lbl}")
