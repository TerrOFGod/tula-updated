import base64
import os
import math

# Load Linux Libertine fonts and convert to base64 for embedding
font_r_path = 'C:/Windows/Fonts/LinLibertine_R_G.ttf'
font_b_path = 'C:/Windows/Fonts/LinLibertine_RB_G.ttf'
font_i_path = 'C:/Windows/Fonts/LinLibertine_RI_G.ttf'

with open(font_r_path, 'rb') as f:
    b64_r = base64.b64encode(f.read()).decode('ascii')
with open(font_b_path, 'rb') as f:
    b64_b = base64.b64encode(f.read()).decode('ascii')
with open(font_i_path, 'rb') as f:
    b64_i = base64.b64encode(f.read()).decode('ascii')

font_faces = f'''
  @font-face {{
    font-family: 'LinLibertine';
    src: url(data:font/truetype;charset=utf-8;base64,{b64_r}) format('truetype');
    font-weight: normal;
    font-style: normal;
  }}
  @font-face {{
    font-family: 'LinLibertine';
    src: url(data:font/truetype;charset=utf-8;base64,{b64_b}) format('truetype');
    font-weight: bold;
    font-style: normal;
  }}
  @font-face {{
    font-family: 'LinLibertine';
    src: url(data:font/truetype;charset=utf-8;base64,{b64_i}) format('truetype');
    font-weight: normal;
    font-style: italic;
  }}
'''

# Diagram Geometry
W = 168
H = 62
R = 8

# Colors
PALETTE = {
    'source': {
        'bg': '#eefbf3',
        'border': '#16a34a',
        'border_w': '2.0',
        'title_color': '#14532d',
        'sub_color': '#166534',
        'badge_bg': '#ffffff',
        'badge_border': '#cbd5e1',
        'badge_text': '#334155',
    },
    'gate': {
        'bg': '#fef9ee',
        'border': '#d97706',
        'border_w': '2.0',
        'title_color': '#78350f',
        'sub_color': '#92400e',
    },
    'pool': {
        'bg': '#eff6ff',
        'border': '#2563eb',
        'border_w': '2.0',
        'title_color': '#1e40af',
        'sub_color': '#1d4ed8',
    },
    'trigger': {
        'bg': '#f0fdfa',
        'border': '#0891b2',
        'border_w': '2.0',
        'title_color': '#0e7490',
        'sub_color': '#0f766e',
    }
}

NODES = {
    # Top branch: Release Decision
    'ROUND_HH_Source': {
        'x': 40, 'y': 45, 'type': 'source',
        'title': 'ROUND_HH_Source', 'sub': 'deterministic source'
    },
    'ROUND_HI_Source': {
        'x': 40, 'y': 155, 'type': 'source',
        'title': 'ROUND_HI_Source', 'sub': 'deterministic source'
    },
    'DECIDE_REL_A': {
        'x': 310, 'y': 100, 'type': 'gate',
        'title': 'DECIDE_REL_A', 'sub': 'deterministic gate'
    },
    'KEEP_A_Trigger': {
        'x': 600, 'y': 45, 'type': 'trigger',
        'title': 'KEEP_A_Trigger', 'sub': '→ KEEP_A_Source'
    },
    'RELEASE_A_Trigger': {
        'x': 600, 'y': 155, 'type': 'trigger',
        'title': 'RELEASE_A_Trigger', 'sub': '→ RELEASE_A_Source'
    },

    # Bottom branch: Request Decision
    'ROUND_IH_Source': {
        'x': 40, 'y': 295, 'type': 'source',
        'title': 'ROUND_IH_Source', 'sub': 'deterministic source'
    },
    'ROUND_II_Source': {
        'x': 40, 'y': 405, 'type': 'source',
        'title': 'ROUND_II_Source', 'sub': 'deterministic source'
    },
    'DECIDE_REQ_A': {
        'x': 310, 'y': 350, 'type': 'gate',
        'title': 'DECIDE_REQ_A', 'sub': 'deterministic gate'
    },
    'IDLE_A_Trigger': {
        'x': 600, 'y': 295, 'type': 'trigger',
        'title': 'IDLE_A_Trigger', 'sub': '→ IDLE_A_Source'
    },
    'CHECK_A': {
        'x': 600, 'y': 405, 'type': 'pool',
        'title': 'CHECK_A', 'sub': 'pool: 0 [0–100]'
    },
    'ACQUIRE_A_Trigger': {
        'x': 890, 'y': 345, 'type': 'trigger',
        'title': 'ACQUIRE_A_Trigger', 'sub': '→ ACQUIRE_A_Source'
    },
    'BLOCKED_A_Trigger': {
        'x': 890, 'y': 455, 'type': 'trigger',
        'title': 'BLOCKED_A_Trigger', 'sub': '→ BLOCKED_A_Source'
    },
}

EDGES = [
    # Top branch
    {
        'src': 'ROUND_HH_Source', 'tgt': 'DECIDE_REL_A',
        'type': 'resource', 'label': '1', 'badge_w': 24,
        'badge_border': '#cbd5e1', 'badge_color': '#334155'
    },
    {
        'src': 'ROUND_HI_Source', 'tgt': 'DECIDE_REL_A',
        'type': 'resource', 'label': '1', 'badge_w': 24,
        'badge_border': '#cbd5e1', 'badge_color': '#334155'
    },
    {
        'src': 'DECIDE_REL_A', 'tgt': 'KEEP_A_Trigger',
        'type': 'prob', 'label': 'p = neg_rel', 'badge_w': 92,
        'badge_border': '#fca5a5', 'badge_color': '#b91c1c'
    },
    {
        'src': 'DECIDE_REL_A', 'tgt': 'RELEASE_A_Trigger',
        'type': 'prob', 'label': 'p = p_rel', 'badge_w': 76,
        'badge_border': '#fca5a5', 'badge_color': '#b91c1c'
    },

    # Bottom branch
    {
        'src': 'ROUND_IH_Source', 'tgt': 'DECIDE_REQ_A',
        'type': 'resource', 'label': '1', 'badge_w': 24,
        'badge_border': '#cbd5e1', 'badge_color': '#334155'
    },
    {
        'src': 'ROUND_II_Source', 'tgt': 'DECIDE_REQ_A',
        'type': 'resource', 'label': '1', 'badge_w': 24,
        'badge_border': '#cbd5e1', 'badge_color': '#334155'
    },
    {
        'src': 'DECIDE_REQ_A', 'tgt': 'IDLE_A_Trigger',
        'type': 'prob', 'label': 'p = neg_req', 'badge_w': 96,
        'badge_border': '#fca5a5', 'badge_color': '#b91c1c'
    },
    {
        'src': 'DECIDE_REQ_A', 'tgt': 'CHECK_A',
        'type': 'prob_res', 'label': 'p[1] = p_req', 'badge_w': 96,
        'badge_border': '#fca5a5', 'badge_color': '#b91c1c'
    },
    {
        'src': 'CHECK_A', 'tgt': 'ACQUIRE_A_Trigger',
        'type': 'cond', 'label': 'fx(res > 0)', 'badge_w': 90,
        'badge_border': '#7dd3fc', 'badge_color': '#0369a1'
    },
    {
        'src': 'CHECK_A', 'tgt': 'BLOCKED_A_Trigger',
        'type': 'cond', 'label': 'fx(res == 0)', 'badge_w': 96,
        'badge_border': '#7dd3fc', 'badge_color': '#0369a1'
    },
]

def render_svg():
    view_w = 1100
    view_h = 550

    svg = []
    svg.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {view_w} {view_h}" width="{view_w}" height="{view_h}" style="background-color: #ffffff;">')
    svg.append('  <defs>')
    svg.append(f'    <style type="text/css">{font_faces}    </style>')

    # Drop shadows & markers
    svg.append('''    <!-- Markers -->
    <marker id="arrow-gray" markerWidth="9" markerHeight="6" refX="8" refY="3" orient="auto">
      <polygon points="0 0, 9 3, 0 6" fill="#64748b"/>
    </marker>
    <marker id="arrow-red" markerWidth="9" markerHeight="6" refX="8" refY="3" orient="auto">
      <polygon points="0 0, 9 3, 0 6" fill="#dc2626"/>
    </marker>
    <marker id="arrow-blue" markerWidth="9" markerHeight="6" refX="8" refY="3" orient="auto">
      <polygon points="0 0, 9 3, 0 6" fill="#0284c7"/>
    </marker>
    <!-- Soft shadow -->
    <filter id="soft-shadow" x="-6%" y="-10%" width="115%" height="130%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#0f172a" flood-opacity="0.07"/>
    </filter>''')
    svg.append('  </defs>')

    # Branch containers (subtle background grouping)
    svg.append('  <!-- Branch Group Containers -->')
    svg.append('  <rect x="25" y="25" width="760" height="210" rx="12" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.2" stroke-dasharray="4 4"/>')
    svg.append('  <text x="40" y="40" font-family="LinLibertine" font-size="12" font-style="italic" fill="#64748b">(a) Решение об освобождении ресурса (Release decision)</text>')

    svg.append('  <rect x="25" y="265" width="1050" height="270" rx="12" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.2" stroke-dasharray="4 4"/>')
    svg.append('  <text x="40" y="280" font-family="LinLibertine" font-size="12" font-style="italic" fill="#64748b">(b) Решение о запросе ресурса (Request decision)</text>')

    # Draw Edges
    svg.append('  <!-- Edges -->')
    svg.append('  <g id="edges">')
    for e in EDGES:
        s = NODES[e['src']]
        t = NODES[e['tgt']]
        sx = s['x'] + W
        sy = s['y'] + H / 2
        tx = t['x']
        ty = t['y'] + H / 2

        dx = tx - sx
        c1x = sx + dx * 0.45
        c1y = sy
        c2x = tx - dx * 0.45
        c2y = ty

        path_d = f"M {sx:.1f} {sy:.1f} C {c1x:.1f} {c1y:.1f}, {c2x:.1f} {c2y:.1f}, {tx:.1f} {ty:.1f}"

        # Midpoint on cubic bezier at t=0.5
        t_param = 0.5
        mx = (1-t_param)**3 * sx + 3*(1-t_param)**2 * t_param * c1x + 3*(1-t_param) * t_param**2 * c2x + t_param**3 * tx
        my = (1-t_param)**3 * sy + 3*(1-t_param)**2 * t_param * c1y + 3*(1-t_param) * t_param**2 * c2y + t_param**3 * ty

        etype = e['type']
        if etype == 'resource':
            color = '#64748b'
            dash = ''
            marker = 'url(#arrow-gray)'
            lw = 2.0
        elif etype == 'prob':
            color = '#dc2626'
            dash = ' stroke-dasharray="6 4"'
            marker = 'url(#arrow-red)'
            lw = 2.2
        elif etype == 'prob_res':
            color = '#dc2626'
            dash = ''
            marker = 'url(#arrow-red)'
            lw = 2.2
        elif etype == 'cond':
            color = '#0284c7'
            dash = ' stroke-dasharray="6 4"'
            marker = 'url(#arrow-blue)'
            lw = 2.2

        svg.append(f'    <path d="{path_d}" fill="none" stroke="{color}" stroke-width="{lw}"{dash} marker-end="{marker}"/>')

        # Badge
        bw = e['badge_w']
        bh = 22
        svg.append(f'    <g transform="translate({mx:.1f}, {my:.1f})">')
        svg.append(f'      <rect x="{-bw/2:.1f}" y="{-bh/2:.1f}" width="{bw}" height="{bh}" rx="11" fill="#ffffff" stroke="{e["badge_border"]}" stroke-width="1.2"/>')
        svg.append(f'      <text x="0" y="4.5" text-anchor="middle" font-family="LinLibertine" font-size="12.5" font-weight="bold" fill="{e["badge_color"]}">{e["label"]}</text>')
        svg.append(f'    </g>')
    svg.append('  </g>')

    # Draw Nodes
    svg.append('  <!-- Nodes -->')
    svg.append('  <g id="nodes">')
    for nid, n in NODES.items():
        x = n['x']
        y = n['y']
        c = PALETTE[n['type']]

        svg.append(f'    <g id="{nid}">')
        svg.append(f'      <rect x="{x}" y="{y}" width="{W}" height="{H}" rx="{R}" ry="{R}" fill="{c["bg"]}" stroke="{c["border"]}" stroke-width="{c["border_w"]}" filter="url(#soft-shadow)"/>')
        # Title
        svg.append(f'      <text x="{x + W/2}" y="{y + 26}" text-anchor="middle" font-family="LinLibertine" font-size="13.5" font-weight="bold" fill="{c["title_color"]}">{n["title"]}</text>')
        # Subtitle
        svg.append(f'      <text x="{x + W/2}" y="{y + 46}" text-anchor="middle" font-family="LinLibertine" font-size="11" font-style="italic" fill="{c["sub_color"]}">{n["sub"]}</text>')
        svg.append('    </g>')
    svg.append('  </g>')

    svg.append('</svg>')
    return '\n'.join(svg)

os.makedirs('figures_simplified', exist_ok=True)
svg_content = render_svg()
with open('figures_simplified/fig2_vector_clean.svg', 'w', encoding='utf-8') as f:
    f.write(svg_content)
print("Saved figures_simplified/fig2_vector_clean.svg")
