from PIL import Image
import numpy as np

im = Image.open('fig3.png').convert('RGB')
w, h = im.size
arr = np.array(im)

# Let's search for node text positions or distinctive centroids
# We can find the center of each node by looking at the colored rectangles
# In fig3.png, the background is mostly white (255, 255, 255)
# Let's find connected components of non-white pixels or sample around expected locations:

# Expected approximate relative coordinates in fig3.png:
# Look at fig3.png:
# Top-left:
# TRIALS_POOL is around x=0.19, y=0.20
# Consumer next to TRIALS_POOL is around x=0.29, y=0.20
# END_ROUND_Source is around x=0.19, y=0.45
# CHECK_TRIALS is around x=0.38, y=0.45
# session_complete is around x=0.38, y=0.20
# resource_exhausted is around x=0.38, y=0.70
# CHECK_POOL is around x=0.50, y=0.58
# RESOURCE_POOL is around x=0.50, y=0.18
# B_HOLDING_POOL is around x=0.50, y=0.38
# A_HOLDING_POOL is around x=0.62, y=0.18
# START_ROUND_HI is around x=0.63, y=0.33
# START_ROUND_IH is around x=0.63, y=0.48
# START_ROUND_II is around x=0.63, y=0.63
# START_ROUND_HH is around x=0.63, y=0.78
# Triggers & Consumers are around x=0.71, y=...

sample_points = {
    'TRIALS_POOL': (0.19, 0.20),
    'CONS_TRIALS': (0.29, 0.20),
    'END_ROUND_Source': (0.19, 0.45),
    'CHECK_TRIALS': (0.38, 0.45),
    'session_complete': (0.38, 0.20),
    'resource_exhausted': (0.38, 0.70),
    'RESOURCE_POOL': (0.50, 0.18),
    'B_HOLDING_POOL': (0.50, 0.38),
    'CHECK_POOL': (0.50, 0.58),
    'A_HOLDING_POOL': (0.62, 0.18),
    'START_ROUND_HI': (0.63, 0.33),
    'START_ROUND_IH': (0.63, 0.48),
    'START_ROUND_II': (0.63, 0.63),
    'START_ROUND_HH': (0.63, 0.78),
    'ROUND_HI_Trigger': (0.71, 0.30),
    'CONS_HI': (0.71, 0.37),
    'ROUND_IH_Trigger': (0.71, 0.45),
    'CONS_IH': (0.71, 0.52),
    'ROUND_II_Trigger': (0.71, 0.60),
    'CONS_II': (0.71, 0.67),
    'ROUND_HH_Trigger': (0.71, 0.75),
    'CONS_HH': (0.71, 0.82),
}

print("Node fill colors sampled from fig3.png:")
for name, (rx, ry) in sample_points.items():
    px, py = int(rx * w), int(ry * h)
    # Search around px, py for the node interior color (not white background and not black text)
    crop = arr[max(0, py-25):min(h, py+25), max(0, px-40):min(w, px+40)]
    # filter out near-white (> 245) and dark text (< 80)
    mask = (crop.mean(axis=2) < 240) & (crop.mean(axis=2) > 90)
    if np.any(mask):
        colors = crop[mask]
        median_col = np.median(colors, axis=0).astype(int)
        hex_c = '#{:02x}{:02x}{:02x}'.format(median_col[0], median_col[1], median_col[2])
        print(f"  {name:20}: rgb=({median_col[0]:3d}, {median_col[1]:3d}, {median_col[2]:3d}) -> {hex_c}")
    else:
        print(f"  {name:20}: not found")
