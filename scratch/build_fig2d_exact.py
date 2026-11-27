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

# Uniform node dimensions
NODE_W = 1.95
NODE_H = 0.62
ROUNDING = 0.12

def draw_node(ax, x, y, ntype, title, sub=''):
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

    if sub:
        ax.text(
            x + NODE_W / 2, y + NODE_H * 0.63, title,
            fontproperties=prop_b,
            fontsize=11.5,
            color=c['text'],
            ha='center', va='center',
            zorder=5
        )
        ax.text(
            x + NODE_W / 2, y + NODE_H * 0.27, sub,
            fontproperties=prop_i,
            fontsize=9.2,
            color=c['sub'],
            ha='center', va='center',
            zorder=5
        )
    else:
        ax.text(
            x + NODE_W / 2, y + NODE_H * 0.50, title,
            fontproperties=prop_b,
            fontsize=12.0,
            color=c['text'],
            ha='center', va='center',
            zorder=5
        )

def draw_bezier_edge(ax, sp, tp, c1, c2, etype, label='', badge_border='#CBD5E1', badge_text_col='#334155', badge_t=0.5, badge_offset=(0,0)):
    sx, sy = sp
    tx, ty = tp
    c1x, c1y = c1
    c2x, c2y = c2

    verts = [(sx, sy), (c1x, c1y), (c2x, c2y), (tx, ty)]
    codes = [Path.MOVETO, Path.CURVE4, Path.CURVE4, Path.CURVE4]
    bezier_path = Path(verts, codes)

    if etype == 'resource':
        color = '#64748B'
        ls = '-'
        lw = 2.0
    elif etype == 'trigger':
        color = '#0891B2'
        ls = (0, (5, 3))
        lw = 2.0
    elif etype == 'prob':
        color = '#DC2626'
        ls = (0, (5, 3))
        lw = 2.2
    elif etype == 'prob_res':
        color = '#DC2626'
        ls = '-'
        lw = 2.2
    elif etype == 'cond':
        color = '#0284C7'
        ls = '-'
        lw = 2.2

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
            boxstyle="round,pad=0.30,rounding_size=0.16",
            fc="#FFFFFF",
            ec=badge_border,
            lw=1.2,
            zorder=5
        )
        ax.text(
            mx, my, label,
            fontproperties=prop_b,
            fontsize=10.5,
            color=badge_text_col,
            ha='center', va='center',
            bbox=bbox_props,
            zorder=6
        )

def build_fig2d_exact():
    fig, ax = plt.subplots(figsize=(20.0, 12.0), dpi=300)
    ax.set_facecolor('#ffffff')
    fig.patch.set_facecolor('#ffffff')

    # Coordinates calibrated to replicate the exact diamond from fig2d.png
    # Center X = 10.0
    XC = 10.0

    # Vertical coordinates for the 5 tiers:
    # Tier 1 (top apex):
    #   Pool 1 (Nc-yxGWB) at top
    #   IDLE_A_Source below it
    Y_POOL1 = 10.6
    Y_SRC1  = 9.4

    # Tier 2:
    #   Pool 2 (dViWn_zT)
    #   BLOCKED_A_Source below it
    Y_POOL2 = 8.1
    Y_SRC2  = 6.9

    # Tier 3 (diamond waist):
    #   Pool 3 (R2PRln1U)
    #   KEEP_A_Source below it
    Y_POOL3 = 5.6
    Y_SRC3  = 4.4

    # Tier 4:
    #   RELEASE_A_Source at X = 7.5, Y = 2.7
    #   Pool 4 (U_Y-HB3b) at X = 10.0, Y = 3.1
    #   SIG_RELEASE_A at X = 10.0, Y = 1.9
    #   Consumer_REL at X = 12.5, Y = 1.9
    Y_POOL4 = 3.1
    X_SRC4  = 7.5
    Y_SRC4  = 2.6
    X_SIG_REL = 10.0
    Y_SIG_REL = 1.8
    X_CONS_REL = 12.5
    Y_CONS_REL = 1.8

    # Tier 5 (bottom apex):
    #   Pool 5 (fo0pSi1H) at X = 10.0, Y = 0.2
    #   ACQUIRE_A_Source at X = 12.5, Y = 0.2
    #   SIG_ACQUIRE_A at X = 15.0, Y = 0.2
    #   Consumer_ACQ at X = 17.5, Y = 0.2
    Y_POOL5 = 0.3
    X_SRC5  = 12.5
    Y_SRC5  = 0.3
    X_SIG_ACQ = 15.0
    Y_SIG_ACQ = 0.3
    X_CONS_ACQ = 17.5
    Y_CONS_ACQ = 0.3

    # Gates on left and right apices
    X_GATE_L = 3.8
    Y_GATE_L = 5.6  # DECIDE_REQ_B

    X_GATE_R = 16.2
    Y_GATE_R = 5.6  # DECIDE_REL_B

    # Left branches from DECIDE_REQ_B
    X_MID_L  = 1.0
    Y_IDLE_B = 6.6   # IDLE_B_Trigger
    Y_CHK_B  = 4.4   # CHECK_B

    X_FAR_L  = -1.8
    Y_BLKD_B = 5.3   # BLOCKED_B_Trigger
    Y_CONS_B = 4.4   # Consumer on CHECK_B
    Y_ACQ_B  = 3.5   # ACQUIRE_B_Trigger

    # Right branches from DECIDE_REL_B
    X_FAR_R  = 19.0
    Y_KEEP_B = 6.6   # KEEP_B_Trigger
    Y_REL_B  = 4.4   # RELEASE_B_Trigger

    nodes = {
        # 1. Gates
        'DECIDE_REQ_B':      (X_GATE_L, Y_GATE_L, 'gate', 'DECIDE_REQ_B', 'deterministic gate'),
        'DECIDE_REL_B':      (X_GATE_R, Y_GATE_R, 'gate', 'DECIDE_REL_B', 'deterministic gate'),

        # 2. Tier 1 (IDLE_A)
        'POOL_1':            (XC, Y_POOL1, 'pool', '0', 'int [0–100]'),
        'IDLE_A_Source':     (XC, Y_SRC1,  'source', 'IDLE_A_Source', 'deterministic'),

        # 3. Tier 2 (BLOCKED_A)
        'POOL_2':            (XC, Y_POOL2, 'pool', '0', 'int [0–100]'),
        'BLOCKED_A_Source':  (XC, Y_SRC2,  'source', 'BLOCKED_A_Source', 'deterministic'),

        # 4. Tier 3 (KEEP_A)
        'POOL_3':            (XC, Y_POOL3, 'pool', '0', 'int [0–100]'),
        'KEEP_A_Source':     (XC, Y_SRC3,  'source', 'KEEP_A_Source', 'deterministic'),

        # 5. Tier 4 (RELEASE_A)
        'RELEASE_A_Source':  (X_SRC4, Y_SRC4, 'source', 'RELEASE_A_Source', 'deterministic'),
        'POOL_4':            (XC, Y_POOL4, 'pool', '0', 'int [0–100]'),
        'SIG_RELEASE_A':     (X_SIG_REL, Y_SIG_REL, 'pool', 'SIG_RELEASE_A', 'pool: 0 [0–100]'),
        'CONS_SIG_REL':      (X_CONS_REL, Y_CONS_REL, 'consumer', 'Consumer', 'drain: 1'),

        # 6. Tier 5 (ACQUIRE_A)
        'POOL_5':            (XC, Y_POOL5, 'pool', '0', 'int [0–100]'),
        'ACQUIRE_A_Source':  (X_SRC5, Y_SRC5, 'source', 'ACQUIRE_A_Source', 'deterministic'),
        'SIG_ACQUIRE_A':     (X_SIG_ACQ, Y_SIG_ACQ, 'pool', 'SIG_ACQUIRE_A', 'pool: 0 [0–100]'),
        'CONS_SIG_ACQ':      (X_CONS_ACQ, Y_CONS_ACQ, 'consumer', 'Consumer', 'drain: 1'),

        # 7. Left branches (Player B Request)
        'IDLE_B_Trigger':    (X_MID_L, Y_IDLE_B, 'trigger', 'IDLE_B_Trigger', '→ IDLE_B_Source'),
        'CHECK_B':           (X_MID_L, Y_CHK_B,  'pool', 'CHECK_B', 'pool: 0 [0–100]'),
        'BLOCKED_B_Trigger': (X_FAR_L, Y_BLKD_B, 'trigger', 'BLOCKED_B_Trigger', '→ BLOCKED_B_Source'),
        'CONS_CHECK_B':      (X_FAR_L, Y_CONS_B, 'consumer', 'Consumer', 'drain: 1'),
        'ACQUIRE_B_Trigger': (X_FAR_L, Y_ACQ_B,  'trigger', 'ACQUIRE_B_Trigger', '→ ACQUIRE_B_Source'),

        # 8. Right branches (Player B Release)
        'KEEP_B_Trigger':    (X_FAR_R, Y_KEEP_B, 'trigger', 'KEEP_B_Trigger', '→ KEEP_B_Source'),
        'RELEASE_B_Trigger': (X_FAR_R, Y_REL_B,  'trigger', 'RELEASE_B_Trigger', '→ RELEASE_B_Source'),
    }

    # =========================================================================
    # EDGES
    # =========================================================================

    # A. Source to Pool connections in the center
    # 1. IDLE_A_Source -> POOL_1 (vertical up)
    draw_bezier_edge(ax, (XC + NODE_W/2, Y_SRC1 + NODE_H), (XC + NODE_W/2, Y_POOL1),
                     (XC + NODE_W/2, Y_SRC1 + NODE_H + 0.3), (XC + NODE_W/2, Y_POOL1 - 0.3),
                     'resource', '1', '#CBD5E1', '#334155')

    # 2. BLOCKED_A_Source -> POOL_2 (vertical up)
    draw_bezier_edge(ax, (XC + NODE_W/2, Y_SRC2 + NODE_H), (XC + NODE_W/2, Y_POOL2),
                     (XC + NODE_W/2, Y_SRC2 + NODE_H + 0.3), (XC + NODE_W/2, Y_POOL2 - 0.3),
                     'resource', '1', '#CBD5E1', '#334155')

    # 3. KEEP_A_Source -> POOL_3 (vertical up)
    draw_bezier_edge(ax, (XC + NODE_W/2, Y_SRC3 + NODE_H), (XC + NODE_W/2, Y_POOL3),
                     (XC + NODE_W/2, Y_SRC3 + NODE_H + 0.3), (XC + NODE_W/2, Y_POOL3 - 0.3),
                     'resource', '1', '#CBD5E1', '#334155')

    # 4. RELEASE_A_Source connections:
    # -> POOL_4 (up-right)
    draw_bezier_edge(ax, (X_SRC4 + NODE_W, Y_SRC4 + NODE_H/2), (XC, Y_POOL4 + NODE_H/2),
                     (X_SRC4 + NODE_W + 0.8, Y_SRC4 + NODE_H/2), (XC - 0.8, Y_POOL4 + NODE_H/2),
                     'resource', '1', '#CBD5E1', '#334155')
    # -> SIG_RELEASE_A (down-right)
    draw_bezier_edge(ax, (X_SRC4 + NODE_W/2, Y_SRC4), (XC, Y_SIG_REL + NODE_H/2),
                     (X_SRC4 + NODE_W/2, Y_SRC4 - 0.4), (XC - 0.8, Y_SIG_REL + NODE_H/2),
                     'resource', '1', '#CBD5E1', '#334155')
    # SIG_RELEASE_A -> CONS_SIG_REL (right)
    draw_bezier_edge(ax, (X_SIG_REL + NODE_W, Y_SIG_REL + NODE_H/2), (X_CONS_REL, Y_CONS_REL + NODE_H/2),
                     (X_SIG_REL + NODE_W + 0.6, Y_SIG_REL + NODE_H/2), (X_CONS_REL - 0.6, Y_CONS_REL + NODE_H/2),
                     'resource', '1', '#CBD5E1', '#334155')

    # 5. ACQUIRE_A_Source connections:
    # -> POOL_5 (left)
    draw_bezier_edge(ax, (X_SRC5, Y_SRC5 + NODE_H/2), (XC + NODE_W, Y_POOL5 + NODE_H/2),
                     (X_SRC5 - 0.8, Y_SRC5 + NODE_H/2), (XC + NODE_W + 0.8, Y_POOL5 + NODE_H/2),
                     'resource', '1', '#CBD5E1', '#334155')
    # -> SIG_ACQUIRE_A (right)
    draw_bezier_edge(ax, (X_SRC5 + NODE_W, Y_SRC5 + NODE_H/2), (X_SIG_ACQ, Y_SIG_ACQ + NODE_H/2),
                     (X_SRC5 + NODE_W + 0.6, Y_SRC5 + NODE_H/2), (X_SIG_ACQ - 0.6, Y_SIG_ACQ + NODE_H/2),
                     'resource', '1', '#CBD5E1', '#334155')
    # SIG_ACQUIRE_A -> CONS_SIG_ACQ (right)
    draw_bezier_edge(ax, (X_SIG_ACQ + NODE_W, Y_SIG_ACQ + NODE_H/2), (X_CONS_ACQ, Y_CONS_ACQ + NODE_H/2),
                     (X_SIG_ACQ + NODE_W + 0.6, Y_SIG_ACQ + NODE_H/2), (X_CONS_ACQ - 0.6, Y_CONS_ACQ + NODE_H/2),
                     'resource', '1', '#CBD5E1', '#334155')

    # B. The 5 Diamond Curves going LEFT from the 5 Pools to DECIDE_REQ_B (cond: b==0)
    # 1. From POOL_1 (top apex) down-left
    sp1 = (XC, Y_POOL1 + NODE_H/2)
    tp1 = (X_GATE_L + NODE_W * 0.5, Y_GATE_L + NODE_H)
    c1_1 = (XC - 3.5, Y_POOL1)
    c2_1 = (X_GATE_L + NODE_W * 0.5, Y_GATE_L + 2.5)
    draw_bezier_edge(ax, sp1, tp1, c1_1, c2_1, 'cond', 'fx(b==0)=1', '#BAE6FD', '#0369A1', 0.50, (-0.2, 0.2))

    # 2. From POOL_2 down-left
    sp2 = (XC, Y_POOL2 + NODE_H/2)
    tp2 = (X_GATE_L + NODE_W, Y_GATE_L + NODE_H * 0.8)
    c1_2 = (XC - 2.5, Y_POOL2 + NODE_H/2)
    c2_2 = (X_GATE_L + NODE_W + 1.8, Y_GATE_L + NODE_H * 0.8)
    draw_bezier_edge(ax, sp2, tp2, c1_2, c2_2, 'cond', 'fx(b==0)=1', '#BAE6FD', '#0369A1', 0.50, (-0.1, 0.15))

    # 3. From POOL_3 left (horizontal)
    sp3 = (XC, Y_POOL3 + NODE_H/2)
    tp3 = (X_GATE_L + NODE_W, Y_GATE_L + NODE_H * 0.5)
    c1_3 = (XC - 2.0, Y_POOL3 + NODE_H/2)
    c2_3 = (X_GATE_L + NODE_W + 2.0, Y_GATE_L + NODE_H * 0.5)
    draw_bezier_edge(ax, sp3, tp3, c1_3, c2_3, 'cond', 'fx(b==0)=1', '#BAE6FD', '#0369A1', 0.50, (0, 0.15))

    # 4. From POOL_4 up-left
    sp4 = (XC, Y_POOL4 + NODE_H/2)
    tp4 = (X_GATE_L + NODE_W, Y_GATE_L + NODE_H * 0.2)
    c1_4 = (XC - 2.5, Y_POOL4 + NODE_H/2)
    c2_4 = (X_GATE_L + NODE_W + 1.8, Y_GATE_L + NODE_H * 0.2)
    draw_bezier_edge(ax, sp4, tp4, c1_4, c2_4, 'cond', 'fx(b==0)=1', '#BAE6FD', '#0369A1', 0.50, (-0.1, -0.15))

    # 5. From POOL_5 (bottom apex) up-left
    sp5 = (XC, Y_POOL5 + NODE_H/2)
    tp5 = (X_GATE_L + NODE_W * 0.5, Y_GATE_L)
    c1_5 = (XC - 3.5, Y_POOL5 + NODE_H/2)
    c2_5 = (X_GATE_L + NODE_W * 0.5, Y_GATE_L - 2.5)
    draw_bezier_edge(ax, sp5, tp5, c1_5, c2_5, 'cond', 'fx(b==0)=1', '#BAE6FD', '#0369A1', 0.50, (-0.2, -0.2))

    # C. The 5 Diamond Curves going RIGHT from the 5 Pools to DECIDE_REL_B (cond: b>0)
    # 1. From POOL_1 (top apex) down-right
    spr1 = (XC + NODE_W, Y_POOL1 + NODE_H/2)
    tpr1 = (X_GATE_R + NODE_W * 0.5, Y_GATE_R + NODE_H)
    cr1_1 = (XC + NODE_W + 3.5, Y_POOL1)
    cr2_1 = (X_GATE_R + NODE_W * 0.5, Y_GATE_R + 2.5)
    draw_bezier_edge(ax, spr1, tpr1, cr1_1, cr2_1, 'cond', 'fx(b>0)=1', '#BAE6FD', '#0369A1', 0.50, (0.2, 0.2))

    # 2. From POOL_2 down-right
    spr2 = (XC + NODE_W, Y_POOL2 + NODE_H/2)
    tpr2 = (X_GATE_R, Y_GATE_R + NODE_H * 0.8)
    cr1_2 = (XC + NODE_W + 2.5, Y_POOL2 + NODE_H/2)
    cr2_2 = (X_GATE_R - 1.8, Y_GATE_R + NODE_H * 0.8)
    draw_bezier_edge(ax, spr2, tpr2, cr1_2, cr2_2, 'cond', 'fx(b>0)=1', '#BAE6FD', '#0369A1', 0.50, (0.1, 0.15))

    # 3. From POOL_3 right (horizontal)
    spr3 = (XC + NODE_W, Y_POOL3 + NODE_H/2)
    tpr3 = (X_GATE_R, Y_GATE_R + NODE_H * 0.5)
    cr1_3 = (XC + NODE_W + 2.0, Y_POOL3 + NODE_H/2)
    cr2_3 = (X_GATE_R - 2.0, Y_GATE_R + NODE_H * 0.5)
    draw_bezier_edge(ax, spr3, tpr3, cr1_3, cr2_3, 'cond', 'fx(b>0)=1', '#BAE6FD', '#0369A1', 0.50, (0, 0.15))

    # 4. From POOL_4 up-right
    spr4 = (XC + NODE_W, Y_POOL4 + NODE_H/2)
    tpr4 = (X_GATE_R, Y_GATE_R + NODE_H * 0.2)
    cr1_4 = (XC + NODE_W + 2.5, Y_POOL4 + NODE_H/2)
    cr2_4 = (X_GATE_R - 1.8, Y_GATE_R + NODE_H * 0.2)
    draw_bezier_edge(ax, spr4, tpr4, cr1_4, cr2_4, 'cond', 'fx(b>0)=1', '#BAE6FD', '#0369A1', 0.50, (0.1, -0.15))

    # 5. From POOL_5 (bottom apex) up-right
    spr5 = (XC + NODE_W, Y_POOL5 + NODE_H/2)
    tpr5 = (X_GATE_R + NODE_W * 0.5, Y_GATE_R)
    cr1_5 = (XC + NODE_W + 3.5, Y_POOL5 + NODE_H/2)
    cr2_5 = (X_GATE_R + NODE_W * 0.5, Y_GATE_R - 2.5)
    draw_bezier_edge(ax, spr5, tpr5, cr1_5, cr2_5, 'cond', 'fx(b>0)=1', '#BAE6FD', '#0369A1', 0.50, (0.2, -0.2))

    # D. Left Side Branching from DECIDE_REQ_B (going left)
    # -> IDLE_B_Trigger (up-left)
    draw_bezier_edge(ax, (X_GATE_L, Y_GATE_L + NODE_H * 0.7), (X_MID_L + NODE_W, Y_IDLE_B + NODE_H/2),
                     (X_GATE_L - 1.2, Y_GATE_L + NODE_H * 0.7), (X_MID_L + NODE_W + 1.2, Y_IDLE_B + NODE_H/2),
                     'prob', r'$p = \mathrm{neg\_req}$', '#FECDD3', '#BE123C', 0.50, (0, 0.08))

    # -> CHECK_B (down-left)
    draw_bezier_edge(ax, (X_GATE_L, Y_GATE_L + NODE_H * 0.3), (X_MID_L + NODE_W, Y_CHK_B + NODE_H/2),
                     (X_GATE_L - 1.2, Y_GATE_L + NODE_H * 0.3), (X_MID_L + NODE_W + 1.2, Y_CHK_B + NODE_H/2),
                     'prob_res', r'$p[1] = p_{\mathrm{req}}$', '#FECDD3', '#BE123C', 0.50, (0, -0.08))

    # From CHECK_B going left:
    # -> BLOCKED_B_Trigger (up-left)
    draw_bezier_edge(ax, (X_MID_L, Y_CHK_B + NODE_H * 0.75), (X_FAR_L + NODE_W, Y_BLKD_B + NODE_H/2),
                     (X_MID_L - 1.0, Y_CHK_B + NODE_H * 0.75), (X_FAR_L + NODE_W + 1.0, Y_BLKD_B + NODE_H/2),
                     'trigger', 'fx(res == 0)', '#BAE6FD', '#0369A1', 0.50, (0, 0.08))

    # -> CONS_CHECK_B (horizontal)
    draw_bezier_edge(ax, (X_MID_L, Y_CHK_B + NODE_H/2), (X_FAR_L + NODE_W, Y_CONS_B + NODE_H/2),
                     (X_MID_L - 1.0, Y_CHK_B + NODE_H/2), (X_FAR_L + NODE_W + 1.0, Y_CONS_B + NODE_H/2),
                     'resource', '1', '#CBD5E1', '#334155', 0.50, (0, 0))

    # -> ACQUIRE_B_Trigger (down-left)
    draw_bezier_edge(ax, (X_MID_L, Y_CHK_B + NODE_H * 0.25), (X_FAR_L + NODE_W, Y_ACQ_B + NODE_H/2),
                     (X_MID_L - 1.0, Y_CHK_B + NODE_H * 0.25), (X_FAR_L + NODE_W + 1.0, Y_ACQ_B + NODE_H/2),
                     'trigger', 'fx(res > 0)', '#BAE6FD', '#0369A1', 0.50, (0, -0.08))

    # E. Right Side Branching from DECIDE_REL_B (going right)
    # -> KEEP_B_Trigger (up-right)
    draw_bezier_edge(ax, (X_GATE_R + NODE_W, Y_GATE_R + NODE_H * 0.7), (X_FAR_R, Y_KEEP_B + NODE_H/2),
                     (X_GATE_R + NODE_W + 1.2, Y_GATE_R + NODE_H * 0.7), (X_FAR_R - 1.2, Y_KEEP_B + NODE_H/2),
                     'prob', r'$p = \mathrm{neg\_rel}$', '#FECDD3', '#BE123C', 0.50, (0, 0.08))

    # -> RELEASE_B_Trigger (down-right)
    draw_bezier_edge(ax, (X_GATE_R + NODE_W, Y_GATE_R + NODE_H * 0.3), (X_FAR_R, Y_REL_B + NODE_H/2),
                     (X_GATE_R + NODE_W + 1.2, Y_GATE_R + NODE_H * 0.3), (X_FAR_R - 1.2, Y_REL_B + NODE_H/2),
                     'prob', r'$p = p_{\mathrm{rel}}$', '#FECDD3', '#BE123C', 0.50, (0, -0.08))

    # Draw nodes
    for nid, (x, y, ntype, title, sub) in nodes.items():
        draw_node(ax, x, y, ntype, title, sub)

    ax.set_xlim(-2.3, 21.6)
    ax.set_ylim(-0.4, 11.6)
    ax.set_aspect('equal')
    ax.axis('off')

    plt.tight_layout()
    os.makedirs('figures_publication', exist_ok=True)
    out_base = 'figures_publication/fig2d'
    plt.savefig(f"{out_base}.pdf", bbox_inches='tight')
    plt.savefig(f"{out_base}.png", dpi=300, bbox_inches='tight')
    plt.savefig(f"{out_base}_600dpi.png", dpi=600, bbox_inches='tight')
    plt.savefig(f"{out_base}.svg", bbox_inches='tight')
    plt.close()
    print("Generated accurate fig2d diamond successfully.")

build_fig2d_exact()
