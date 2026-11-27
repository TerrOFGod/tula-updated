import os
import matplotlib
import matplotlib.pyplot as plt
from matplotlib.path import Path
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
import matplotlib.font_manager as fm

# Linux Libertine fonts
font_r = 'C:/Windows/Fonts/LinLibertine_R_G.ttf'
font_b = 'C:/Windows/Fonts/LinLibertine_RB_G.ttf'
font_i = 'C:/Windows/Fonts/LinLibertine_RI_G.ttf'

fm.fontManager.addfont(font_r)
fm.fontManager.addfont(font_b)
fm.fontManager.addfont(font_i)

prop_r = fm.FontProperties(fname=font_r)
prop_b = fm.FontProperties(fname=font_b)
prop_i = fm.FontProperties(fname=font_i)

COLORS = {
    'source': {
        'fill': '#EEFBF3', 'stroke': '#16A34A', 'text': '#14532D', 'sub': '#15803D'
    },
    'gate': {
        'fill': '#FEF9EE', 'stroke': '#D97706', 'text': '#78350F', 'sub': '#B45309'
    },
    'pool': {
        'fill': '#EFF6FF', 'stroke': '#2563EB', 'text': '#1E40AF', 'sub': '#1D4ED8'
    },
    'trigger': {
        'fill': '#F0FDFA', 'stroke': '#0891B2', 'text': '#0E7490', 'sub': '#0F766E'
    },
    'consumer': {
        'fill': '#FEF2F2', 'stroke': '#EF4444', 'text': '#991B1B', 'sub': '#B91C1C'
    }
}

NODE_W = 2.10
NODE_H = 0.65
ROUNDING = 0.12

def draw_node(ax, x, y, ntype, title, sub):
    c = COLORS[ntype]
    box = FancyBboxPatch(
        (x, y), NODE_W, NODE_H,
        boxstyle=f"round,pad=0,rounding_size={ROUNDING}",
        fc=c['fill'],
        ec=c['stroke'],
        lw=2.2,
        zorder=4
    )
    ax.add_patch(box)

    ax.text(
        x + NODE_W / 2, y + NODE_H * 0.63, title,
        fontproperties=prop_b,
        fontsize=12.5,
        color=c['text'],
        ha='center', va='center',
        zorder=5
    )

    ax.text(
        x + NODE_W / 2, y + NODE_H * 0.27, sub,
        fontproperties=prop_i,
        fontsize=10.0,
        color=c['sub'],
        ha='center', va='center',
        zorder=5
    )

def draw_cubic_edge(ax, sp, tp, etype, label='', badge_border='#cbd5e1', badge_text_col='#334155', badge_t=0.5, badge_offset=(0,0)):
    sx, sy = sp
    tx, ty = tp
    dx = tx - sx

    c1x = sx + dx * 0.46
    c1y = sy
    c2x = tx - dx * 0.46
    c2y = ty

    verts = [(sx, sy), (c1x, c1y), (c2x, c2y), (tx, ty)]
    codes = [Path.MOVETO, Path.CURVE4, Path.CURVE4, Path.CURVE4]
    bezier_path = Path(verts, codes)

    if etype == 'resource':
        color = '#64748B'
        ls = '-'
        lw = 2.2
    elif etype == 'trigger':
        color = '#0891B2'
        ls = (0, (5, 3))
        lw = 2.2
    elif etype == 'prob':
        color = '#DC2626'
        ls = (0, (5, 3))
        lw = 2.4
    elif etype == 'cond':
        color = '#0284C7'
        ls = (0, (5, 3))
        lw = 2.4

    arrow = FancyArrowPatch(
        path=bezier_path,
        arrowstyle="-|>",
        mutation_scale=15,
        color=color,
        linestyle=ls,
        linewidth=lw,
        zorder=3
    )
    ax.add_patch(arrow)

    if label:
        t = badge_t
        mx = (1-t)**3 * sx + 3*(1-t)**2 * t * c1x + 3*(1-t) * t**2 * c2x + t**3 * tx
        my = (1-t)**3 * sy + 3*(1-t)**2 * t * c1y + 3*(1-t) * t**2 * c2y + t**3 * ty
        mx += badge_offset[0]
        my += badge_offset[1]

        bbox_props = dict(
            boxstyle="round,pad=0.32,rounding_size=0.18",
            fc="#FFFFFF",
            ec=badge_border,
            lw=1.2,
            zorder=5
        )
        ax.text(
            mx, my, label,
            fontproperties=prop_b,
            fontsize=11.5,
            color=badge_text_col,
            ha='center', va='center',
            bbox=bbox_props,
            zorder=6
        )

def build_fig2c():
    fig, ax = plt.subplots(figsize=(13.2, 6.6), dpi=300)
    ax.set_facecolor('#ffffff')
    fig.patch.set_facecolor('#ffffff')

    # Layout:
    # 5 Rows:
    # Row 1: KEEP_B
    # Row 2: IDLE_B
    # Row 3: BLOCKED_B
    # Row 4: ACQUIRE_B
    # Row 5: RELEASE_B
    #
    # Columns:
    # Col 0: Consumers (X = 0.5)
    # Col 1: Signals (X = 3.9)
    # Col 2: Sources (X = 7.3)
    # Col 3: Trigger END_ROUND (X = 10.7)

    X_CONS = 0.5
    X_SIG = 3.9
    X_SRC = 7.3
    X_TRIG = 10.7

    Y1 = 4.8  # KEEP_B
    Y2 = 3.6  # IDLE_B
    Y3 = 2.4  # BLOCKED_B
    Y4 = 1.2  # ACQUIRE_B
    Y5 = 0.0  # RELEASE_B

    Y_TRIG = Y3 # 2.4 (centered)

    nodes = {
        # Sources
        'KEEP_B_Source':    (X_SRC, Y1, 'source', 'KEEP_B_Source', 'deterministic source'),
        'IDLE_B_Source':    (X_SRC, Y2, 'source', 'IDLE_B_Source', 'deterministic source'),
        'BLOCKED_B_Source': (X_SRC, Y3, 'source', 'BLOCKED_B_Source', 'deterministic source'),
        'ACQUIRE_B_Source': (X_SRC, Y4, 'source', 'ACQUIRE_B_Source', 'deterministic source'),
        'RELEASE_B_Source': (X_SRC, Y5, 'source', 'RELEASE_B_Source', 'deterministic source'),

        # Signals
        'SIG_ACQUIRE_B':    (X_SIG, Y4, 'pool', 'SIG_ACQUIRE_B', 'pool: 0 [0–100]'),
        'SIG_RELEASE_B':    (X_SIG, Y5, 'pool', 'SIG_RELEASE_B', 'pool: 0 [0–100]'),

        # Consumers
        'CONS_KEEP':        (X_SIG, Y1, 'consumer', 'Consumer', 'drain: 1'),
        'CONS_IDLE':        (X_SIG, Y2, 'consumer', 'Consumer', 'drain: 1'),
        'CONS_BLOCKED':     (X_SIG, Y3, 'consumer', 'Consumer', 'drain: 1'),
        'CONS_ACQ':         (X_CONS, Y4, 'consumer', 'Consumer', 'drain: 1'),
        'CONS_REL':         (X_CONS, Y5, 'consumer', 'Consumer', 'drain: 1'),

        # End Round Trigger
        'END_ROUND_Trigger':(X_TRIG, Y_TRIG, 'trigger', 'END_ROUND_Trigger', '→ END_ROUND_Source'),
    }

    # Edges:
    # 1. Resource flows going left
    # KEEP_B -> CONS_KEEP
    # IDLE_B -> CONS_IDLE
    # BLOCKED_B -> CONS_BLOCKED
    # ACQUIRE_B -> SIG_ACQUIRE_B -> CONS_ACQ
    # RELEASE_B -> SIG_RELEASE_B -> CONS_REL
    res_edges = [
        ('KEEP_B_Source', 'CONS_KEEP'),
        ('IDLE_B_Source', 'CONS_IDLE'),
        ('BLOCKED_B_Source', 'CONS_BLOCKED'),
        ('ACQUIRE_B_Source', 'SIG_ACQUIRE_B'),
        ('SIG_ACQUIRE_B', 'CONS_ACQ'),
        ('RELEASE_B_Source', 'SIG_RELEASE_B'),
        ('SIG_RELEASE_B', 'CONS_REL'),
    ]

    for src_id, tgt_id in res_edges:
        # Going left: from left handle of source to right handle of target
        sx = nodes[src_id][0]
        sy = nodes[src_id][1] + NODE_H / 2
        tx = nodes[tgt_id][0] + NODE_W
        ty = nodes[tgt_id][1] + NODE_H / 2
        draw_cubic_edge(ax, (sx, sy), (tx, ty), 'resource', '1', '#CBD5E1', '#334155', 0.5)

    # 2. Trigger activations going right from all 5 sources to END_ROUND_Trigger
    sources = ['KEEP_B_Source', 'IDLE_B_Source', 'BLOCKED_B_Source', 'ACQUIRE_B_Source', 'RELEASE_B_Source']
    for idx, s_name in enumerate(sources):
        sx = nodes[s_name][0] + NODE_W
        sy = nodes[s_name][1] + NODE_H / 2
        tx = nodes['END_ROUND_Trigger'][0]
        # Distribute target handles vertically across END_ROUND_Trigger left edge
        target_handle_y = nodes['END_ROUND_Trigger'][1] + NODE_H * (0.15 + 0.175 * idx)
        draw_cubic_edge(ax, (sx, sy), (tx, target_handle_y), 'trigger', '', badge_border='', badge_text_col='')

    # Draw nodes
    for nid, (x, y, ntype, title, sub) in nodes.items():
        draw_node(ax, x, y, ntype, title, sub)

    ax.set_xlim(0.1, 13.2)
    ax.set_ylim(-0.5, 5.9)
    ax.set_aspect('equal')
    ax.axis('off')

    plt.tight_layout()
    os.makedirs('figures_publication', exist_ok=True)
    out_base = 'figures_publication/fig2c_player_b_sync_clean'
    plt.savefig(f"{out_base}.pdf", bbox_inches='tight')
    plt.savefig(f"{out_base}_300dpi.png", dpi=300, bbox_inches='tight')
    plt.savefig(f"{out_base}_600dpi.png", dpi=600, bbox_inches='tight')
    plt.savefig(f"{out_base}.svg", bbox_inches='tight')
    plt.close()
    print("Generated fig2c_player_b_sync_clean successfully.")

build_fig2c()
