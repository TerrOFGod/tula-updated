import json

with open('video.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for e in data['edges']:
    src_h = e.get('sourceHandle')
    tgt_h = e.get('targetHandle')
    if not src_h or not tgt_h:
        # check id
        eid = e.get('id', '')
        print(f"Edge {eid} has src_h={src_h}, tgt_h={tgt_h}")
print("Done checking edge handles.")
