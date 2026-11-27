import matplotlib
import matplotlib.pyplot as plt
import matplotlib.patches as patches
import matplotlib.font_manager as fm
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
import numpy as np
import os

# Register fonts
font_r_path = 'C:/Windows/Fonts/LinLibertine_R_G.ttf'
font_b_path = 'C:/Windows/Fonts/LinLibertine_RB_G.ttf'
font_i_path = 'C:/Windows/Fonts/LinLibertine_RI_G.ttf'

fm.fontManager.addfont(font_r_path)
fm.fontManager.addfont(font_b_path)
fm.fontManager.addfont(font_i_path)

prop_r = fm.FontProperties(fname=font_r_path)
prop_b = fm.FontProperties(fname=font_b_path)
prop_i = fm.FontProperties(fname=font_i_path)

# Let's define the figure size
# For half A4 page (width ~ 85 mm = 3.35 in, or full column ~ 6.5 in if needed).
# Let's design it with a clear aspect ratio, e.g. 10 x 5.5 inches for high quality rendering.
fig, ax = plt.subplots(figsize=(12, 6.8), dpi=300)
ax.set_facecolor('#ffffff')
fig.patch.set_facecolor('#ffffff')

# Color palette
COLORS = {
    'source': {'fill': '#DCFCE7', 'stroke': '#16A34A', 'text': '#14532D', 'sub': '#166534'},
    'gate':   {'fill': '#FEF3C7', 'stroke': '#D97706', 'text': '#78350F', 'sub': '#92400E'},
    'pool':   {'fill': '#DBEAFE', 'stroke': '#2563EB', 'text': '#1E40AF', 'sub': '#1E3A8A'},
    'trigger':{'fill': '#CFFAFE', 'stroke': '#0891B2', 'text': '#0E7490', 'sub': '#155E75'},
}

# Block dimensions
W = 2.1
H = 0.82
RAD = 0.12

# Nodes layout
# 4 columns:
# Col 0: Sources (X = 0)
# Col 1: Gates (X = 3.2)
# Col 2: Intermediate (X = 6.4)
# Col 3: Final Triggers (X = 9.6)

# Y coordinates:
# Top branch (Release A):
# Y = 5.2 (Row 1: ROUND_HH_Source, KEEP_A_Trigger)
# Y = 4.4 (Gate: DECIDE_REL_A)
# Y = 3.6 (Row 2: ROUND_HI_Source, RELEASE_A_Trigger)

# Bottom branch (Request A):
# Y = 2.4 (Row 3: ROUND_IH_Source, IDLE_A_Trigger, ACQUIRE_A_Trigger at 2.4)
# Y = 1.6 (Gate: DECIDE_REQ_A)
# Y = 0.8 (Row 4: ROUND_II_Source, CHECK_A, BLOCKED_A_Trigger at 0.8)

NODES = {
    # Top branch
    'ROUND_HH_Source': {
        'x': 0.0, 'y': 5.2, 'type': 'source',
        'title': 'ROUND_HH_Source', 'sub': 'deterministic source'
    },
    'ROUND_HI_Source': {
        'x': 0.0, 'y': 3.6, 'type': 'source',
        'title': 'ROUND_HI_Source', 'sub': 'deterministic source'
    },
    'DECIDE_REL_A': {
        'x': 3.1, 'y': 4.4, 'type': 'gate',
        'title': 'DECIDE_REL_A', 'sub': 'deterministic gate'
    },
    'KEEP_A_Trigger': {
        'x': 6.2, 'y': 5.2, 'type': 'trigger',
        'title': 'KEEP_A_Trigger', 'sub': '→ KEEP_A_Source'
    },
    'RELEASE_A_Trigger': {
        'x': 6.2, 'y': 3.6, 'type': 'trigger',
        'title': 'RELEASE_A_Trigger', 'sub': '→ RELEASE_A_Source'
    },

    # Bottom branch
    'ROUND_IH_Source': {
        'x': 0.0, 'y': 2.2, 'type': 'source',
        'title': 'ROUND_IH_Source', 'sub': 'deterministic source'
    },
    'ROUND_II_Source': {
        'x': 0.0, 'y': 0.6, 'type': 'source',
        'title': 'ROUND_II_Source', 'sub': 'deterministic source'
    },
    'DECIDE_REQ_A': {
        'x': 3.1, 'y': 1.4, 'type': 'gate',
        'title': 'DECIDE_REQ_A', 'sub': 'deterministic gate'
    },
    'IDLE_A_Trigger': {
        'x': 6.2, 'y': 2.2, 'type': 'trigger',
        'title': 'IDLE_A_Trigger', 'sub': '→ IDLE_A_Source'
    },
    'CHECK_A': {
        'x': 6.2, 'y': 0.6, 'type': 'pool',
        'title': 'CHECK_A', 'sub': 'pool: 0 [0–100]'
    },
    'ACQUIRE_A_Trigger': {
        'x': 9.4, 'y': 1.8, 'type': 'trigger',
        'title': 'ACQUIRE_A_Trigger', 'sub': '→ ACQUIRE_A_Source'
    },
    'BLOCKED_A_Trigger': {
        'x': 9.4, 'y': 0.6, 'type': 'trigger',
        'title': 'BLOCKED_A_Trigger', 'sub': '→ BLOCKED_A_Source'
    },
}

# Edges
EDGES = [
    # Top branch
    {
        'src': 'ROUND_HH_Source', 'tgt': 'DECIDE_REL_A',
        'type': 'resource', 'label': '1', 'rad': 0.15,
        'badge_color': '#475569', 'badge_border': '#94A3B8'
    },
    {
        'src': 'ROUND_HI_Source', 'tgt': 'DECIDE_REL_A',
        'type': 'resource', 'label': '1', 'rad': -0.15,
        'badge_color': '#475569', 'badge_border': '#94A3B8'
    },
    {
        'src': 'DECIDE_REL_A', 'tgt': 'KEEP_A_Trigger',
        'type': 'prob', 'label': r'$p = \mathrm{neg\_rel}$', 'rad': 0.15,
        'badge_color': '#BE123C', 'badge_border': '#FDA4AF'
    },
    {
        'src': 'DECIDE_REL_A', 'tgt': 'RELEASE_A_Trigger',
        'type': 'prob', 'label': r'$p = p_{\mathrm{rel}}$', 'rad': -0.15,
        'badge_color': '#BE123C', 'badge_border': '#FDA4AF'
    },

    # Bottom branch
    {
        'src': 'ROUND_IH_Source', 'tgt': 'DECIDE_REQ_A',
        'type': 'resource', 'label': '1', 'rad': 0.15,
        'badge_color': '#475569', 'badge_border': '#94A3B8'
    },
    {
        'src': 'ROUND_II_Source', 'tgt': 'DECIDE_REQ_A',
        'type': 'resource', 'label': '1', 'rad': -0.15,
        'badge_color': '#475569', 'badge_border': '#94A3B8'
    },
    {
        'src': 'DECIDE_REQ_A', 'tgt': 'IDLE_A_Trigger',
        'type': 'prob', 'label': r'$p = \mathrm{neg\_req}$', 'rad': 0.15,
        'badge_color': '#BE123C', 'badge_border': '#FDA4AF'
    },
    {
        'src': 'DECIDE_REQ_A', 'tgt': 'CHECK_A',
        'type': 'prob_res', 'label': r'$p[1] = p_{\mathrm{req}}$', 'rad': -0.15,
        'badge_color': '#BE123C', 'badge_border': '#FDA4AF'
    },
    {
        'src': 'CHECK_A', 'tgt': 'ACQUIRE_A_Trigger',
        'type': 'cond', 'label': r'$\mathrm{fx}(res > 0)$', 'rad': 0.22,
        'badge_color': '#0369A1', 'badge_border': '#7DD3FC'
    },
    {
        'src': 'CHECK_A', 'tgt': 'BLOCKED_A_Trigger',
        'type': 'cond', 'label': r'$\mathrm{fx}(res == 0)$', 'rad': 0.0,
        'badge_color': '#0369A1', 'badge_border': '#7DD3FC'
    },
]

# Helper to get handle points
def get_handles(node_key):
    info = NODES[node_key]
    x, y = info['x'], info['y']
    return {
        'right': (x + W, y + H/2),
        'left':  (x, y + H/2),
        'top':   (x + W/2, y + H),
        'bottom':(x + W/2, y)
    }

# 1. Draw Edges first so arrows go cleanly to the boxes
for e in EDGES:
    src_h = get_handles(e['src'])['right']
    tgt_h = get_handles(e['tgt'])['left']
    rad = e.get('rad', 0.0)

    # Style
    etype = e['type']
    if etype == 'resource':
        color = '#64748B'
        ls = '-'
        lw = 2.0
    elif etype == 'prob':
        color = '#E11D48'
        ls = '--'
        lw = 2.2
    elif etype == 'prob_res':
        color = '#E11D48'
        ls = '-'
        lw = 2.2
    elif etype == 'cond':
        color = '#0284C7'
        ls = '--'
        lw = 2.2

    # Draw arrow patch
    arrow = FancyArrowPatch(
        src_h, tgt_h,
        connectionstyle=f"arc3,rad={rad}",
        arrowstyle="-|>",
        mutation_scale=16,
        color=color,
        linestyle=ls,
        linewidth=lw,
        zorder=2
    )
    ax.add_patch(arrow)

    # Calculate badge position roughly at midpoint of curve
    mx = (src_h[0] + tgt_h[0]) / 2.0
    my = (src_h[1] + tgt_h[1]) / 2.0
    # Offset perpendicular to chord for curve
    dx = tgt_h[0] - src_h[0]
    dy = tgt_h[1] - src_h[1]
    dist = np.hypot(dx, dy)
    if dist > 0:
        nx = -dy / dist
        ny = dx / dist
        # shift along normal based on rad
        mx += nx * rad * dist * 0.45
        my += ny * rad * dist * 0.45

    # Badge label
    bbox_props = dict(
        boxstyle="round,pad=0.35,rounding_size=0.18",
        fc="#FFFFFF",
        ec=e['badge_border'],
        lw=1.2,
        zorder=4
    )
    ax.text(
        mx, my, e['label'],
        fontproperties=prop_b,
        fontsize=11.5,
        color=e['badge_color'],
        ha='center', va='center',
        bbox=bbox_props,
        zorder=5
    )

# 2. Draw Nodes
for k, n in NODES.items():
    x, y = n['x'], n['y']
    cinfo = COLORS[n['type']]

    # Box
    box = FancyBboxPatch(
        (x, y), W, H,
        boxstyle=f"round,pad=0,rounding_size={RAD}",
        fc=cinfo['fill'],
        ec=cinfo['stroke'],
        lw=2.0,
        zorder=3
    )
    ax.add_patch(box)

    # Title
    ax.text(
        x + W/2, y + H*0.62, n['title'],
        fontproperties=prop_b,
        fontsize=12.5,
        color=cinfo['text'],
        ha='center', va='center',
        zorder=4
    )

    # Subtitle
    ax.text(
        x + W/2, y + H*0.28, n['sub'],
        fontproperties=prop_i,
        fontsize=10.0,
        color=cinfo['sub'],
        ha='center', va='center',
        zorder=4
    )

# Add Branch Section Labels / Annotations on the left or top
ax.text(-0.2, 5.9, 'Освобождение (Release Decision)', fontproperties=prop_b, fontsize=13, color='#334155', ha='left', va='center')
ax.text(-0.2, 2.9, 'Запрос ресурса (Request Decision)', fontproperties=prop_b, fontsize=13, color='#334155', ha='left', va='center')

# Dividers or subtle background grouping if appropriate
# Set limits with padding
ax.set_xlim(-0.6, 12.0)
ax.set_ylim(0.0, 6.3)
ax.set_aspect('equal')
ax.axis('off')

plt.tight_layout()
os.makedirs('figures_simplified', exist_ok=True)
plt.savefig('figures_simplified/fig2_simplified.png', dpi=300, bbox_inches='tight')
plt.savefig('figures_simplified/fig2_simplified.pdf', bbox_inches='tight')
plt.savefig('figures_simplified/fig2_simplified.svg', bbox_inches='tight')
print('Rendered figures_simplified/fig2_simplified.* successfully!')
