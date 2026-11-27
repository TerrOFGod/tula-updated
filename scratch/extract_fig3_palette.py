from PIL import Image
import numpy as np

im = Image.open('fig3.png').convert('RGB')
w, h = im.size
arr = np.array(im)

# Let's sample the exact center of each node in fig3.png to get the background fill:
# And sample the border to get the border color!
points = {
    'TRIALS_POOL':        (380, 195),
    'CONS_TRIALS':        (550, 195),
    'END_ROUND_Source':   (380, 425),
    'CHECK_TRIALS':       (730, 425),
    'session_complete':   (730, 195),
    'resource_exhausted': (730, 655),
    'RESOURCE_POOL':      (955, 185),
    'A_HOLDING_POOL':     (1180, 185),
    'B_HOLDING_POOL':     (955, 360),
    'CHECK_POOL':         (950, 545),
    'START_ROUND_HI':     (1210, 325),
    'START_ROUND_IH':     (1210, 465),
    'START_ROUND_II':     (1210, 605),
    'START_ROUND_HH':     (1210, 745),
    'ROUND_HI_Trigger':   (1370, 290),
    'CONS_HI':            (1370, 360),
    'ROUND_IH_Trigger':   (1370, 430),
    'CONS_IH':            (1370, 500),
    'ROUND_II_Trigger':   (1370, 570),
    'CONS_II':            (1370, 640),
    'ROUND_HH_Trigger':   (1370, 710),
    'CONS_HH':            (1370, 780),
}

print("Exact colors from fig3.png:")
for name, (px, py) in points.items():
    # Interior fill color (around px, py)
    crop = arr[py-8:py+8, px-15:px+15]
    # Filter out near white and black
    m = (crop.mean(axis=2) < 240) & (crop.mean(axis=2) > 80)
    if np.any(m):
        col = np.median(crop[m], axis=0).astype(int)
        hex_fill = '#{:02x}{:02x}{:02x}'.format(col[0], col[1], col[2])
    else:
        hex_fill = '#ffffff'
    
    # Border color (scan horizontally from px outwards until finding border)
    # The border is darker than fill
    border_crop = arr[py-12:py+12, px-45:px+45]
    # darkest pixel with green tint
    greens = border_crop[:, :, 1] - border_crop[:, :, 0]
    border_mask = (greens > 15) & (border_crop.mean(axis=2) < 180)
    if np.any(border_mask):
        b_col = np.percentile(border_crop[border_mask], 20, axis=0).astype(int)
        hex_border = '#{:02x}{:02x}{:02x}'.format(b_col[0], b_col[1], b_col[2])
    else:
        hex_border = '#16a34a'
        
    print(f"  '{name}': {{'fill': '{hex_fill}', 'stroke': '{hex_border}'}},")
