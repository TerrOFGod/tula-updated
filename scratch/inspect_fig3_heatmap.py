from PIL import Image
import numpy as np

im = Image.open('fig3.png')
print("Image size:", im.size)

# Let's inspect colors of nodes in fig3.png
# Let's sample colors at various nodes:
# Top left: TRIALS_POOL
# Middle: CHECK_TRIALS, CHECK_POOL, RESOURCE_POOL
# Right: START_ROUND_HI, START_ROUND_IH, etc.
# In fig3.png, different nodes have different green intensities/shades!
# Let's find unique colors in the node areas:

# Crop and sample different regions
regions = {
    'TRIALS_POOL': (0.15, 0.20),
    'END_ROUND_Source': (0.15, 0.45),
    'CHECK_TRIALS': (0.35, 0.45),
    'session_complete': (0.35, 0.20),
    'resource_exhausted': (0.35, 0.70),
    'CHECK_POOL': (0.45, 0.55),
    'RESOURCE_POOL': (0.45, 0.20),
    'A_HOLDING_POOL': (0.60, 0.20),
    'B_HOLDING_POOL': (0.45, 0.35),
    'START_ROUND_HI': (0.60, 0.35),
    'START_ROUND_IH': (0.60, 0.50),
    'START_ROUND_II': (0.60, 0.65),
    'START_ROUND_HH': (0.60, 0.80),
}

w, h = im.size
print("\nSampled node colors (RGBA) in fig3.png:")
for name, (rx, ry) in regions.items():
    px, py = int(rx * w), int(ry * h)
    # Average color in a 20x20 box around px, py
    box = im.crop((px-15, py-10, px+15, py+10))
    arr = np.array(box)
    avg_color = arr.mean(axis=(0,1)).astype(int)
    hex_col = '#{:02x}{:02x}{:02x}'.format(avg_color[0], avg_color[1], avg_color[2])
    print(f"  {name:20}: rgb=({avg_color[0]:3d}, {avg_color[1]:3d}, {avg_color[2]:3d}) -> {hex_col}")
