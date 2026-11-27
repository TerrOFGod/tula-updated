import re
import json

with open('figures_svg/fig5_player_b_decide.svg', 'r', encoding='utf-8') as f:
    text = f.read()

print("SVG length:", len(text))
# Extract all rects with coordinates and their text
node_blocks = re.findall(r'<g class="node node-([^"]+)" id="node-([^"]+)">(.*?)</g>', text, re.DOTALL)
print(f"Total nodes in fig5 SVG: {len(node_blocks)}")
for ntype, nid, content in node_blocks:
    rect = re.search(r'<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"', content)
    texts = re.findall(r'<text[^>]*>([^<]+)</text>', content)
    rx = float(rect.group(1)) if rect else 0
    ry = float(rect.group(2)) if rect else 0
    print(f"  {nid[:10]} | type={ntype:13} | pos=({rx:7.1f}, {ry:7.1f}) | texts={texts}")

# Also extract edges
edges = re.findall(r'<path d="([^"]+)" fill="none" stroke="([^"]+)" stroke-width="([^"]+)"([^>]*)/>', text)
print(f"\nTotal edges in fig5 SVG: {len(edges)}")
