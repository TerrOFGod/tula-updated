import json
d = json.load(open('video.json', encoding='utf-8'))
id2name = {n['id']: n.get('data',{}).get('name') for n in d['nodes']}
for e in d['edges']:
    src = id2name.get(e['source'])
    tgt = id2name.get(e['target'])
    if any(k in str((src, tgt)) for k in ['RESOURCE_POOL', 'A_HOLDING_POOL', 'B_HOLDING_POOL']):
        cond = e.get('data', {}).get('conditionValue')
        sh = e.get('sourceHandle')
        th = e.get('targetHandle')
        print(f"{src} -> {tgt} | sh={sh} th={th} | cond={cond} | handlers={e.get('data',{}).get('positionHandlers')}")
