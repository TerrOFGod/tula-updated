import os
import numpy as np
import matplotlib
import matplotlib.pyplot as plt
from matplotlib.path import Path
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, PathPatch
import matplotlib.font_manager as fm

# Setup Linux Libertine fonts
font_r = 'C:/Windows/Fonts/LinLibertine_R_G.ttf'
font_b = 'C:/Windows/Fonts/LinLibertine_RB_G.ttf'
font_i = 'C:/Windows/Fonts/LinLibertine_RI_G.ttf'

fm.fontManager.addfont(font_r)
fm.fontManager.addfont(font_b)
fm.fontManager.addfont(font_i)

prop_r = fm.FontProperties(fname=font_r)
prop_b = fm.FontProperties(fname=font_b)
prop_i = fm.FontProperties(fname=font_i)

# Common styling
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

# Dimensions
NODE_W = 1.95
NODE_H = 0.64
ROUNDING = 0.12

def draw_cubic_arrow(ax, sp, tp, etype, label, badge_border, badge_text_col, rad_bias=0.0):
    sx, sy = sp
    tx, ty = tp
    dx = tx - sx

    # Control points for horizontal cubic Bezier
    c1x = sx + dx * 0.48
    c1y = sy
    c2x = tx - dx * 0.48
    c2y = ty

    verts = [(sx, sy), (c1x, c1y), (c2x, c2y), (tx, ty)]
    codes = [Path.MOVETO, Path.CURVE4, Path.CURVE4, Path.CURVE4]
    bezier_path = Path(verts, codes)

    if etype == 'resource':
        color = '#64748B'
        ls = '-'
        lw = 2.0
    elif etype == 'prob':
        color = '#DC2626'
        ls = (0, (5, 3.5))
        lw = 2.2
    elif etype == 'prob_res':
        color = '#DC2626'
        ls = '-'
        lw = 2.2
    elif etype == 'cond':
        color = '#0284C7'
        ls = (0, (5, 3.5))
        lw = 2.2

    # Draw arrow patch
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

    # Calculate midpoint (t = 0.5)
    t = 0.5
    mx = (1-t)**3 * sx + 3*(1-t)**2 * t * c1x + 3*(1-t) * t**2 * c2x + t**3 * tx
    my = (1-t)**3 * sy + 3*(1-t)**2 * t * c1y + 3*(1-t) * t**2 * c2y + t**3 * ty

    # If label exists, draw badge
    if label:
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

def draw_node_box(ax, x, y, ntype, title, sub):
    c = COLORS[ntype]
    box = FancyBboxPatch(
        (x, y), NODE_W, NODE_H,
        boxstyle=f"round,pad=0,rounding_size={ROUNDING}",
        fc=c['fill'],
        ec=c['stroke'],
        lw=2.0,
        zorder=4
    )
    ax.add_patch(box)

    # Title
    ax.text(
        x + NODE_W / 2, y + NODE_H * 0.63, title,
        fontproperties=prop_b,
        fontsize=12.5,
        color=c['text'],
        ha='center', va='center',
        zorder=5
    )

    # Subtitle
    ax.text(
        x + NODE_W / 2, y + NODE_H * 0.28, sub,
        fontproperties=prop_i,
        fontsize=10.0,
        color=c['sub'],
        ha='center', va='center',
        zorder=5
    )

def render_unified_figure(show_frames=True, out_prefix='fig2_unified'):
    # Unified layout with generous spacing
    fig, ax = plt.subplots(figsize=(12.8, 6.2), dpi=300)
    ax.set_facecolor('#ffffff')
    fig.patch.set_facecolor('#ffffff')

    # Positions
    # Col 0: Sources (X = 0.5)
    # Col 1: Gates (X = 3.9) -> gap 1.45
    # Col 2: Intermediate (X = 7.3) -> gap 1.45
    # Col 3: Final Triggers (X = 10.7) -> gap 1.45

    X0 = 0.5
    X1 = 3.9
    X2 = 7.3
    X3 = 10.7

    # Top branch: Release
    Y_HH = 4.45
    Y_HI = 3.25
    Y_G1 = (Y_HH + Y_HI) / 2 # 3.85
    Y_KEEP = 4.45
    Y_REL = 3.25

    # Bottom branch: Request
    Y_IH = 1.65
    Y_II = 0.45
    Y_G2 = (Y_IH + Y_II) / 2 # 1.05
    Y_IDLE = 1.65
    Y_CHECK = 0.45
    Y_ACQ = 1.05
    Y_BLOCKED = -0.15

    nodes_pos = {
        # Top
        'ROUND_HH_Source':   (X0, Y_HH, 'source', 'ROUND_HH_Source', 'deterministic source'),
        'ROUND_HI_Source':   (X0, Y_HI, 'source', 'ROUND_HI_Source', 'deterministic source'),
        'DECIDE_REL_A':      (X1, Y_G1, 'gate',   'DECIDE_REL_A',    'deterministic gate'),
        'KEEP_A_Trigger':    (X2, Y_KEEP, 'trigger', 'KEEP_A_Trigger', '→ KEEP_A_Source'),
        'RELEASE_A_Trigger': (X2, Y_REL,  'trigger', 'RELEASE_A_Trigger', '→ RELEASE_A_Source'),

        # Bottom
        'ROUND_IH_Source':   (X0, Y_IH, 'source', 'ROUND_IH_Source', 'deterministic source'),
        'ROUND_II_Source':   (X0, Y_II, 'source', 'ROUND_II_Source', 'deterministic source'),
        'DECIDE_REQ_A':      (X1, Y_G2, 'gate',   'DECIDE_REQ_A',    'deterministic gate'),
        'IDLE_A_Trigger':    (X2, Y_IDLE, 'trigger', 'IDLE_A_Trigger', '→ IDLE_A_Source'),
        'CHECK_A':           (X2, Y_CHECK, 'pool', 'CHECK_A',        'pool: 0 [0–100]'),
        'ACQUIRE_A_Trigger': (X3, Y_ACQ, 'trigger', 'ACQUIRE_A_Trigger', '→ ACQUIRE_A_Source'),
        'BLOCKED_A_Trigger': (X3, Y_BLOCKED, 'trigger', 'BLOCKED_A_Trigger', '→ BLOCKED_A_Source'),
    }

    if show_frames:
        # Branch A container
        box_a = FancyBboxPatch(
            (0.2, 3.0), 9.35, 2.45,
            boxstyle="round,pad=0,rounding_size=0.18",
            fc="#F8FAFC", ec="#CBD5E1", lw=1.2, ls="--", zorder=1
        )
        ax.add_patch(box_a)
        ax.text(0.4, 5.25, '(a) Решение об освобождении ресурса (Release decision)', fontproperties=prop_i, fontsize=11.5, color='#475569', zorder=2)

        # Branch B container
        box_b = FancyBboxPatch(
            (0.2, -0.42), 12.75, 3.05,
            boxstyle="round,pad=0,rounding_size=0.18",
            fc="#F8FAFC", ec="#CBD5E1", lw=1.2, ls="--", zorder=1
        )
        ax.add_patch(box_b)
        ax.text(0.4, 2.45, '(b) Решение о запросе ресурса (Request decision)', fontproperties=prop_i, fontsize=11.5, color='#475569', zorder=2)

    # Edges definition
    edges = [
        # Top
        ('ROUND_HH_Source', 'DECIDE_REL_A', 'resource', '1', '#CBD5E1', '#334155'),
        ('ROUND_HI_Source', 'DECIDE_REL_A', 'resource', '1', '#CBD5E1', '#334155'),
        ('DECIDE_REL_A', 'KEEP_A_Trigger', 'prob', r'$p = \mathrm{neg\_rel}$', '#FECDD3', '#BE123C'),
        ('DECIDE_REL_A', 'RELEASE_A_Trigger', 'prob', r'$p = p_{\mathrm{rel}}$', '#FECDD3', '#BE123C'),

        # Bottom
        ('ROUND_IH_Source', 'DECIDE_REQ_A', 'resource', '1', '#CBD5E1', '#334155'),
        ('ROUND_II_Source', 'DECIDE_REQ_A', 'resource', '1', '#CBD5E1', '#334155'),
        ('DECIDE_REQ_A', 'IDLE_A_Trigger', 'prob', r'$p = \mathrm{neg\_req}$', '#FECDD3', '#BE123C'),
        ('DECIDE_REQ_A', 'CHECK_A', 'prob_res', r'$p[1] = p_{\mathrm{req}}$', '#FECDD3', '#BE123C'),
        ('CHECK_A', 'ACQUIRE_A_Trigger', 'cond', r'$\mathrm{fx}(res > 0)$', '#BAE6FD', '#0369A1'),
        ('CHECK_A', 'BLOCKED_A_Trigger', 'cond', r'$\mathrm{fx}(res == 0)$', '#BAE6FD', '#0369A1'),
    ]

    # Draw edges
    for src_id, tgt_id, etype, lbl, b_border, b_color in edges:
        sx = nodes_pos[src_id][0] + NODE_W
        sy = nodes_pos[src_id][1] + NODE_H / 2
        tx = nodes_pos[tgt_id][0]
        ty = nodes_pos[tgt_id][1] + NODE_H / 2
        draw_cubic_arrow(ax, (sx, sy), (tx, ty), etype, lbl, b_border, b_color)

    # Draw nodes
    for nid, (x, y, ntype, title, sub) in nodes_pos.items():
        draw_node_box(ax, x, y, ntype, title, sub)

    # Bounds
    ax.set_xlim(-0.05, 13.2)
    ax.set_ylim(-0.6, 5.65)
    ax.set_aspect('equal')
    ax.axis('off')

    plt.tight_layout()
    os.makedirs('figures_publication', exist_ok=True)
    pdf_path = f'figures_publication/{out_prefix}.pdf'
    png_300 = f'figures_publication/{out_prefix}_300dpi.png'
    png_600 = f'figures_publication/{out_prefix}_600dpi.png'
    svg_path = f'figures_publication/{out_prefix}.svg'

    plt.savefig(pdf_path, bbox_inches='tight')
    plt.savefig(png_300, dpi=300, bbox_inches='tight')
    plt.savefig(png_600, dpi=600, bbox_inches='tight')
    plt.savefig(svg_path, bbox_inches='tight')
    plt.close()
    print(f"Generated {out_prefix} (PDF, SVG, 300dpi PNG, 600dpi PNG)")

# Run generation
render_unified_figure(show_frames=True, out_prefix='fig2_unified_with_frames')
render_unified_figure(show_frames=False, out_prefix='fig2_unified_clean')
