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

NODE_W = 2.05
NODE_H = 0.65
ROUNDING = 0.12

def draw_node(ax, x, y, ntype, title, sub, w=NODE_W, h=NODE_H):
    c = COLORS[ntype]
    box = FancyBboxPatch(
        (x, y), w, h,
        boxstyle=f"round,pad=0,rounding_size={ROUNDING}",
        fc=c['fill'],
        ec=c['stroke'],
        lw=2.2,
        zorder=4
    )
    ax.add_patch(box)

    ax.text(
        x + w / 2, y + h * 0.63, title,
        fontproperties=prop_b,
        fontsize=12.0,
        color=c['text'],
        ha='center', va='center',
        zorder=5
    )
    ax.text(
        x + w / 2, y + h * 0.27, sub,
        fontproperties=prop_i,
        fontsize=9.8,
        color=c['sub'],
        ha='center', va='center',
        zorder=5
    )

def draw_cubic_edge(ax, sp, tp, etype, label='', badge_border='#CBD5E1', badge_text_col='#334155', badge_t=0.5, badge_offset=(0,0)):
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
    elif etype == 'prob_res':
        color = '#DC2626'
        ls = '-'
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
            fontsize=11.0,
            color=badge_text_col,
            ha='center', va='center',
            bbox=bbox_props,
            zorder=6
        )

def build_fig2d():
    fig, ax = plt.subplots(figsize=(19.0, 9.8), dpi=300)
    ax.set_facecolor('#ffffff')
    fig.patch.set_facecolor('#ffffff')

    # Columns:
    # Left side (Request branch):
    # Col 0: Final Triggers (BLOCKED_B, ACQUIRE_B) (X = 0.5)
    # Col 1: IDLE_B_Trigger & CHECK_B (X = 3.8)
    # Col 2: DECIDE_REQ_B Gate (X = 7.1)
    #
    # Center (5 States from Player A):
    # Col 3: Pools for A states (X = 10.4)
    # Col 4: Sources for A states (X = 13.0)
    #
    # Right side (Release branch):
    # Col 5: DECIDE_REL_B Gate (X = 16.3)
    # Col 6: KEEP_B_Trigger & RELEASE_B_Trigger (X = 19.6)
    #
    # With offsets:
    # Let's calibrate X coordinates:
    X_TRIG_LEFT = 0.5
    X_MID_LEFT  = 3.7
    X_GATE_REQ  = 6.9
    X_POOL_CTR  = 10.2
    X_SRC_CTR   = 12.8
    X_GATE_REL  = 16.1
    X_TRIG_RIGHT= 19.3

    # Y coordinates for the 5 center rows:
    Y1 = 7.2  # IDLE_A
    Y2 = 5.4  # BLOCKED_A
    Y3 = 3.6  # KEEP_A
    Y4 = 1.8  # RELEASE_A
    Y5 = 0.0  # ACQUIRE_A

    # Center Gate Y:
    Y_GATE_CTR = Y3 # 3.6

    nodes = {
        # Center inputs: Sources and Pools
        'IDLE_A_Source':      (X_SRC_CTR, Y1, 'source', 'IDLE_A_Source', 'deterministic'),
        'POOL_IDLE_A':        (X_POOL_CTR, Y1, 'pool', 'IDLE_A_Pool', 'pool: 0 [0–100]'),

        'BLOCKED_A_Source':   (X_SRC_CTR, Y2, 'source', 'BLOCKED_A_Source', 'deterministic'),
        'POOL_BLOCKED_A':     (X_POOL_CTR, Y2, 'pool', 'BLOCKED_A_Pool', 'pool: 0 [0–100]'),

        'KEEP_A_Source':      (X_SRC_CTR, Y3, 'source', 'KEEP_A_Source', 'deterministic'),
        'POOL_KEEP_A':        (X_POOL_CTR, Y3, 'pool', 'KEEP_A_Pool', 'pool: 0 [0–100]'),

        'RELEASE_A_Source':   (X_SRC_CTR, Y4, 'source', 'RELEASE_A_Source', 'deterministic'),
        'POOL_RELEASE_A':     (X_POOL_CTR, Y4, 'pool', 'RELEASE_A_Pool', 'pool: 0 [0–100]'),

        'ACQUIRE_A_Source':   (X_SRC_CTR, Y5, 'source', 'ACQUIRE_A_Source', 'deterministic'),
        'POOL_ACQUIRE_A':     (X_POOL_CTR, Y5, 'pool', 'ACQUIRE_A_Pool', 'pool: 0 [0–100]'),

        # Left side: DECIDE_REQ_B and its outcomes
        'DECIDE_REQ_B':       (X_GATE_REQ, Y_GATE_CTR, 'gate', 'DECIDE_REQ_B', 'deterministic gate'),
        'IDLE_B_Trigger':     (X_MID_LEFT, Y_GATE_CTR + 0.9, 'trigger', 'IDLE_B_Trigger', '→ IDLE_B_Source'),
        'CHECK_B':            (X_MID_LEFT, Y_GATE_CTR - 0.9, 'pool', 'CHECK_B', 'pool: 0 [0–100]'),
        'BLOCKED_B_Trigger':  (X_TRIG_LEFT, Y_GATE_CTR - 0.3, 'trigger', 'BLOCKED_B_Trigger', '→ BLOCKED_B_Source'),
        'ACQUIRE_B_Trigger':  (X_TRIG_LEFT, Y_GATE_CTR - 1.5, 'trigger', 'ACQUIRE_B_Trigger', '→ ACQUIRE_B_Source'),

        # Right side: DECIDE_REL_B and its outcomes
        'DECIDE_REL_B':       (X_GATE_REL, Y_GATE_CTR, 'gate', 'DECIDE_REL_B', 'deterministic gate'),
        'KEEP_B_Trigger':     (X_TRIG_RIGHT, Y_GATE_CTR + 0.9, 'trigger', 'KEEP_B_Trigger', '→ KEEP_B_Source'),
        'RELEASE_B_Trigger':  (X_TRIG_RIGHT, Y_GATE_CTR - 0.9, 'trigger', 'RELEASE_B_Trigger', '→ RELEASE_B_Source'),
    }

    # 1. Sources in center flow left into their respective Pools
    center_pairs = [
        ('IDLE_A_Source', 'POOL_IDLE_A'),
        ('BLOCKED_A_Source', 'POOL_BLOCKED_A'),
        ('KEEP_A_Source', 'POOL_KEEP_A'),
        ('RELEASE_A_Source', 'POOL_RELEASE_A'),
        ('ACQUIRE_A_Source', 'POOL_ACQUIRE_A'),
    ]
    for sname, pname in center_pairs:
        # Going left from source to pool
        sx = nodes[sname][0]
        sy = nodes[sname][1] + NODE_H / 2
        tx = nodes[pname][0] + NODE_W
        ty = nodes[pname][1] + NODE_H / 2
        draw_cubic_edge(ax, (sx, sy), (tx, ty), 'resource', '1', '#CBD5E1', '#334155', 0.5)

    # 2. Pools flow LEFT into DECIDE_REQ_B with condition fx(b==0)=1
    for idx, (_, pname) in enumerate(center_pairs):
        sx = nodes[pname][0]
        sy = nodes[pname][1] + NODE_H / 2
        tx = nodes['DECIDE_REQ_B'][0] + NODE_W
        # Distribute along right edge of DECIDE_REQ_B
        ty = nodes['DECIDE_REQ_B'][1] + NODE_H * (0.15 + 0.175 * idx)
        draw_cubic_edge(ax, (sx, sy), (tx, ty), 'cond', 'fx(b == 0)=1' if idx == 2 else '', '#BAE6FD', '#0369A1', 0.52)

    # 3. Sources/Pools flow RIGHT into DECIDE_REL_B with condition fx(b>0)=1
    for idx, (sname, _) in enumerate(center_pairs):
        sx = nodes[sname][0] + NODE_W
        sy = nodes[sname][1] + NODE_H / 2
        tx = nodes['DECIDE_REL_B'][0]
        ty = nodes['DECIDE_REL_B'][1] + NODE_H * (0.15 + 0.175 * idx)
        draw_cubic_edge(ax, (sx, sy), (tx, ty), 'cond', 'fx(b > 0)=1' if idx == 2 else '', '#BAE6FD', '#0369A1', 0.52)

    # 4. Left side: DECIDE_REQ_B branching (going left!)
    # To IDLE_B_Trigger (upper left)
    sx = nodes['DECIDE_REQ_B'][0]
    sy = nodes['DECIDE_REQ_B'][1] + NODE_H * 0.65
    tx = nodes['IDLE_B_Trigger'][0] + NODE_W
    ty = nodes['IDLE_B_Trigger'][1] + NODE_H / 2
    draw_cubic_edge(ax, (sx, sy), (tx, ty), 'prob', r'$p = \mathrm{neg\_req}$', '#FECDD3', '#BE123C', 0.50, (0, 0.06))

    # To CHECK_B (lower left)
    sx = nodes['DECIDE_REQ_B'][0]
    sy = nodes['DECIDE_REQ_B'][1] + NODE_H * 0.35
    tx = nodes['CHECK_B'][0] + NODE_W
    ty = nodes['CHECK_B'][1] + NODE_H / 2
    draw_cubic_edge(ax, (sx, sy), (tx, ty), 'prob_res', r'$p[1] = p_{\mathrm{req}}$', '#FECDD3', '#BE123C', 0.50, (0, -0.06))

    # From CHECK_B to BLOCKED_B_Trigger and ACQUIRE_B_Trigger (going left!)
    sx = nodes['CHECK_B'][0]
    sy = nodes['CHECK_B'][1] + NODE_H * 0.65
    tx = nodes['BLOCKED_B_Trigger'][0] + NODE_W
    ty = nodes['BLOCKED_B_Trigger'][1] + NODE_H / 2
    draw_cubic_edge(ax, (sx, sy), (tx, ty), 'cond', 'fx(res == 0)', '#BAE6FD', '#0369A1', 0.50, (0, 0.06))

    sx = nodes['CHECK_B'][0]
    sy = nodes['CHECK_B'][1] + NODE_H * 0.35
    tx = nodes['ACQUIRE_B_Trigger'][0] + NODE_W
    ty = nodes['ACQUIRE_B_Trigger'][1] + NODE_H / 2
    draw_cubic_edge(ax, (sx, sy), (tx, ty), 'cond', 'fx(res > 0)', '#BAE6FD', '#0369A1', 0.50, (0, -0.06))

    # 5. Right side: DECIDE_REL_B branching (going right!)
    sx = nodes['DECIDE_REL_B'][0] + NODE_W
    sy = nodes['DECIDE_REL_B'][1] + NODE_H * 0.65
    tx = nodes['KEEP_B_Trigger'][0]
    ty = nodes['KEEP_B_Trigger'][1] + NODE_H / 2
    draw_cubic_edge(ax, (sx, sy), (tx, ty), 'prob', r'$p = \mathrm{neg\_rel}$', '#FECDD3', '#BE123C', 0.50, (0, 0.06))

    sx = nodes['DECIDE_REL_B'][0] + NODE_W
    sy = nodes['DECIDE_REL_B'][1] + NODE_H * 0.35
    tx = nodes['RELEASE_B_Trigger'][0]
    ty = nodes['RELEASE_B_Trigger'][1] + NODE_H / 2
    draw_cubic_edge(ax, (sx, sy), (tx, ty), 'prob', r'$p = p_{\mathrm{rel}}$', '#FECDD3', '#BE123C', 0.50, (0, -0.06))

    # Draw nodes
    for nid, (x, y, ntype, title, sub) in nodes.items():
        draw_node(ax, x, y, ntype, title, sub)

    ax.set_xlim(0.1, 21.8)
    ax.set_ylim(-0.4, 8.3)
    ax.set_aspect('equal')
    ax.axis('off')

    plt.tight_layout()
    os.makedirs('figures_publication', exist_ok=True)
    out_base = 'figures_publication/fig2d_player_b_decide_clean'
    plt.savefig(f"{out_base}.pdf", bbox_inches='tight')
    plt.savefig(f"{out_base}_300dpi.png", dpi=300, bbox_inches='tight')
    plt.savefig(f"{out_base}_600dpi.png", dpi=600, bbox_inches='tight')
    plt.savefig(f"{out_base}.svg", bbox_inches='tight')
    plt.close()
    print("Generated fig2d_player_b_decide_clean successfully.")

build_fig2d()
