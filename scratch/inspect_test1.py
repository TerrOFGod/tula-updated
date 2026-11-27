import json

with open('video.json', 'r', encoding='utf-8') as f:
    d = json.load(f)

test1_names = [
    'ROUND_HH_Source', 'ROUND_HI_Source', 'DECIDE_REL_A', 'KEEP_A_Trigger', 'RELEASE_A_Trigger',
    'ROUND_IH_Source', 'ROUND_II_Source', 'DECIDE_REQ_A', 'Idle_A_Trigger', 'CHECK_A',
    'ACQUIRE_A_Trigger', 'BLOCKED_A_Trigger'
]

nodes = {n['id']: n for n in d['nodes'] if n.get('data', {}).get('name') in test1_names}
print(f'Found {len(nodes)} nodes:')
for nid, n in sorted(nodes.items(), key=lambda x: (x[1]['position']['y'], x[1]['position']['x'])):
    data = n.get('data', {})
    print(f"  {data.get('name')}: id={nid}, type={n.get('type')}, label='{data.get('label')}', pos=({n['position']['x']}, {n['position']['y']})")

test_ids = set(nodes.keys())
print('\nEdges:')
for e in d['edges']:
    if e['source'] in test_ids and e['target'] in test_ids:
        src = nodes[e['source']]['data']['name']
        tgt = nodes[e['target']]['data']['name']
        edata = e.get('data', {})
        print(f"  {src} -> {tgt}: subtype={edata.get('edgeSubtype')}, block={edata.get('edgeBlock')}, val={edata.get('value')}, cond={edata.get('conditionValue')}, prob={edata.get('probabilityValue')}, sh={e.get('sourceHandle')}, th={e.get('targetHandle')}")
