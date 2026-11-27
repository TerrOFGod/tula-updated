from PIL import Image
import numpy as np
import json

# Let's find node positions from video.json mapped to fig3.png
with open('video.json', 'r', encoding='utf-8') as f:
    d = json.load(f)

sub3_nodes = [n for n in d['nodes'] if -250 <= n['position']['x'] <= 1200 and 0 <= n['position']['y'] <= 850]
nodes_dict = {n['id']: n for n in sub3_nodes}

im = Image.open('fig3.png')
print("Image size:", im.size)

# In fig3.png, let's find the exact node bounding boxes by scanning non-white/green patches
# Let's inspect trace.log or trace-sim files in workspace to see simulation visit frequencies!
