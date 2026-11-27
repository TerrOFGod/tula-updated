import os
import matplotlib
import matplotlib.pyplot as plt
from matplotlib.path import Path
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
import matplotlib.font_manager as fm

# Linux Libertine paths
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
        'fill': '#EEFBF3',
        'stroke': '#16A34A',
        'text': '#14532D',
        'sub': '#15803D'
    },
    'gate': {
        'fill': '#FEF9EE',
        'stroke': '#D97706',
        'text': '#78350F',
        'sub': '#B45309'
    },
    'pool': {
        'fill': '#EFF6FF',
        'stroke': '#2563EB',
        'text': '#1E40AF',
        'sub': '#1D4ED8'
    },
    'trigger': {
        'fill': '#F0FDFA',
        'stroke': '#0891B2',
        'text': '#0E7490',
        'sub': '#0F766E'
    }
}

NODE_W = 2.15
NODE_H = 0.68
ROUNDING = 0.12

def draw_cubic_edge(ax, sp, tp, etype, label, badge_border, badge_text_col, badge_t=0.5, badge_offset=(0, 0)):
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
        mutation_scale=16,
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
            boxstyle="round,pad=0.34,rounding_size=0.18",
            fc="#FFFFFF",
            ec=badge_border,
            lw=1.3,
            zorder=5
        )
        ax.text(
            mx, my, label,
            fontproperties=prop_b,
            fontsize=12.0,
            color=badge_text_col,
            ha='center', va='center',
            bbox=bbox_props,
            zorder=6
        )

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
        fontsize=13.0,
        color=c['text'],
        ha='center', va='center',
        zorder=5
    )

    ax.text(
        x + NODE_W / 2, y + NODE_H * 0.27, sub,
        fontproperties=prop_i,
        fontsize=10.5,
        color=c['sub'],
        ha='center', va='center',
        zorder=5
    )

def export_all_formats(plt_obj, out_path_base):
    os.makedirs(os.path.dirname(out_path_base), exist_ok=True)
    plt_obj.savefig(f"{out_path_base}.pdf", bbox_inches='tight')
    plt_obj.savefig(f"{out_path_base}_300dpi.png", dpi=300, bbox_inches='tight')
    plt_obj.savefig(f"{out_path_base}_600dpi.png", dpi=600, bbox_inches='tight')
    plt_obj.savefig(f"{out_path_base}.svg", bbox_inches='tight')
    print(f"Exported: {out_path_base} (PDF, SVG, 300dpi, 600dpi)")

# 1. UNIFIED FIGURE
def generate_unified(show_frames=True, filename='fig2_unified_framed'):
    fig, ax = plt.subplots(figsize=(13.6, 6.6), dpi=300)
    ax.set_facecolor('#ffffff')
    fig.patch.set_facecolor('#ffffff')

    X0 = 0.5
    X1 = 4.25
    X2 = 8.0
    X3 = 11.75

    # Coordinates
    Y_HH = 4.70
    Y_HI = 3.30
    Y_G1 = (Y_HH + Y_HI) / 2 # 4.00
    Y_KEEP = 4.70
    Y_REL = 3.30

    Y_IH = 1.65
    Y_II = 0.25
    Y_G2 = (Y_IH + Y_II) / 2 # 0.95
    Y_IDLE = 1.65
    Y_CHECK = 0.25
    Y_ACQ = 0.95
    Y_BLOCKED = -0.35

    nodes = {
        'ROUND_HH_Source':   (X0, Y_HH, 'source', 'ROUND_HH_Source', 'deterministic source'),
        'ROUND_HI_Source':   (X0, Y_HI, 'source', 'ROUND_HI_Source', 'deterministic source'),
        'DECIDE_REL_A':      (X1, Y_G1, 'gate',   'DECIDE_REL_A',    'deterministic gate'),
        'KEEP_A_Trigger':    (X2, Y_KEEP, 'trigger', 'KEEP_A_Trigger', '→ KEEP_A_Source'),
        'RELEASE_A_Trigger': (X2, Y_REL,  'trigger', 'RELEASE_A_Trigger', '→ RELEASE_A_Source'),

        'ROUND_IH_Source':   (X0, Y_IH, 'source', 'ROUND_IH_Source', 'deterministic source'),
        'ROUND_II_Source':   (X0, Y_II, 'source', 'ROUND_II_Source', 'deterministic source'),
        'DECIDE_REQ_A':      (X1, Y_G2, 'gate',   'DECIDE_REQ_A',    'deterministic gate'),
        'IDLE_A_Trigger':    (X2, Y_IDLE, 'trigger', 'IDLE_A_Trigger', '→ IDLE_A_Source'),
        'CHECK_A':           (X2, Y_CHECK, 'pool', 'CHECK_A',        'pool: 0 [0–100]'),
        'ACQUIRE_A_Trigger': (X3, Y_ACQ, 'trigger', 'ACQUIRE_A_Trigger', '→ ACQUIRE_A_Source'),
        'BLOCKED_A_Trigger': (X3, Y_BLOCKED, 'trigger', 'BLOCKED_A_Trigger', '→ BLOCKED_A_Source'),
    }

    if show_frames:
        box_a = FancyBboxPatch(
            (0.18, 3.0), 10.3, 2.7,
            boxstyle="round,pad=0,rounding_size=0.2",
            fc="#F8FAFC", ec="#CBD5E1", lw=1.2, ls="--", zorder=1
        )
        ax.add_patch(box_a)
        ax.text(0.4, 5.52, '(a) Освобождение ресурса (Release decision)', fontproperties=prop_i, fontsize=12.0, color='#475569', zorder=2)

        box_b = FancyBboxPatch(
            (0.18, -0.65), 14.1, 3.35,
            boxstyle="round,pad=0,rounding_size=0.2",
            fc="#F8FAFC", ec="#CBD5E1", lw=1.2, ls="--", zorder=1
        )
        ax.add_patch(box_b)
        ax.text(0.4, 2.50, '(b) Запрос ресурса (Request decision)', fontproperties=prop_i, fontsize=12.0, color='#475569', zorder=2)

    edges = [
        # Top branch
        ('ROUND_HH_Source', (NODE_W, NODE_H/2), 'DECIDE_REL_A', (0, NODE_H*0.7), 'resource', '1', '#CBD5E1', '#334155', 0.5, (0, 0)),
        ('ROUND_HI_Source', (NODE_W, NODE_H/2), 'DECIDE_REL_A', (0, NODE_H*0.3), 'resource', '1', '#CBD5E1', '#334155', 0.5, (0, 0)),
        ('DECIDE_REL_A', (NODE_W, NODE_H*0.65), 'KEEP_A_Trigger', (0, NODE_H/2), 'prob', r'$p = \mathrm{neg\_rel}$', '#FECDD3', '#BE123C', 0.50, (0, 0.06)),
        ('DECIDE_REL_A', (NODE_W, NODE_H*0.35), 'RELEASE_A_Trigger', (0, NODE_H/2), 'prob', r'$p = p_{\mathrm{rel}}$', '#FECDD3', '#BE123C', 0.50, (0, -0.06)),

        # Bottom branch
        ('ROUND_IH_Source', (NODE_W, NODE_H/2), 'DECIDE_REQ_A', (0, NODE_H*0.7), 'resource', '1', '#CBD5E1', '#334155', 0.5, (0, 0)),
        ('ROUND_II_Source', (NODE_W, NODE_H/2), 'DECIDE_REQ_A', (0, NODE_H*0.3), 'resource', '1', '#CBD5E1', '#334155', 0.5, (0, 0)),
        ('DECIDE_REQ_A', (NODE_W, NODE_H*0.65), 'IDLE_A_Trigger', (0, NODE_H/2), 'prob', r'$p = \mathrm{neg\_req}$', '#FECDD3', '#BE123C', 0.50, (0, 0.06)),
        ('DECIDE_REQ_A', (NODE_W, NODE_H*0.35), 'CHECK_A', (0, NODE_H/2), 'prob_res', r'$p[1] = p_{\mathrm{req}}$', '#FECDD3', '#BE123C', 0.50, (0, -0.06)),
        ('CHECK_A', (NODE_W, NODE_H*0.65), 'ACQUIRE_A_Trigger', (0, NODE_H/2), 'cond', r'$\mathrm{fx}(res > 0)$', '#BAE6FD', '#0369A1', 0.50, (0, 0.08)),
        ('CHECK_A', (NODE_W, NODE_H*0.35), 'BLOCKED_A_Trigger', (0, NODE_H/2), 'cond', r'$\mathrm{fx}(res == 0)$', '#BAE6FD', '#0369A1', 0.50, (0, -0.08)),
    ]

    for s_name, s_off, t_name, t_off, etype, lbl, b_border, b_color, b_t, b_offset in edges:
        sx = nodes[s_name][0] + s_off[0]
        sy = nodes[s_name][1] + s_off[1]
        tx = nodes[t_name][0] + t_off[0]
        ty = nodes[t_name][1] + t_off[1]
        draw_cubic_edge(ax, (sx, sy), (tx, ty), etype, lbl, b_border, b_color, b_t, b_offset)

    for nid, (x, y, ntype, title, sub) in nodes.items():
        draw_node(ax, x, y, ntype, title, sub)

    ax.set_xlim(-0.05, 14.5)
    ax.set_ylim(-0.85, 5.9)
    ax.set_aspect('equal')
    ax.axis('off')

    plt.tight_layout()
    export_all_formats(plt, f'figures_publication/{filename}')
    plt.close()

# 2. SUBFIGURE 2A (RELEASE DECISION ONLY)
def generate_fig2a():
    fig, ax = plt.subplots(figsize=(9.2, 3.4), dpi=300)
    ax.set_facecolor('#ffffff')
    fig.patch.set_facecolor('#ffffff')

    X0, X1, X2 = 0.5, 4.0, 7.5
    Y_HH, Y_HI = 1.75, 0.35
    Y_G1 = (Y_HH + Y_HI) / 2

    nodes_a = {
        'ROUND_HH_Source':   (X0, Y_HH, 'source', 'ROUND_HH_Source', 'deterministic source'),
        'ROUND_HI_Source':   (X0, Y_HI, 'source', 'ROUND_HI_Source', 'deterministic source'),
        'DECIDE_REL_A':      (X1, Y_G1, 'gate',   'DECIDE_REL_A',    'deterministic gate'),
        'KEEP_A_Trigger':    (X2, Y_HH, 'trigger', 'KEEP_A_Trigger', '→ KEEP_A_Source'),
        'RELEASE_A_Trigger': (X2, Y_HI, 'trigger', 'RELEASE_A_Trigger', '→ RELEASE_A_Source'),
    }

    edges_a = [
        ('ROUND_HH_Source', (NODE_W, NODE_H/2), 'DECIDE_REL_A', (0, NODE_H*0.7), 'resource', '1', '#CBD5E1', '#334155', 0.5, (0, 0)),
        ('ROUND_HI_Source', (NODE_W, NODE_H/2), 'DECIDE_REL_A', (0, NODE_H*0.3), 'resource', '1', '#CBD5E1', '#334155', 0.5, (0, 0)),
        ('DECIDE_REL_A', (NODE_W, NODE_H*0.65), 'KEEP_A_Trigger', (0, NODE_H/2), 'prob', r'$p = \mathrm{neg\_rel}$', '#FECDD3', '#BE123C', 0.50, (0, 0.06)),
        ('DECIDE_REL_A', (NODE_W, NODE_H*0.35), 'RELEASE_A_Trigger', (0, NODE_H/2), 'prob', r'$p = p_{\mathrm{rel}}$', '#FECDD3', '#BE123C', 0.50, (0, -0.06)),
    ]

    for s_name, s_off, t_name, t_off, etype, lbl, b_border, b_color, b_t, b_offset in edges_a:
        sx = nodes_a[s_name][0] + s_off[0]
        sy = nodes_a[s_name][1] + s_off[1]
        tx = nodes_a[t_name][0] + t_off[0]
        ty = nodes_a[t_name][1] + t_off[1]
        draw_cubic_edge(ax, (sx, sy), (tx, ty), etype, lbl, b_border, b_color, b_t, b_offset)

    for nid, (x, y, ntype, title, sub) in nodes_a.items():
        draw_node(ax, x, y, ntype, title, sub)

    ax.set_xlim(0.1, 10.15)
    ax.set_ylim(-0.05, 2.75)
    ax.set_aspect('equal')
    ax.axis('off')

    plt.tight_layout()
    export_all_formats(plt, 'figures_publication/fig2a_release')
    plt.close()

# 3. SUBFIGURE 2B (REQUEST DECISION ONLY)
def generate_fig2b():
    fig, ax = plt.subplots(figsize=(12.8, 3.8), dpi=300)
    ax.set_facecolor('#ffffff')
    fig.patch.set_facecolor('#ffffff')

    X0, X1, X2, X3 = 0.5, 4.0, 7.5, 11.0
    Y_IH, Y_II = 2.05, 0.65
    Y_G2 = (Y_IH + Y_II) / 2
    Y_CHECK = Y_II
    Y_IDLE = Y_IH
    Y_ACQ = 1.35
    Y_BLOCKED = 0.05

    nodes_b = {
        'ROUND_IH_Source':   (X0, Y_IH, 'source', 'ROUND_IH_Source', 'deterministic source'),
        'ROUND_II_Source':   (X0, Y_II, 'source', 'ROUND_II_Source', 'deterministic source'),
        'DECIDE_REQ_A':      (X1, Y_G2, 'gate',   'DECIDE_REQ_A',    'deterministic gate'),
        'IDLE_A_Trigger':    (X2, Y_IDLE, 'trigger', 'IDLE_A_Trigger', '→ IDLE_A_Source'),
        'CHECK_A':           (X2, Y_CHECK, 'pool', 'CHECK_A',        'pool: 0 [0–100]'),
        'ACQUIRE_A_Trigger': (X3, Y_ACQ, 'trigger', 'ACQUIRE_A_Trigger', '→ ACQUIRE_A_Source'),
        'BLOCKED_A_Trigger': (X3, Y_BLOCKED, 'trigger', 'BLOCKED_A_Trigger', '→ BLOCKED_A_Source'),
    }

    edges_b = [
        ('ROUND_IH_Source', (NODE_W, NODE_H/2), 'DECIDE_REQ_A', (0, NODE_H*0.7), 'resource', '1', '#CBD5E1', '#334155', 0.5, (0, 0)),
        ('ROUND_II_Source', (NODE_W, NODE_H/2), 'DECIDE_REQ_A', (0, NODE_H*0.3), 'resource', '1', '#CBD5E1', '#334155', 0.5, (0, 0)),
        ('DECIDE_REQ_A', (NODE_W, NODE_H*0.65), 'IDLE_A_Trigger', (0, NODE_H/2), 'prob', r'$p = \mathrm{neg\_req}$', '#FECDD3', '#BE123C', 0.50, (0, 0.06)),
        ('DECIDE_REQ_A', (NODE_W, NODE_H*0.35), 'CHECK_A', (0, NODE_H/2), 'prob_res', r'$p[1] = p_{\mathrm{req}}$', '#FECDD3', '#BE123C', 0.50, (0, -0.06)),
        ('CHECK_A', (NODE_W, NODE_H*0.65), 'ACQUIRE_A_Trigger', (0, NODE_H/2), 'cond', r'$\mathrm{fx}(res > 0)$', '#BAE6FD', '#0369A1', 0.50, (0, 0.08)),
        ('CHECK_A', (NODE_W, NODE_H*0.35), 'BLOCKED_A_Trigger', (0, NODE_H/2), 'cond', r'$\mathrm{fx}(res == 0)$', '#BAE6FD', '#0369A1', 0.50, (0, -0.08)),
    ]

    for s_name, s_off, t_name, t_off, etype, lbl, b_border, b_color, b_t, b_offset in edges_b:
        sx = nodes_b[s_name][0] + s_off[0]
        sy = nodes_b[s_name][1] + s_off[1]
        tx = nodes_b[t_name][0] + t_off[0]
        ty = nodes_b[t_name][1] + t_off[1]
        draw_cubic_edge(ax, (sx, sy), (tx, ty), etype, lbl, b_border, b_color, b_t, b_offset)

    for nid, (x, y, ntype, title, sub) in nodes_b.items():
        draw_node(ax, x, y, ntype, title, sub)

    ax.set_xlim(0.1, 13.65)
    ax.set_ylim(-0.35, 3.1)
    ax.set_aspect('equal')
    ax.axis('off')

    plt.tight_layout()
    export_all_formats(plt, 'figures_publication/fig2b_request')
    plt.close()

generate_unified(show_frames=True, filename='fig2_unified_framed')
generate_unified(show_frames=False, filename='fig2_unified_clean')
generate_fig2a()
generate_fig2b()
print("All final publication figures successfully generated!")
