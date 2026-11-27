"""
Script to create the architecture overview diagram with Linux Libertine font,
generating crisp, publication-quality SVG and PDF.
"""
import os
import shutil
import aspose.words as aw
import fitz

def create_svg():
    svg = '''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 541 336" width="541" height="336">
  <defs>
    <style>
      .box {
        fill: #F4F4F4;
        stroke: #333333;
        stroke-width: 1.2;
        stroke-linejoin: round;
        stroke-linecap: round;
      }
      .node-title {
        font-family: "Linux Libertine G", "Linux Libertine", "LinLibertine", serif;
        font-size: 11.5px;
        font-weight: bold;
        fill: #111111;
        text-anchor: middle;
        dominant-baseline: central;
      }
      .node-body {
        font-family: "Linux Libertine G", "Linux Libertine", "LinLibertine", serif;
        font-size: 8.5px;
        font-weight: normal;
        fill: #4A4A4A;
        text-anchor: middle;
        dominant-baseline: central;
      }
      .edge-label {
        font-family: "Linux Libertine G", "Linux Libertine", "LinLibertine", serif;
        font-size: 7.5px;
        font-weight: normal;
        fill: #555555;
        text-anchor: middle;
        dominant-baseline: central;
      }
      .flow-solid {
        stroke: #333333;
        stroke-width: 1.2;
        fill: none;
        stroke-linecap: square;
        stroke-linejoin: miter;
      }
      .flow-dashed {
        stroke: #555555;
        stroke-width: 1.1;
        stroke-dasharray: 4.5, 3.5;
        fill: none;
        stroke-linecap: square;
        stroke-linejoin: miter;
      }
    </style>

    <!-- Solid Arrowhead -->
    <marker id="arrow-solid" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 2 L 7 5 L 1 8 z" fill="#333333" />
    </marker>

    <!-- Dashed Arrowhead -->
    <marker id="arrow-dashed" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 2 L 7 5 L 1 8 z" fill="#555555" />
    </marker>
  </defs>

  <!-- Background -->
  <rect width="541" height="336" fill="#FFFFFF"/>

  <!-- ==================== CONNECTING EDGES ==================== -->

  <!-- (a) -> (b) Solid: START_ROUND_A -->
  <line x1="252" y1="57" x2="309" y2="57" class="flow-solid" marker-end="url(#arrow-solid)"/>
  <text x="280.5" y="50" class="edge-label">START_ROUND_A</text>

  <!-- (b) -> (a) Solid: A_HOLDING_POOL -->
  <line x1="309" y1="75" x2="252" y2="75" class="flow-solid" marker-end="url(#arrow-solid)"/>
  <text x="280.5" y="83" class="edge-label">A_HOLDING_POOL</text>

  <!-- (a) -> (d) Solid: START_ROUND_B -->
  <path d="M 150 107 L 150 157 L 413 157 L 413 212" class="flow-solid" marker-end="url(#arrow-solid)"/>
  <text x="282" y="151" class="edge-label">START_ROUND_B</text>

  <!-- (c) -> (a) Solid: Обновление пулов -->
  <line x1="113" y1="212" x2="113" y2="107" class="flow-solid" marker-end="url(#arrow-solid)"/>
  <text x="154" y="163" class="edge-label">Обновление пулов</text>

  <!-- (d) -> (c) Solid: B_HOLDING_POOL / SIG_B -->
  <line x1="309" y1="243" x2="252" y2="243" class="flow-solid" marker-end="url(#arrow-solid)"/>
  <text x="280.5" y="236" class="edge-label">B_HOLDING_POOL / SIG_B</text>

  <!-- (b) -> (c) Dashed: SIG_ACQUIRE/RELEASE_A -->
  <path d="M 463 107 L 463 178 L 186 178 L 186 212" class="flow-dashed" marker-end="url(#arrow-dashed)"/>
  <text x="330" y="172" class="edge-label">SIG_ACQUIRE/RELEASE_A</text>

  <!-- (d) -> (a) Dashed Loop: END_ROUND -> CHECK_TRIALS (замыкание цикла) -->
  <path d="M 413 293 L 413 313 L 37 313 L 37 66 L 48 66" class="flow-dashed" marker-end="url(#arrow-dashed)"/>
  <g transform="translate(44, 185) rotate(-90)">
    <text x="0" y="0" class="edge-label">END_ROUND -&gt; CHECK_TRIALS (замыкание цикла)</text>
  </g>


  <!-- ==================== BOXES & TEXT ==================== -->

  <!-- Box (a): Центральная механика -->
  <g id="box-a">
    <rect x="48" y="26" width="204" height="81" rx="7" ry="7" class="box"/>
    <text x="150" y="45" class="node-title">(a) Центральная механика</text>
    <text x="150" y="62" class="node-body">RESOURCE_POOL · A/B_HOLDING_POOL</text>
    <text x="150" y="76" class="node-body">CHECK_TRIALS · CHECK_POOL</text>
    <text x="150" y="90" class="node-body">session_complete · resource_exhausted</text>
  </g>

  <!-- Box (b): Логика Агента А -->
  <g id="box-b">
    <rect x="309" y="26" width="205" height="81" rx="7" ry="7" class="box"/>
    <text x="411.5" y="45" class="node-title">(b) Логика Агента А</text>
    <text x="411.5" y="62" class="node-body">DECIDE_REQ/REL_A · CHECK_A</text>
    <text x="411.5" y="76" class="node-body">ROUND_HH/HI/IH/II -&gt; исходы A</text>
    <text x="411.5" y="90" class="node-body">ACQUIRE/BLOCKED/KEEP/RELEASE_A</text>
  </g>

  <!-- Box (c): Сигнальное взаимодействие -->
  <g id="box-c">
    <rect x="48" y="212" width="204" height="81" rx="7" ry="7" class="box"/>
    <text x="150" y="231" class="node-title">(c) Сигнальное взаимодействие</text>
    <text x="150" y="248" class="node-body">SIG_ACQUIRE/RELEASE_A/B</text>
    <text x="150" y="262" class="node-body">IDLE/BLOCKED/ACQUIRE Triggers</text>
    <text x="150" y="276" class="node-body">-&gt; обновление пулов (a)</text>
  </g>

  <!-- Box (d): Логика Агента B -->
  <g id="box-d">
    <rect x="309" y="212" width="205" height="81" rx="7" ry="7" class="box"/>
    <text x="411.5" y="231" class="node-title">(d) Логика Агента B</text>
    <text x="411.5" y="248" class="node-body">DECIDE_REQ/REL_B · CHECK_B</text>
    <text x="411.5" y="262" class="node-body">END_ROUND_Source · END_ROUND_Trigger</text>
    <text x="411.5" y="276" class="node-body">ACQUIRE/BLOCKED/KEEP/RELEASE_B</text>
  </g>

</svg>
'''
    return svg

def build_pdf_from_svg(svg_path, out_pdf_path):
    doc = aw.Document()
    builder = aw.DocumentBuilder(doc)

    section = doc.first_section
    ps = section.page_setup
    ps.top_margin = 0
    ps.bottom_margin = 0
    ps.left_margin = 0
    ps.right_margin = 0

    shape = builder.insert_image(svg_path)
    ps.page_width = shape.width
    ps.page_height = shape.height

    temp_pdf = out_pdf_path + ".tmp.pdf"
    doc.save(temp_pdf)

    # Crop tightly with fitz
    doc_fitz = fitz.open(temp_pdf)
    page = doc_fitz[0]

    pix = page.get_pixmap(dpi=300)
    from PIL import Image
    import numpy as np
    arr = np.array(Image.frombytes('RGB', [pix.width, pix.height], pix.samples).convert('L'))
    dark_y, dark_x = np.where(arr < 250)

    scale = 72.0 / 300.0
    pad = 6.0 # 6 pt margin
    x0 = dark_x.min() * scale - pad
    y0 = dark_y.min() * scale - pad
    x1 = dark_x.max() * scale + pad
    y1 = dark_y.max() * scale + pad

    crop_rect = fitz.Rect(x0, y0, x1, y1)
    page.set_cropbox(crop_rect)
    page.set_mediabox(crop_rect)

    doc_fitz.save(out_pdf_path)
    doc_fitz.close()
    
    if os.path.exists(temp_pdf):
        os.remove(temp_pdf)

if __name__ == '__main__':
    svg_content = create_svg()
    
    svg_out = r'd:\VTTrofimchuk\other\tula-updated\architecture_libertine.svg'
    with open(svg_out, 'w', encoding='utf-8') as f:
        f.write(svg_content)
    print(f'Saved SVG to {svg_out}')

    pdf_out = r'd:\VTTrofimchuk\other\tula-updated\architecture_libertine.pdf'
    build_pdf_from_svg(svg_out, pdf_out)
    print(f'Saved PDF to {pdf_out}')

    # Copy to figures_publication and brain artifact dir
    extra_paths = [
        (r'd:\VTTrofimchuk\other\tula-updated\figures_publication\architecture_libertine.svg',
         r'd:\VTTrofimchuk\other\tula-updated\figures_publication\architecture_libertine.pdf'),
        (r'C:\Users\VseTTrofimchuk\.gemini\antigravity\brain\82c49291-0889-46f9-ad4c-c7a0dd1b70d9\architecture_libertine.svg',
         r'C:\Users\VseTTrofimchuk\.gemini\antigravity\brain\82c49291-0889-46f9-ad4c-c7a0dd1b70d9\architecture_libertine.pdf')
    ]
    for s_dst, p_dst in extra_paths:
        os.makedirs(os.path.dirname(s_dst), exist_ok=True)
        shutil.copyfile(svg_out, s_dst)
        shutil.copyfile(pdf_out, p_dst)
        print(f'Copied to {s_dst} and {p_dst}')

    # Render preview PNG (300 DPI)
    doc_fitz = fitz.open(pdf_out)
    pix = doc_fitz[0].get_pixmap(dpi=300)
    prev_png = r'd:\VTTrofimchuk\other\tula-updated\figures_publication\architecture_libertine_preview.png'
    pix.save(prev_png)
    shutil.copyfile(prev_png, r'C:\Users\VseTTrofimchuk\.gemini\antigravity\brain\82c49291-0889-46f9-ad4c-c7a0dd1b70d9\architecture_libertine_preview.png')
    doc_fitz.close()
    print('Generated 300 DPI preview PNG.')
