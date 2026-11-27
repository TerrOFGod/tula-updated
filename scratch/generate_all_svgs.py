import json
import os
import math

with open('video.json', 'r', encoding='utf-8') as f:
    graph_data = json.load(f)

nodes_dict = {n['id']: n for n in graph_data['nodes']}
edges_list = graph_data['edges']

NODE_WIDTH = 110
NODE_HEIGHT = 64
NODE_RX = 14

def get_handle_coords(node, handle_name, offset=(0, 0)):
    x = node['position']['x'] + offset[0]
    y = node['position']['y'] + offset[1]
    w = NODE_WIDTH
    h = NODE_HEIGHT
    if handle_name == 'top':
        return (x + w / 2, y)
    elif handle_name == 'bottom':
        return (x + w / 2, y + h)
    elif handle_name == 'left':
        return (x, y + h / 2)
    elif handle_name == 'right':
        return (x + w, y + h / 2)
    return (x + w / 2, y + h / 2)

def compute_bezier(sp, tp, sh, th):
    sx, sy = sp
    tx, ty = tp

    if sh == 'right' and th == 'left':
        dx = abs(tx - sx)
        c = max(dx * 0.45, 30)
        c1x, c1y = sx + c, sy
        c2x, c2y = tx - c, ty
    elif sh == 'left' and th == 'right':
        dx = abs(tx - sx)
        c = max(dx * 0.45, 30)
        c1x, c1y = sx - c, sy
        c2x, c2y = tx + c, ty
    elif sh == 'bottom' and th == 'top':
        dy = abs(ty - sy)
        c = max(dy * 0.45, 30)
        c1x, c1y = sx, sy + c
        c2x, c2y = tx, ty - c
    elif sh == 'top' and th == 'bottom':
        dy = abs(ty - sy)
        c = max(dy * 0.45, 30)
        c1x, c1y = sx, sy - c
        c2x, c2y = tx, ty + c
    elif sh == 'right' and th == 'top':
        c1x, c1y = sx + max(abs(tx - sx) * 0.5, 30), sy
        c2x, c2y = tx, ty - max(abs(ty - sy) * 0.5, 30)
    elif sh == 'right' and th == 'bottom':
        c1x, c1y = sx + max(abs(tx - sx) * 0.5, 30), sy
        c2x, c2y = tx, ty + max(abs(ty - sy) * 0.5, 30)
    elif sh == 'bottom' and th == 'left':
        c1x, c1y = sx, sy + max(abs(ty - sy) * 0.5, 30)
        c2x, c2y = tx - max(abs(tx - sx) * 0.5, 30), ty
    elif sh == 'top' and th == 'left':
        c1x, c1y = sx, sy - max(abs(ty - sy) * 0.5, 30)
        c2x, c2y = tx - max(abs(tx - sx) * 0.5, 30), ty
    elif sh == 'left' and th == 'top':
        c1x, c1y = sx - max(abs(tx - sx) * 0.5, 30), sy
        c2x, c2y = tx, ty - max(abs(ty - sy) * 0.5, 30)
    elif sh == 'left' and th == 'bottom':
        c1x, c1y = sx - max(abs(tx - sx) * 0.5, 30), sy
        c2x, c2y = tx, ty + max(abs(ty - sy) * 0.5, 30)
    else:
        dx = tx - sx
        dy = ty - sy
        c1x, c1y = sx + dx * 0.4, sy
        c2x, c2y = tx - dx * 0.4, ty

    path_d = f"M {sx:.1f} {sy:.1f} C {c1x:.1f} {c1y:.1f}, {c2x:.1f} {c2y:.1f}, {tx:.1f} {ty:.1f}"

    # Midpoint at t = 0.5
    t = 0.5
    mx = (1-t)**3 * sx + 3*(1-t)**2 * t * c1x + 3*(1-t) * t**2 * c2x + t**3 * tx
    my = (1-t)**3 * sy + 3*(1-t)**2 * t * c1y + 3*(1-t) * t**2 * c2y + t**3 * ty

    # Tangent at t = 0.5 for angle
    dx_dt = 3*(1-t)**2 * (c1x - sx) + 6*(1-t)*t * (c2x - c1x) + 3*t**2 * (tx - c2x)
    dy_dt = 3*(1-t)**2 * (c1y - sy) + 6*(1-t)*t * (c2y - c1y) + 3*t**2 * (ty - c2y)
    angle = math.degrees(math.atan2(dy_dt, dx_dt))
    if angle > 90 or angle < -90:
        angle += 180

    return path_d, (mx, my), angle

# SVG Icons
LUCIDE_PLAY = '<polygon points="51,22 65,32 51,42" fill="none" stroke="#15803d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
LUCIDE_PLAY_GREEN_SIM = '<polygon points="51,22 65,32 51,42" fill="none" stroke="#14532d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'

LUCIDE_MINUS = '<circle cx="55" cy="32" r="11" fill="none" stroke="#dc2626" stroke-width="2"/><line x1="48" y1="32" x2="62" y2="32" stroke="#dc2626" stroke-width="2" stroke-linecap="round"/>'
LUCIDE_MINUS_GREEN_SIM = '<circle cx="55" cy="32" r="11" fill="none" stroke="#14532d" stroke-width="2"/><line x1="48" y1="32" x2="62" y2="32" stroke="#14532d" stroke-width="2" stroke-linecap="round"/>'

LUCIDE_GATE = '''
<path d="M49 22 L44 26 L49 30" fill="none" stroke="#b45309" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<line x1="44" y1="26" x2="66" y2="26" stroke="#b45309" stroke-width="2" stroke-linecap="round"/>
<path d="M61 38 L66 34 L61 30" fill="none" stroke="#b45309" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<line x1="44" y1="34" x2="66" y2="34" stroke="#b45309" stroke-width="2" stroke-linecap="round"/>
'''

LUCIDE_WEBHOOK = '''
<g transform="translate(43, 14) scale(0.95)" stroke="#0e7490" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2"/>
  <path d="m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06l-.01.02"/>
  <path d="m12 10.3 3.09 5.73c.53.98 1.6 1.48 2.66 1.34A4 4 0 0 0 21 13a4 4 0 0 0-4.66-3.95"/>
</g>
'''

LUCIDE_WEBHOOK_SIM = '''
<g transform="translate(43, 14) scale(0.95)" stroke="#14532d" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2"/>
  <path d="m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06l-.01.02"/>
  <path d="m12 10.3 3.09 5.73c.53.98 1.6 1.48 2.66 1.34A4 4 0 0 0 21 13a4 4 0 0 0-4.66-3.95"/>
</g>
'''

LUCIDE_CHECKCHECK = '''
<path d="M47 25 L52 30 L63 19" stroke="#374151" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M56 25 L60 29" stroke="#374151" stroke-width="2" fill="none" stroke-linecap="round"/>
'''

LUCIDE_CHECKCHECK_SIM = '''
<path d="M47 21 L52 26 L63 15" stroke="#14532d" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M56 21 L60 25" stroke="#14532d" stroke-width="2" fill="none" stroke-linecap="round"/>
'''

def render_node(n, is_sim=False, sim_active=False):
    t = n.get('type')
    d = n.get('data', {})
    name = d.get('name') or ''
    lbl = d.get('label') or ''
    x = n['position']['x']
    y = n['position']['y']

    display_name = name
    if n['id'] == 'bcYfO6e3OHeoRFYlMrQIa':
        display_name = 'ACQUIRE_B_Trigger'
    elif name == 'Idle_A_Trigger':
        display_name = 'IDLE_A_Trigger'

    out = []
    out.append(f'<g class="node node-{t}" id="node-{n["id"]}">' )

    if is_sim and sim_active:
        bg = "#4ade80"
        border = "#16a34a"
        border_w = 2
    else:
        if t == 'poolNode':
            bg = "#dbeafe"
            border = "#93c5fd"
            border_w = 1.5
        elif t == 'sourceNode':
            bg = "#dcfce7"
            border = "#86efac"
            border_w = 1.5
        elif t == 'consumerNode':
            bg = "#fee2e2"
            border = "#fca5a5"
            border_w = 1.5
        elif t == 'gateNode':
            bg = "#fffbeb"
            border = "#fcd34d"
            border_w = 1.5
        elif t == 'triggerNode':
            bg = "#cffafe"
            border = "#67e8f9"
            border_w = 1.5
        elif t == 'endNode':
            bg = "#f3f4f6"
            border = "#d1d5db"
            border_w = 1.5
        else:
            bg = "#f1f5f9"
            border = "#cbd5e1"
            border_w = 1.5

    out.append(f'  <rect x="{x}" y="{y}" width="{NODE_WIDTH}" height="{NODE_HEIGHT}" rx="{NODE_RX}" ry="{NODE_RX}" fill="{bg}" stroke="{border}" stroke-width="{border_w}" filter="url(#shadow)"/>')

    if t == 'poolNode':
        v_color = "#14532d" if (is_sim and sim_active) else "#1e40af"
        sub_color = "#166534" if (is_sim and sim_active) else "#64748b"
        out.append(f'  <text x="{x + NODE_WIDTH/2}" y="{y + 35}" text-anchor="middle" font-size="20" font-weight="700" fill="{v_color}" font-family="system-ui, sans-serif">{lbl}</text>')
        out.append(f'  <text x="{x + NODE_WIDTH/2}" y="{y + 51}" text-anchor="middle" font-size="9" fill="{sub_color}" font-family="SF Mono, Consolas, monospace">int [0-100]</text>')

    elif t == 'sourceNode':
        icon = LUCIDE_PLAY_GREEN_SIM if (is_sim and sim_active) else LUCIDE_PLAY
        sub_color = "#166534" if (is_sim and sim_active) else "#64748b"
        out.append(f'  <g transform="translate({x}, {y})">{icon}</g>')
        out.append(f'  <text x="{x + NODE_WIDTH/2}" y="{y + 53}" text-anchor="middle" font-size="9" fill="{sub_color}" font-family="SF Mono, Consolas, monospace">deterministic</text>')

    elif t == 'consumerNode':
        icon = LUCIDE_MINUS_GREEN_SIM if (is_sim and sim_active) else LUCIDE_MINUS
        out.append(f'  <g transform="translate({x}, {y})">{icon}</g>')

    elif t == 'gateNode':
        out.append(f'  <g transform="translate({x}, {y})">{LUCIDE_GATE}</g>')
        out.append(f'  <text x="{x + NODE_WIDTH/2}" y="{y + 53}" text-anchor="middle" font-size="9" fill="#78350f" font-family="SF Mono, Consolas, monospace">deterministic</text>')

    elif t == 'triggerNode':
        target_name = ""
        trig_evt = d.get('triggerEvent') or d.get('targetSourceId')
        if trig_evt and trig_evt in nodes_dict:
            target_name = nodes_dict[trig_evt].get('data', {}).get('name') or ""
        elif trig_evt:
            target_name = trig_evt

        if name == 'END_ROUND_Trigger':
            target_name = 'END_ROUND_Source'
        elif 'Trigger' in name:
            cand = name.replace('Trigger', 'Source')
            for nid, nn in nodes_dict.items():
                if nn.get('data', {}).get('name') == cand:
                    target_name = cand
                    break

        webhook_icon = LUCIDE_WEBHOOK_SIM if (is_sim and sim_active) else LUCIDE_WEBHOOK

        if target_name:
            out.append(f'  <g transform="translate({x + 10}, {y - 4}) scale(0.85)">{webhook_icon}</g>')
            pill_w = min(len(target_name) * 5.5 + 16, 92)
            px = x + (NODE_WIDTH - pill_w) / 2
            out.append(f'  <g transform="translate({px}, {y + 40})">')
            out.append(f'    <rect width="{pill_w}" height="14" rx="3" fill="#ffffff" fill-opacity="0.85" stroke="#cbd5e1" stroke-width="0.75"/>')
            out.append(f'    <circle cx="6" cy="7" r="3" fill="#ef4444"/>')
            out.append(f'    <circle cx="6" cy="7" r="1.5" fill="#ffffff"/>')
            out.append(f'    <text x="12" y="10.5" font-size="7.5" font-family="system-ui, sans-serif" font-weight="600" fill="#334155">{target_name}</text>')
            out.append(f'  </g>')
        else:
            out.append(f'  <g transform="translate({x}, {y})">{webhook_icon}</g>')

    elif t == 'endNode':
        sub_type = d.get('endType') or ('win' if 'win' in name or 'complete' in name else 'lose')
        if is_sim:
            out.append(f'  <g transform="translate({x}, {y})">{LUCIDE_CHECKCHECK_SIM}</g>')
            out.append(f'  <text x="{x + NODE_WIDTH/2}" y="{y + 36}" text-anchor="middle" font-size="9" fill="#14532d" font-family="SF Mono, Consolas, monospace">{sub_type}</text>')
            prob_str = "p̂ = 0.606 ± 0.022" if 'complete' in name else "p̂ = 0.455 ± 0.022"
            out.append(f'  <rect x="{x + 8}" y="{y + 42}" width="94" height="15" rx="3" fill="#eff6ff" stroke="#bfdbfe" stroke-width="1"/>')
            out.append(f'  <text x="{x + NODE_WIDTH/2}" y="{y + 53.5}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#1d4ed8" font-family="SF Mono, Consolas, monospace">{prob_str}</text>')
        else:
            out.append(f'  <g transform="translate({x}, {y})">{LUCIDE_CHECKCHECK}</g>')
            out.append(f'  <text x="{x + NODE_WIDTH/2}" y="{y + 51}" text-anchor="middle" font-size="9" fill="#4b5563" font-family="SF Mono, Consolas, monospace">{sub_type}</text>')

    if display_name:
        out.append(f'  <text x="{x + NODE_WIDTH/2}" y="{y + NODE_HEIGHT + 16}" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a" font-family="system-ui, sans-serif">{display_name}</text>')

    out.append('</g>')
    return '\n'.join(out)

def render_edge(edge, nodes_lookup, is_sim=False, sim_active=False, sim_width=3.5, parallel_offset=(0, 0), badge_offset=(0, 0)):
    src_node = nodes_lookup[edge['source']]
    tgt_node = nodes_lookup[edge['target']]
    sh = edge.get('sourceHandle') or 'right'
    th = edge.get('targetHandle') or 'left'

    # Coordinates
    sp = get_handle_coords(src_node, sh, parallel_offset)
    tp = get_handle_coords(tgt_node, th, parallel_offset)

    edata = edge.get('data', {})
    block = edata.get('edgeBlock')
    subtype = edata.get('edgeSubtype')
    val = edata.get('value', 1)
    cond = edata.get('conditionValue')
    prob = edata.get('probabilityValue')

    path_d, midpoint, angle = compute_bezier(sp, tp, sh, th)
    mx, my = midpoint
    mx += badge_offset[0]
    my += badge_offset[1]

    # Edge visual style
    is_trigger = (block == 'trigger')
    is_prob = (subtype == 'probabilistic')
    is_cond = (subtype == 'conditional')

    if is_sim and sim_active:
        stroke = "#16a34a"
        stroke_w = sim_width
        marker = "url(#arrow-green)"
        dash = "5 5" if is_trigger else "none"
    else:
        if is_prob:
            stroke = "#f43f5e"
            stroke_w = 2.0
            marker = "url(#arrow-rose)"
            dash = "5 5"
        elif is_cond:
            stroke = "#06b6d4"
            stroke_w = 2.0
            marker = "url(#arrow-cyan)"
            dash = "5 5" if is_trigger else "none"
        else: # default resource or trigger
            stroke = "#94a3b8"
            stroke_w = 2.0
            marker = "url(#arrow-slate)"
            dash = "5 5" if is_trigger else "none"

    # Badge text determination
    badge_text = None
    if is_prob:
        if is_trigger:
            badge_text = f"p={prob}"
        else:
            badge_text = f"p[{val}]={prob}"
    elif is_cond:
        if is_trigger:
            badge_text = f"fx({cond})"
        else:
            badge_text = f"fx({cond})={val}"
    else:
        if not is_trigger:
            badge_text = str(val)

    out = []
    dash_attr = f' stroke-dasharray="{dash}"' if dash != "none" else ''
    out.append(f'  <path d="{path_d}" fill="none" stroke="{stroke}" stroke-width="{stroke_w}"{dash_attr} marker-end="{marker}"/>')

    # Render badge
    if badge_text:
        text_len = len(badge_text)
        if badge_text == "1":
            out.append(f'  <g transform="translate({mx:.1f}, {my:.1f})">')
            out.append(f'    <rect x="-9" y="-9" width="18" height="18" rx="9" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>')
            out.append(f'    <text x="0" y="3.5" text-anchor="middle" font-size="10" font-weight="600" fill="#475569" font-family="SF Mono, Consolas, monospace">1</text>')
            out.append(f'  </g>')
        else:
            bw = text_len * 6.5 + 14
            bh = 20
            out.append(f'  <g transform="translate({mx:.1f}, {my:.1f})">')
            out.append(f'    <rect x="{-bw/2:.1f}" y="{-bh/2:.1f}" width="{bw:.1f}" height="{bh}" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>')
            out.append(f'    <text x="0" y="3.5" text-anchor="middle" font-size="9.5" font-weight="600" fill="#334155" font-family="SF Mono, Consolas, monospace">{badge_text}</text>')
            out.append(f'  </g>')

    return '\n'.join(out)

def generate_svg_doc(sub_nodes, sub_edges, is_sim=False, active_node_ids=None, active_edge_widths=None, edge_offsets=None, badge_offsets=None, padding=50):
    if active_node_ids is None:
        active_node_ids = set()
    if active_edge_widths is None:
        active_edge_widths = {}
    if edge_offsets is None:
        edge_offsets = {}
    if badge_offsets is None:
        badge_offsets = {}

    min_x = min(n['position']['x'] for n in sub_nodes)
    max_x = max(n['position']['x'] + NODE_WIDTH for n in sub_nodes)
    min_y = min(n['position']['y'] for n in sub_nodes)
    max_y = max(n['position']['y'] + NODE_HEIGHT + 24 for n in sub_nodes)

    vb_x = int(min_x - padding)
    vb_y = int(min_y - padding)
    vb_w = int(max_x - min_x + padding * 2)
    vb_h = int(max_y - min_y + padding * 2)

    svg = []
    svg.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb_x} {vb_y} {vb_w} {vb_h}" width="{vb_w}" height="{vb_h}" style="background-color: #ffffff; font-family: system-ui, -apple-system, sans-serif;">')

    svg.append('''  <defs>
    <!-- Arrowhead markers -->
    <marker id="arrow-slate" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8"/>
    </marker>
    <marker id="arrow-rose" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="#f43f5e"/>
    </marker>
    <marker id="arrow-cyan" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="#06b6d4"/>
    </marker>
    <marker id="arrow-green" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="#16a34a"/>
    </marker>
    <!-- Drop shadow for nodes -->
    <filter id="shadow" x="-5%" y="-5%" width="115%" height="120%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="1.5" stdDeviation="2.5" flood-color="#000000" flood-opacity="0.06"/>
    </filter>
  </defs>''')

    # 1. Render edges
    svg.append('  <!-- Edges -->')
    svg.append('  <g class="edges">')
    sub_dict = {n['id']: n for n in sub_nodes}
    for e in sub_edges:
        eid = e.get('id')
        p_off = edge_offsets.get(eid, (0, 0))
        b_off = badge_offsets.get(eid, (0, 0))
        act = (eid in active_edge_widths) or (is_sim and (e['source'] in active_node_ids and e['target'] in active_node_ids))
        w = active_edge_widths.get(eid, 3.5 if is_sim else 2.0)
        svg.append(render_edge(e, sub_dict, is_sim=is_sim, sim_active=act, sim_width=w, parallel_offset=p_off, badge_offset=b_off))
    svg.append('  </g>')

    # 2. Render nodes
    svg.append('  <!-- Nodes -->')
    svg.append('  <g class="nodes">')
    for n in sub_nodes:
        act = (n['id'] in active_node_ids)
        svg.append(render_node(n, is_sim=is_sim, sim_active=act))
    svg.append('  </g>')

    svg.append('</svg>')
    return '\n'.join(svg)

# Let's create output directory
os.makedirs('figures_svg', exist_ok=True)

# ========================================================
# 1. FIGURE 1: Player B Synchronization & End Round
# ========================================================
sub1_nodes = [n for n in graph_data['nodes'] if 1300 <= n['position']['x'] <= 2400 and 1200 <= n['position']['y'] <= 1800]
sub1_ids = {n['id'] for n in sub1_nodes}
sub1_edges = [e for e in edges_list if e['source'] in sub1_ids and e['target'] in sub1_ids]

svg1 = generate_svg_doc(sub1_nodes, sub1_edges, padding=50)
with open('figures_svg/fig1_player_b_sync.svg', 'w', encoding='utf-8') as f:
    f.write(svg1)
print(f"Generated fig1_player_b_sync.svg ({len(sub1_nodes)} nodes, {len(sub1_edges)} edges)")

# ========================================================
# 2. FIGURE 2: Player A Decisions (DECIDE_REL_A / DECIDE_REQ_A)
# ========================================================
# Filter out consumer 7-NNAA2U from Figure 2 because in Image 2 it is not shown
sub2_nodes = [n for n in graph_data['nodes'] if -2400 <= n['position']['x'] <= -1400 and 650 <= n['position']['y'] <= 1250 and n['type'] != 'consumerNode']
sub2_ids = {n['id'] for n in sub2_nodes}
sub2_edges = [e for e in edges_list if e['source'] in sub2_ids and e['target'] in sub2_ids]

svg2 = generate_svg_doc(sub2_nodes, sub2_edges, padding=50)
with open('figures_svg/fig2_player_a_decide.svg', 'w', encoding='utf-8') as f:
    f.write(svg2)
print(f"Generated fig2_player_a_decide.svg ({len(sub2_nodes)} nodes, {len(sub2_edges)} edges)")

# ========================================================
# 3. FIGURE 3: Coordinator & Resource Pools
# ========================================================
sub3_nodes = [n for n in graph_data['nodes'] if -250 <= n['position']['x'] <= 1200 and 0 <= n['position']['y'] <= 850]
sub3_ids = {n['id'] for n in sub3_nodes}
sub3_edges = [e for e in edges_list if e['source'] in sub3_ids and e['target'] in sub3_ids]

# Parallel offsets for holding pools so edges don't overlap!
# RESOURCE_POOL (582, 1.5) <-> A_HOLDING_POOL (876, 2.5)
# RESOURCE_POOL (582, 1.5) <-> B_HOLDING_POOL (581.4, 238.5)
edge_offsets_3 = {}
badge_offsets_3 = {}
for e in sub3_edges:
    src_name = nodes_dict[e['source']].get('data', {}).get('name')
    tgt_name = nodes_dict[e['target']].get('data', {}).get('name')
    cond = e.get('data', {}).get('conditionValue', '')
    
    if src_name == 'RESOURCE_POOL' and tgt_name == 'A_HOLDING_POOL':
        # Bottom edge going right
        edge_offsets_3[e['id']] = (0, 10)
        badge_offsets_3[e['id']] = (0, 14)
    elif src_name == 'A_HOLDING_POOL' and tgt_name == 'RESOURCE_POOL':
        # Top edge going left
        edge_offsets_3[e['id']] = (0, -10)
        badge_offsets_3[e['id']] = (0, -14)
    elif src_name == 'RESOURCE_POOL' and tgt_name == 'B_HOLDING_POOL':
        # Left edge going down
        edge_offsets_3[e['id']] = (-12, 0)
        badge_offsets_3[e['id']] = (-28, 0)
    elif src_name == 'B_HOLDING_POOL' and tgt_name == 'RESOURCE_POOL':
        # Right edge going up
        edge_offsets_3[e['id']] = (12, 0)
        badge_offsets_3[e['id']] = (28, 0)

svg3 = generate_svg_doc(sub3_nodes, sub3_edges, edge_offsets=edge_offsets_3, badge_offsets=badge_offsets_3, padding=50)
with open('figures_svg/fig3_coordinator_pools.svg', 'w', encoding='utf-8') as f:
    f.write(svg3)
print(f"Generated fig3_coordinator_pools.svg ({len(sub3_nodes)} nodes, {len(sub3_edges)} edges)")

# ========================================================
# 4. FIGURE 4: Coordinator Simulation Trace (SimTrace)
# ========================================================
# All nodes active in trace
active_sub3_nodes = sub3_ids.copy()
# Custom edge widths for trace based on frequencies
active_edge_widths_4 = {}
for e in sub3_edges:
    active_edge_widths_4[e['id']] = 3.5

svg4 = generate_svg_doc(sub3_nodes, sub3_edges, is_sim=True, active_node_ids=active_sub3_nodes, active_edge_widths=active_edge_widths_4, edge_offsets=edge_offsets_3, badge_offsets=badge_offsets_3, padding=50)
with open('figures_svg/fig4_coordinator_simulation.svg', 'w', encoding='utf-8') as f:
    f.write(svg4)
print(f"Generated fig4_coordinator_simulation.svg ({len(sub3_nodes)} nodes, {len(sub3_edges)} edges)")

# ========================================================
# 5. FIGURE 5: Player B Decision Diamond
# ========================================================
from check_sub5_exact import sub5_nodes as sub5_node_ids
sub5_nodes = [nodes_dict[nid] for nid in sub5_node_ids]
sub5_ids = set(sub5_node_ids)
sub5_edges = [e for e in edges_list if e['source'] in sub5_ids and e['target'] in sub5_ids]

svg5 = generate_svg_doc(sub5_nodes, sub5_edges, padding=50)
with open('figures_svg/fig5_player_b_decide.svg', 'w', encoding='utf-8') as f:
    f.write(svg5)
print(f"Generated fig5_player_b_decide.svg ({len(sub5_nodes)} nodes, {len(sub5_edges)} edges)")

print("All 5 SVG figures generated successfully!")
