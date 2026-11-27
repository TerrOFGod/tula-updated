import os
from svglib.svglib import svg2rlg
from reportlab.graphics import renderPDF

svg_dir = 'figures_svg'
files = [
    'fig1_player_b_sync',
    'fig2_player_a_decide',
    'fig3_coordinator_pools',
    'fig4_coordinator_simulation',
    'fig5_player_b_decide'
]

for f in files:
    svg_p = os.path.join(svg_dir, f"{f}.svg")
    pdf_p = os.path.join(svg_dir, f"{f}.pdf")
    drawing = svg2rlg(svg_p)
    if drawing:
        renderPDF.drawToFile(drawing, pdf_p)
        print(f"Generated {f}.pdf (size: {os.path.getsize(pdf_p)} bytes)")
    else:
        print(f"Failed to generate {f}.pdf")

print("All PDF versions generated.")
