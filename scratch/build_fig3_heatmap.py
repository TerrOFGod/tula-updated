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

# Exact heatmap palette extracted from fig3.png:
HEATMAP_NODES = {
    'TRIALS_POOL':        {'fill': '#15993e', 'stroke': '#0d6b2b', 'text': '#ffffff', 'sub': '#dcfce7'},
    'CONS_TRIALS':        {'fill': '#38d96e', 'stroke': '#16a34a', 'text': '#064e3b', 'sub': '#065f46'},
    'END_ROUND_Source':   {'fill': '#15993e', 'stroke': '#0d6b2b', 'text': '#ffffff', 'sub': '#dcfce7'},
    'CHECK_TRIALS':       {'fill': '#15993e', 'stroke': '#0d6b2b', 'text': '#ffffff', 'sub': '#dcfce7'},
    'session_complete':   {'fill': '#96f3b5', 'stroke': '#22c55e', 'text': '#064e3b', 'sub': '#065f46'},
    'resource_exhausted': {'fill': '#96f2b5', 'stroke': '#22c55e', 'text': '#064e3b', 'sub': '#065f46'},
    'RESOURCE_POOL':      {'fill': '#38d96e', 'stroke': '#16a34a', 'text': '#064e3b', 'sub': '#065f46'},
    'A_HOLDING_POOL':     {'fill': '#6fee9a', 'stroke': '#16a34a', 'text': '#064e3b', 'sub': '#065f46'},
    'B_HOLDING_POOL':     {'fill': '#6fee9a', 'stroke': '#16a34a', 'text': '#064e3b', 'sub': '#065f46'},
    'CHECK_POOL':         {'fill': '#15ba4c', 'stroke': '#0d6b2b', 'text': '#ffffff', 'sub': '#dcfce7'},
    'START_ROUND_HI':     {'fill': '#8df1b0', 'stroke': '#22c55e', 'text': '#064e3b', 'sub': '#065f46'},
    'START_ROUND_IH':     {'fill': '#70ef9b', 'stroke': '#16a34a', 'text': '#064e3b', 'sub': '#065f46'},
    'START_ROUND_II':     {'fill': '#41ea79', 'stroke': '#16a34a', 'text': '#064e3b', 'sub': '#065f46'},
    'START_ROUND_HH':     {'fill': '#32e86f', 'stroke': '#15803d', 'text': '#064e3b', 'sub': '#065f46'},
    'ROUND_HI_Trigger':   {'fill': '#a7f3c1', 'stroke': '#4ade80', 'text': '#064e3b', 'sub': '#065f46'},
    'CONS_HI':            {'fill': '#a7f3c1', 'stroke': '#4ade80', 'text': '#064e3b', 'sub': '#065f46'},
    'ROUND_IH_Trigger':   {'fill': '#93f3b3', 'stroke': '#22c55e', 'text': '#064e3b', 'sub': '#065f46'},
    'CONS_IH':            {'fill': '#93f3b3', 'stroke': '#22c55e', 'text': '#064e3b', 'sub': '#065f46'},
    'ROUND_II_Trigger':   {'fill': '#82f1a7', 'stroke': '#16a34a', 'text': '#064e3b', 'sub': '#065f46'},
    'CONS_II':            {'fill': '#82f1a7', 'stroke': '#16a34a', 'text': '#064e3b', 'sub': '#065f46'},
    'ROUND_HH_Trigger':   {'fill': '#6fee9a', 'stroke': '#16a34a', 'text': '#064e3b', 'sub': '#065f46'},
    'CONS_HH':            {'fill': '#6fee9a', 'stroke': '#16a34a', 'text': '#064e3b', 'sub': '#065f46'},
}

NODE_W = 2.05
NODE_H = 0.65
ROUNDING = 0.12

def draw_heatmap_node(ax, x, y, name, title, sub, sim_prob=None):
    c = HEATMAP_NODES.get(name, {'fill': '#DCFCE7', 'stroke': '#16A34A', 'text': '#14532D', 'sub': '#15803D'})
    box = FancyBboxPatch(
        (x, y), NODE_W, NODE_H,
        boxstyle=f"round,pad=0,rounding_size={ROUNDING}",
        fc=c['fill'],
        ec=c['stroke'],
        lw=2.2,
        zorder=4
    )
    ax.add_patch(box)

    if sim_prob:
        ax.text(
            x + NODE_W / 2, y + NODE_H * 0.72, title,
            fontproperties=prop_b,
            fontsize=11.5,
            color=c['text'],
            ha='center', va='center',
            zorder=5
        )
        pw, ph = 1.65, 0.24
        px = x + (NODE_W - pw) / 2
        py = y + 0.08
        pill = FancyBboxPatch(
            (px, py), pw, ph,
            boxstyle="round,pad=0,rounding_size=0.08",
            fc="#EFF6FF", ec="#93C5FD", lw=1.0, zorder=5
        )
        ax.add_patch(pill)
        ax.text(
            px + pw / 2, py + ph / 2, sim_prob,
            fontproperties=prop_b,
            fontsize=9.0,
            color="#1D4ED8",
            ha='center', va='center',
            zorder=6
        )
    else:
        ax.text(
            x + NODE_W / 2, y + NODE_H * 0.63, title,
            fontproperties=prop_b,
            fontsize=12.0,
            color=c['text'],
            ha='center', va='center',
            zorder=5
        )
        ax.text(
            x + NODE_W / 2, y + NODE_H * 0.27, sub,
            fontproperties=prop_i,
            fontsize=9.8,
            color=c['sub'],
            ha='center', va='center',
            zorder=5
        )

def draw_heatmap_edge(ax, sp, tp, edge_color, lw, ls='-', label='', badge_t=0.5, badge_offset=(0,0), curve_h=True):
    sx, sy = sp
    tx, ty = tp
    dx = tx - sx
    dy = ty - sy

    if curve_h:
        c1x = sx + dx * 0.46
        c1y = sy
        c2x = tx - dx * 0.46
        c2y = ty
    else:
        c1x = sx
        c1y = sy + dy * 0.46
        c2x = tx
        c2y = ty - dy * 0.46

    verts = [(sx, sy), (c1x, c1y), (c2x, c2y), (tx, ty)]
    codes = [Path.MOVETO, Path.CURVE4, Path.CURVE4, Path.CURVE4]
    bezier_path = Path(verts, codes)

    arrow = FancyArrowPatch(
        path=bezier_path,
        arrowstyle="-|>",
        mutation_scale=15 + lw * 0.8,
        color=edge_color,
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
            boxstyle="round,pad=0.30,rounding_size=0.16",
            fc="#FFFFFF",
            ec="#86EFAC",
            lw=1.2,
            zorder=5
        )
        ax.text(
            mx, my, label,
            fontproperties=prop_b,
            fontsize=10.5,
            color="#14532D",
            ha='center', va='center',
            bbox=bbox_props,
            zorder=6
        )

def build_fig3_heatmap():
    fig, ax = plt.subplots(figsize=(17.2, 9.6), dpi=300)
    ax.set_facecolor('#ffffff')
    fig.patch.set_facecolor('#ffffff')

    X0 = 0.5
    Y_TRIAL = 7.8
    Y_SRC = 4.9

    X1 = 3.6
    Y_CONS_TR = 7.8

    X2 = 6.4
    Y_WIN = 7.8
    Y_CTR = 4.9
    Y_LOSE = 2.0

    X3 = 9.8
    Y_RES = 7.8
    Y_HOLD_B = 4.9
    Y_CHK_P = 2.0

    X4 = 13.0
    Y_HOLD_A = 7.8
    Y_HI = 4.5
    Y_IH = 3.1
    Y_II = 1.7
    Y_HH = 0.3

    X5_TRIG = 16.2
    X5_CONS = 16.2

    nodes = {
        'TRIALS_POOL':        (X0, Y_TRIAL, 'TRIALS_POOL', 'TRIALS_POOL', 'pool: 3 [0–100]', None),
        'CONS_TRIALS':        (X1, Y_CONS_TR, 'CONS_TRIALS', 'Consumer', 'drain: 1', None),
        'END_ROUND_Source':   (X0, Y_SRC, 'END_ROUND_Source', 'END_ROUND_Source', 'deterministic', None),

        'session_complete':   (X2, Y_WIN, 'session_complete', 'session_complete', 'win', r'$\hat{p} = 0.506 \pm 0.022$'),
        'CHECK_TRIALS':       (X2, Y_CTR, 'CHECK_TRIALS', 'CHECK_TRIALS', 'pool: 0 [0–100]', None),
        'resource_exhausted': (X2, Y_LOSE, 'resource_exhausted', 'resource_exhausted', 'lose', r'$\hat{p} = 0.493 \pm 0.022$'),

        'RESOURCE_POOL':      (X3, Y_RES, 'RESOURCE_POOL', 'RESOURCE_POOL', 'pool: 2 [0–100]', None),
        'A_HOLDING_POOL':     (X4, Y_HOLD_A, 'A_HOLDING_POOL', 'A_HOLDING_POOL', 'pool: 0 [0–100]', None),
        'B_HOLDING_POOL':     (X3, Y_HOLD_B, 'B_HOLDING_POOL', 'B_HOLDING_POOL', 'pool: 0 [0–100]', None),

        'CHECK_POOL':         (X3, Y_CHK_P, 'CHECK_POOL', 'CHECK_POOL', 'pool: 1 [0–100]', None),

        'START_ROUND_HI':     (X4, Y_HI, 'START_ROUND_HI', 'START_ROUND_HI', 'pool: 0 [0–100]', None),
        'START_ROUND_IH':     (X4, Y_IH, 'START_ROUND_IH', 'START_ROUND_IH', 'pool: 0 [0–100]', None),
        'START_ROUND_II':     (X4, Y_II, 'START_ROUND_II', 'START_ROUND_II', 'pool: 0 [0–100]', None),
        'START_ROUND_HH':     (X4, Y_HH, 'START_ROUND_HH', 'START_ROUND_HH', 'pool: 0 [0–100]', None),

        'ROUND_HI_Trigger':   (X5_TRIG, Y_HI + 0.36, 'ROUND_HI_Trigger', 'ROUND_HI_Trigger', '→ ROUND_HI_Source', None),
        'CONS_HI':            (X5_CONS, Y_HI - 0.36, 'CONS_HI', 'Consumer', 'drain: 1', None),

        'ROUND_IH_Trigger':   (X5_TRIG, Y_IH + 0.36, 'ROUND_IH_Trigger', 'ROUND_IH_Trigger', '→ ROUND_IH_Source', None),
        'CONS_IH':            (X5_CONS, Y_IH - 0.36, 'CONS_IH', 'Consumer', 'drain: 1', None),

        'ROUND_II_Trigger':   (X5_TRIG, Y_II + 0.36, 'ROUND_II_Trigger', 'ROUND_II_Trigger', '→ ROUND_II_Source', None),
        'CONS_II':            (X5_CONS, Y_II - 0.36, 'CONS_II', 'Consumer', 'drain: 1', None),

        'ROUND_HH_Trigger':   (X5_TRIG, Y_HH + 0.36, 'ROUND_HH_Trigger', 'ROUND_HH_Trigger', '→ ROUND_HH_Source', None),
        'CONS_HH':            (X5_CONS, Y_HH - 0.36, 'CONS_HH', 'Consumer', 'drain: 1', None),
    }

    # Heatmap edge weights and colors based on traffic in fig3.png:
    # High-traffic backbone:
    # 1. TRIALS_POOL -> CONS_TRIALS
    draw_heatmap_edge(ax, (X0 + NODE_W, Y_TRIAL + NODE_H/2), (X1, Y_CONS_TR + NODE_H/2), '#15803d', 3.2, '-', '1')
    # END_ROUND_Source -> TRIALS_POOL
    draw_heatmap_edge(ax, (X0 + NODE_W/2, Y_SRC + NODE_H), (X0 + NODE_W/2, Y_TRIAL), '#16a34a', 2.8, (0, (5, 3)), '', curve_h=False)
    # END_ROUND_Source -> CHECK_TRIALS
    draw_heatmap_edge(ax, (X0 + NODE_W, Y_SRC + NODE_H/2), (X2, Y_CTR + NODE_H/2), '#15803d', 3.6, '-', '1')

    # 2. CHECK_TRIALS branches
    draw_heatmap_edge(ax, (X2 + NODE_W/2, Y_CTR + NODE_H), (X2 + NODE_W/2, Y_WIN), '#22c55e', 2.6, '-', 'fx(try == 0 && res > 0)=1', curve_h=False)
    draw_heatmap_edge(ax, (X2 + NODE_W/2, Y_CTR), (X2 + NODE_W/2, Y_LOSE + NODE_H), '#22c55e', 2.6, '-', 'fx(try == 0 && res == 0)=1', curve_h=False)
    draw_heatmap_edge(ax, (X2 + NODE_W, Y_CTR + NODE_H*0.3), (X3, Y_CHK_P + NODE_H*0.7), '#15803d', 3.6, '-', 'fx(try > 0)=1')

    # 3. Holding pools
    draw_heatmap_edge(ax, (X3 + NODE_W, Y_RES + NODE_H*0.3), (X4, Y_HOLD_A + NODE_H*0.3), '#22c55e', 2.8, '-', 'fx(Ac_a > 0)=1', badge_offset=(0, -0.22))
    draw_heatmap_edge(ax, (X4, Y_HOLD_A + NODE_H*0.7), (X3 + NODE_W, Y_RES + NODE_H*0.7), '#22c55e', 2.8, '-', 'fx(Rel_a > 0)=1', badge_offset=(0, 0.22))

    draw_heatmap_edge(ax, (X3 + NODE_W*0.3, Y_RES), (X3 + NODE_W*0.3, Y_HOLD_B + NODE_H), '#22c55e', 2.8, '-', 'fx(Ac_b > 0)=1', curve_h=False, badge_offset=(-0.95, 0))
    draw_heatmap_edge(ax, (X3 + NODE_W*0.7, Y_HOLD_B + NODE_H), (X3 + NODE_W*0.7, Y_RES), '#22c55e', 2.8, '-', 'fx(Rel_b > 0)=1', curve_h=False, badge_offset=(0.95, 0))

    # 4. Check pool to starters (varying thickness by frequency: HH > II > IH > HI)
    starters = [
        ('START_ROUND_HI', Y_HI, 'fx(a > 0 && b == 0)=1', 0.58, (0, 0.05), '#4ade80', 2.0),
        ('START_ROUND_IH', Y_IH, 'fx(a == 0 && b > 0)=1', 0.44, (0, 0.05), '#22c55e', 2.5),
        ('START_ROUND_II', Y_II, 'fx(a == 0 && b == 0)=1', 0.44, (0, -0.05), '#16a34a', 3.0),
        ('START_ROUND_HH', Y_HH, 'fx(a > 0 && b > 0)=1', 0.58, (0, -0.05), '#15803d', 3.6),
    ]

    for sname, sy, scond, bt, boff, ecol, elw in starters:
        draw_heatmap_edge(ax, (X3 + NODE_W, Y_CHK_P + NODE_H/2), (X4, sy + NODE_H/2), ecol, elw, '-', scond, badge_t=bt, badge_offset=boff)

    # 5. Starters to triggers & consumers
    for sname, sy, scond, bt, boff, ecol, elw in starters:
        prefix = sname.replace('START_', '')
        trig_name = f"{prefix}_Trigger"
        cons_name = f"CONS_{prefix.replace('ROUND_', '')}"

        draw_heatmap_edge(ax, (X4 + NODE_W, sy + NODE_H*0.7), (X5_TRIG, nodes[trig_name][1] + NODE_H/2), ecol, max(elw * 0.8, 1.8), (0, (5, 3)))
        draw_heatmap_edge(ax, (X4 + NODE_W, sy + NODE_H*0.3), (X5_CONS, nodes[cons_name][1] + NODE_H/2), ecol, max(elw * 0.8, 1.8), '-', '1')

    # Draw nodes
    for nid, (x, y, name_key, title, sub, sim_prob) in nodes.items():
        draw_heatmap_node(ax, x, y, name_key, title, sub, sim_prob=sim_prob)

    ax.set_xlim(0.1, 18.6)
    ax.set_ylim(-0.3, 8.8)
    ax.set_aspect('equal')
    ax.axis('off')

    plt.tight_layout()
    os.makedirs('figures_publication', exist_ok=True)
    out_base = 'figures_publication/fig3'
    plt.savefig(f"{out_base}.pdf", bbox_inches='tight')
    plt.savefig(f"{out_base}.png", dpi=300, bbox_inches='tight')
    plt.savefig(f"{out_base}_600dpi.png", dpi=600, bbox_inches='tight')
    plt.savefig(f"{out_base}.svg", bbox_inches='tight')
    plt.close()
    print("Generated accurate fig3 heatmap successfully.")

build_fig3_heatmap()
