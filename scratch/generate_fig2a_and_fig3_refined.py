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
    },
    'end_win': {
        'fill': '#EEFBF3', 'stroke': '#16A34A', 'text': '#14532D', 'sub': '#15803D'
    },
    'end_lose': {
        'fill': '#FEF2F2', 'stroke': '#EF4444', 'text': '#991B1B', 'sub': '#B91C1C'
    },
}

SIM_COLORS = {
    'fill': '#DCFCE7', 'stroke': '#16A34A', 'text': '#14532D', 'sub': '#15803D'
}

NODE_W = 2.05
NODE_H = 0.65
ROUNDING = 0.12

def draw_node(ax, x, y, ntype, title, sub, is_sim=False, sim_prob=None, w=NODE_W, h=NODE_H):
    if is_sim:
        fill = SIM_COLORS['fill']
        stroke = SIM_COLORS['stroke']
        text_col = SIM_COLORS['text']
        sub_col = SIM_COLORS['sub']
    else:
        c = COLORS[ntype]
        fill = c['fill']
        stroke = c['stroke']
        text_col = c['text']
        sub_col = c['sub']

    box = FancyBboxPatch(
        (x, y), w, h,
        boxstyle=f"round,pad=0,rounding_size={ROUNDING}",
        fc=fill,
        ec=stroke,
        lw=2.2,
        zorder=4
    )
    ax.add_patch(box)

    if sim_prob:
        ax.text(
            x + w / 2, y + h * 0.72, title,
            fontproperties=prop_b,
            fontsize=11.5,
            color=text_col,
            ha='center', va='center',
            zorder=5
        )
        pw, ph = min(w * 0.82, 1.65), 0.24
        px = x + (w - pw) / 2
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
            x + w / 2, y + h * 0.63, title,
            fontproperties=prop_b,
            fontsize=12.0,
            color=text_col,
            ha='center', va='center',
            zorder=5
        )
        ax.text(
            x + w / 2, y + h * 0.27, sub,
            fontproperties=prop_i,
            fontsize=9.8,
            color=sub_col,
            ha='center', va='center',
            zorder=5
        )

def draw_edge(ax, sp, tp, etype, label='', badge_border='#CBD5E1', badge_text_col='#334155', is_sim=False, badge_t=0.5, badge_offset=(0,0), curve_h=True):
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

    if is_sim:
        color = '#16A34A'
        ls = '-' if etype != 'trigger' else (0, (5, 3))
        lw = 3.2
        marker_scale = 18
    else:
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
            ls = (0, (5, 3)) if etype == 'cond' else '-'
            lw = 2.4
        marker_scale = 15

    arrow = FancyArrowPatch(
        path=bezier_path,
        arrowstyle="-|>",
        mutation_scale=marker_scale,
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

# ==============================================================================
# 1. FIG 2A & FIG 3 (COORDINATOR & SIMULATION TRACE) - REFINED
# ==============================================================================
def build_coordinator_figure_refined(is_sim=False, out_base='figures_publication/fig2a_coordinator_clean'):
    fig, ax = plt.subplots(figsize=(17.2, 9.6), dpi=300)
    ax.set_facecolor('#ffffff')
    fig.patch.set_facecolor('#ffffff')

    # Column 0: Trials & End round source
    X0 = 0.5
    Y_TRIAL = 7.8
    Y_SRC = 4.9

    # Column 1: Consumer for trials
    X1 = 3.6
    Y_CONS_TR = 7.8

    # Column 2: Check Trials, Win & Lose
    X2 = 6.4
    Y_WIN = 7.8
    Y_CTR = 4.9
    Y_LOSE = 2.0

    # Column 3: Resource Pool, B Holding Pool, Check Pool
    X3 = 9.8
    Y_RES = 7.8
    Y_HOLD_B = 4.9
    Y_CHK_P = 2.0

    # Column 4: A Holding Pool & 4 Round Starters
    X4 = 13.0
    Y_HOLD_A = 7.8
    Y_HI = 4.5
    Y_IH = 3.1
    Y_II = 1.7
    Y_HH = 0.3

    # Column 5: Outputs (Triggers & Consumers side-by-side or cleanly spaced)
    X5_TRIG = 16.2
    X5_CONS = 16.2

    nodes = {
        # Trials
        'TRIALS_POOL':        (X0, Y_TRIAL, 'pool', 'TRIALS_POOL', 'pool: 3 [0–100]', None),
        'CONS_TRIALS':        (X1, Y_CONS_TR, 'consumer', 'Consumer', 'drain: 1', None),
        'END_ROUND_Source':   (X0, Y_SRC, 'source', 'END_ROUND_Source', 'deterministic', None),

        # Check Trials & Outcomes
        'session_complete':   (X2, Y_WIN, 'end_win', 'session_complete', 'win', r'$\hat{p} = 0.506 \pm 0.022$' if is_sim else None),
        'CHECK_TRIALS':       (X2, Y_CTR, 'pool', 'CHECK_TRIALS', 'pool: 0 [0–100]', None),
        'resource_exhausted': (X2, Y_LOSE, 'end_lose', 'resource_exhausted', 'lose', r'$\hat{p} = 0.493 \pm 0.022$' if is_sim else None),

        # Pools
        'RESOURCE_POOL':      (X3, Y_RES, 'pool', 'RESOURCE_POOL', 'pool: 2 [0–100]', None),
        'A_HOLDING_POOL':     (X4, Y_HOLD_A, 'pool', 'A_HOLDING_POOL', 'pool: 0 [0–100]', None),
        'B_HOLDING_POOL':     (X3, Y_HOLD_B, 'pool', 'B_HOLDING_POOL', 'pool: 0 [0–100]', None),

        # Check Pool
        'CHECK_POOL':         (X3, Y_CHK_P, 'pool', 'CHECK_POOL', 'pool: 1 [0–100]', None),

        # Starters
        'START_ROUND_HI':     (X4, Y_HI, 'pool', 'START_ROUND_HI', 'pool: 0 [0–100]', None),
        'START_ROUND_IH':     (X4, Y_IH, 'pool', 'START_ROUND_IH', 'pool: 0 [0–100]', None),
        'START_ROUND_II':     (X4, Y_II, 'pool', 'START_ROUND_II', 'pool: 0 [0–100]', None),
        'START_ROUND_HH':     (X4, Y_HH, 'pool', 'START_ROUND_HH', 'pool: 0 [0–100]', None),

        # Outputs (Trigger & Consumer stacked with comfortable gap)
        'ROUND_HI_Trigger':   (X5_TRIG, Y_HI + 0.36, 'trigger', 'ROUND_HI_Trigger', '→ ROUND_HI_Source', None),
        'CONS_HI':            (X5_CONS, Y_HI - 0.36, 'consumer', 'Consumer', 'drain: 1', None),

        'ROUND_IH_Trigger':   (X5_TRIG, Y_IH + 0.36, 'trigger', 'ROUND_IH_Trigger', '→ ROUND_IH_Source', None),
        'CONS_IH':            (X5_CONS, Y_IH - 0.36, 'consumer', 'Consumer', 'drain: 1', None),

        'ROUND_II_Trigger':   (X5_TRIG, Y_II + 0.36, 'trigger', 'ROUND_II_Trigger', '→ ROUND_II_Source', None),
        'CONS_II':            (X5_CONS, Y_II - 0.36, 'consumer', 'Consumer', 'drain: 1', None),

        'ROUND_HH_Trigger':   (X5_TRIG, Y_HH + 0.36, 'trigger', 'ROUND_HH_Trigger', '→ ROUND_HH_Source', None),
        'CONS_HH':            (X5_CONS, Y_HH - 0.36, 'consumer', 'Consumer', 'drain: 1', None),
    }

    # 1. TRIALS_POOL -> CONS_TRIALS
    draw_edge(ax, (X0 + NODE_W, Y_TRIAL + NODE_H/2), (X1, Y_CONS_TR + NODE_H/2), 'resource', '1', '#CBD5E1', '#334155', is_sim=is_sim)
    # END_ROUND_Source -> TRIALS_POOL (vertical trigger)
    draw_edge(ax, (X0 + NODE_W/2, Y_SRC + NODE_H), (X0 + NODE_W/2, Y_TRIAL), 'trigger', '', is_sim=is_sim, curve_h=False)
    # END_ROUND_Source -> CHECK_TRIALS
    draw_edge(ax, (X0 + NODE_W, Y_SRC + NODE_H/2), (X2, Y_CTR + NODE_H/2), 'resource', '1', '#CBD5E1', '#334155', is_sim=is_sim)

    # 2. CHECK_TRIALS branches
    draw_edge(ax, (X2 + NODE_W/2, Y_CTR + NODE_H), (X2 + NODE_W/2, Y_WIN), 'cond', 'fx(try == 0 && res > 0)=1', '#BAE6FD', '#0369A1', is_sim=is_sim, curve_h=False)
    draw_edge(ax, (X2 + NODE_W/2, Y_CTR), (X2 + NODE_W/2, Y_LOSE + NODE_H), 'cond', 'fx(try == 0 && res == 0)=1', '#BAE6FD', '#0369A1', is_sim=is_sim, curve_h=False)
    draw_edge(ax, (X2 + NODE_W, Y_CTR + NODE_H*0.3), (X3, Y_CHK_P + NODE_H*0.7), 'cond', 'fx(try > 0)=1', '#BAE6FD', '#0369A1', is_sim=is_sim)

    # 3. RESOURCE_POOL <-> A_HOLDING_POOL
    draw_edge(ax, (X3 + NODE_W, Y_RES + NODE_H*0.3), (X4, Y_HOLD_A + NODE_H*0.3), 'cond', 'fx(Ac_a > 0)=1', '#BAE6FD', '#0369A1', is_sim=is_sim, badge_offset=(0, -0.22))
    draw_edge(ax, (X4, Y_HOLD_A + NODE_H*0.7), (X3 + NODE_W, Y_RES + NODE_H*0.7), 'cond', 'fx(Rel_a > 0)=1', '#BAE6FD', '#0369A1', is_sim=is_sim, badge_offset=(0, 0.22))

    # 4. RESOURCE_POOL <-> B_HOLDING_POOL
    draw_edge(ax, (X3 + NODE_W*0.3, Y_RES), (X3 + NODE_W*0.3, Y_HOLD_B + NODE_H), 'cond', 'fx(Ac_b > 0)=1', '#BAE6FD', '#0369A1', is_sim=is_sim, curve_h=False, badge_offset=(-0.95, 0))
    draw_edge(ax, (X3 + NODE_W*0.7, Y_HOLD_B + NODE_H), (X3 + NODE_W*0.7, Y_RES), 'cond', 'fx(Rel_b > 0)=1', '#BAE6FD', '#0369A1', is_sim=is_sim, curve_h=False, badge_offset=(0.95, 0))

    # 5. CHECK_POOL branches to the 4 round starters with staggered badge_t to avoid overlapping
    starters = [
        ('START_ROUND_HI', Y_HI, 'fx(a > 0 && b == 0)=1', 0.58, (0, 0.05)),
        ('START_ROUND_IH', Y_IH, 'fx(a == 0 && b > 0)=1', 0.44, (0, 0.05)),
        ('START_ROUND_II', Y_II, 'fx(a == 0 && b == 0)=1', 0.44, (0, -0.05)),
        ('START_ROUND_HH', Y_HH, 'fx(a > 0 && b > 0)=1', 0.58, (0, -0.05)),
    ]

    for sname, sy, scond, bt, boff in starters:
        draw_edge(ax, (X3 + NODE_W, Y_CHK_P + NODE_H/2), (X4, sy + NODE_H/2), 'cond', scond, '#BAE6FD', '#0369A1', is_sim=is_sim, badge_t=bt, badge_offset=boff)

    # 6. Outputs to Trigger and Consumer
    for sname, sy, scond, bt, boff in starters:
        prefix = sname.replace('START_', '')
        trig_name = f"{prefix}_Trigger"
        cons_name = f"CONS_{prefix.replace('ROUND_', '')}"

        draw_edge(ax, (X4 + NODE_W, sy + NODE_H*0.7), (X5_TRIG, nodes[trig_name][1] + NODE_H/2), 'trigger', '', is_sim=is_sim)
        draw_edge(ax, (X4 + NODE_W, sy + NODE_H*0.3), (X5_CONS, nodes[cons_name][1] + NODE_H/2), 'resource', '1', '#CBD5E1', '#334155', is_sim=is_sim)

    # Draw nodes
    for nid, (x, y, ntype, title, sub, sim_prob) in nodes.items():
        draw_node(ax, x, y, ntype, title, sub, is_sim=is_sim, sim_prob=sim_prob)

    ax.set_xlim(0.1, 18.6)
    ax.set_ylim(-0.3, 8.8)
    ax.set_aspect('equal')
    ax.axis('off')

    plt.tight_layout()
    os.makedirs('figures_publication', exist_ok=True)
    plt.savefig(f"{out_base}.pdf", bbox_inches='tight')
    plt.savefig(f"{out_base}_300dpi.png", dpi=300, bbox_inches='tight')
    plt.savefig(f"{out_base}_600dpi.png", dpi=600, bbox_inches='tight')
    plt.savefig(f"{out_base}.svg", bbox_inches='tight')
    plt.close()
    print(f"Generated refined {out_base} successfully.")

build_coordinator_figure_refined(is_sim=False, out_base='figures_publication/fig2a_coordinator_clean')
build_coordinator_figure_refined(is_sim=True, out_base='figures_publication/fig3_coordinator_simulation_clean')
