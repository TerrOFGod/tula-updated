"""
Script to generate publication-quality SVG and PDF for the flowchart diagram
with:
1. i <= N replaced by the exact Russian-typography slanted inequality i ⩽ N.
2. W rendered in regular mathematical script (NOT bold).
3. No raw LaTeX command strings like \\textbf.
4. Tight bounding box cropped for publication.
"""
import os
import shutil
import numpy as np
from PIL import Image, ImageFont, ImageDraw
import aspose.words as aw
import fitz

def create_corrected_png():
    im = Image.open(r'C:/Users/VseTTrofimchuk/.gemini/antigravity/brain/82c49291-0889-46f9-ad4c-c7a0dd1b70d9/.user_uploaded/media_1794302098098_c03d21a7.png').convert('RGB')
    arr = np.array(im)
    
    # Clear old \le: rows 380 to 395, cols 181 to 194
    arr[380:395, 181:194] = [255, 255, 255]
    
    # Render \u2A7D with 8x supersampling for ultra smooth antialiasing
    scale = 8
    patch = Image.new('L', (20 * scale, 20 * scale), 255)
    draw = ImageDraw.Draw(patch)
    font = ImageFont.truetype('C:/Windows/Fonts/DejaVuMathTeXGyre.ttf', 13 * scale)
    draw.text((2 * scale, 1 * scale), '\u2a7d', fill=0, font=font)
    patch_small = patch.resize((20, 20), Image.Resampling.LANCZOS)
    patch_arr = np.array(patch_small)
    
    r_idx, c_idx = np.where(patch_arr < 250)
    glyph_crop = patch_arr[r_idx.min():r_idx.max()+1, c_idx.min():c_idx.max()+1]
    gh, gw = glyph_crop.shape
    
    target_y = 382
    target_x = 182
    for y in range(gh):
        for x in range(gw):
            v = glyph_crop[y, x]
            if v < 255:
                arr[target_y + y, target_x + x] = [v, v, v]
                
    corrected = Image.fromarray(arr)
    return corrected

def create_pure_vector_svg():
    # Exact transformed path for uni2A7D (slant <=):
    # Subpath 1: top arm, apex, bottom arm of <
    # Subpath 2: parallel slanted bar below bottom arm
    slant_path = "M 4.76 2.56 L -4.76 -0.79 L -4.76 -1.99 L 4.76 -5.37 L 4.76 -4.09 L -2.86 -1.40 L 4.76 1.29 Z M 4.76 5.37 L -4.66 2.04 L -4.66 0.77 L 4.76 4.09 Z"
    
    svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 490 776" width="490" height="776">
  <defs>
    <style>
      .node-text {{
        font-family: "Times New Roman", "Computer Modern", "Latin Modern Roman", serif;
        font-size: 11px;
        fill: #000000;
        text-anchor: middle;
        dominant-baseline: central;
      }}
      .node-title {{
        font-family: "Times New Roman", "Computer Modern", "Latin Modern Roman", serif;
        font-size: 11px;
        font-weight: bold;
        fill: #000000;
      }}
      .math-italic {{
        font-family: "Times New Roman", "Computer Modern", "Latin Modern Roman", serif;
        font-style: italic;
        font-weight: normal;
      }}
      .label-text {{
        font-family: "Times New Roman", "Computer Modern", "Latin Modern Roman", serif;
        font-size: 9.5px;
        fill: #000000;
      }}
      .flow-line {{
        stroke: #000000;
        stroke-width: 1.2;
        fill: none;
        stroke-linecap: square;
        stroke-linejoin: miter;
      }}
      .box {{
        stroke: #000000;
        stroke-width: 1.2;
        stroke-linecap: square;
        stroke-linejoin: round;
      }}
    </style>
    
    <!-- Crisp sharp arrowhead matching LaTeX TikZ style -->
    <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 1 2 L 7 5 L 1 8 z" fill="#000000" />
    </marker>
  </defs>

  <!-- Background Canvas -->
  <rect width="490" height="776" fill="#FFFFFF"/>

  <!-- ==================== FLOWCHART CONNECTING ARROWS ==================== -->
  
  <!-- Box 1 -> Box 2 -->
  <line x1="194" y1="45" x2="194" y2="59" class="flow-line" marker-end="url(#arrow)"/>

  <!-- Box 2 -> Box 3 -->
  <line x1="194" y1="90" x2="194" y2="104" class="flow-line" marker-end="url(#arrow)"/>

  <!-- Box 3 -> Diamond 1 -->
  <line x1="194" y1="156" x2="194" y2="172" class="flow-line" marker-end="url(#arrow)"/>

  <!-- Diamond 1 -> Error Box (Right: "нет") -->
  <line x1="265" y1="206" x2="291" y2="206" class="flow-line" marker-end="url(#arrow)"/>
  <text x="277" y="200" class="label-text" text-anchor="middle">нет</text>

  <!-- Diamond 1 -> Box 5 (Down: "да") -->
  <line x1="194" y1="240" x2="194" y2="259" class="flow-line" marker-end="url(#arrow)"/>
  <text x="187" y="251" class="label-text" text-anchor="end">да</text>

  <!-- Box 5 -> Box 6 -->
  <line x1="194" y1="295" x2="194" y2="310" class="flow-line" marker-end="url(#arrow)"/>

  <!-- Box 6 -> Diamond 2 -->
  <line x1="194" y1="340" x2="194" y2="355" class="flow-line" marker-end="url(#arrow)"/>

  <!-- Diamond 2 -> Box 8 (Down: "да") -->
  <line x1="194" y1="420" x2="194" y2="438" class="flow-line" marker-end="url(#arrow)"/>
  <text x="187" y="430" class="label-text" text-anchor="end">да</text>

  <!-- Diamond 2 -> Box 11 (Right: "нет" bypass route) -->
  <path d="M 265 387.5 L 434 387.5 L 434 692.5 L 283 692.5" class="flow-line" marker-end="url(#arrow)"/>
  <text x="355" y="381" class="label-text" text-anchor="middle">нет</text>

  <!-- Box 8 -> Diamond 3 -->
  <line x1="194" y1="474" x2="194" y2="488" class="flow-line" marker-end="url(#arrow)"/>

  <!-- Diamond 3 -> Box Xi=1 (Right: "V_W") -->
  <line x1="265" y1="520" x2="331" y2="520" class="flow-line" marker-end="url(#arrow)"/>
  <text x="298" y="514" class="label-text" text-anchor="middle"><tspan class="math-italic">V</tspan><tspan class="math-italic" font-size="8px" dy="2">W</tspan></text>

  <!-- Diamond 3 -> Box Xi=0 (Down: "нет") -->
  <line x1="194" y1="552" x2="194" y2="574" class="flow-line" marker-end="url(#arrow)"/>
  <text x="187" y="565" class="label-text" text-anchor="end">нет</text>

  <!-- Box Xi=1 -> Box 10 right edge -->
  <path d="M 370 538 L 370 642.5 L 283 642.5" class="flow-line" marker-end="url(#arrow)"/>

  <!-- Box Xi=0 -> Box 10 top center -->
  <line x1="194" y1="605" x2="194" y2="627" class="flow-line" marker-end="url(#arrow)"/>

  <!-- Box 10 left edge -> Diamond 2 left apex (Loopback) -->
  <path d="M 105 642.5 L 66 642.5 L 66 387.5 L 123 387.5" class="flow-line" marker-end="url(#arrow)"/>

  <!-- Box 11 -> Box 12 -->
  <line x1="194" y1="708" x2="194" y2="723" class="flow-line" marker-end="url(#arrow)"/>


  <!-- ==================== FLOWCHART NODES ==================== -->

  <!-- Node 1: Вход: W, delta, varepsilon (W is regular math script, NOT bold) -->
  <g id="node1">
    <rect x="105" y="14" width="178" height="31" rx="4" ry="4" fill="#ECECEC" class="box"/>
    <text x="194" y="30" class="node-text">
      <tspan>Вход: </tspan><tspan class="math-italic">𝒲</tspan><tspan>, </tspan><tspan class="math-italic">δ</tspan><tspan>, </tspan><tspan class="math-italic">ε</tspan>
    </text>
  </g>

  <!-- Node 2: N <- ceil(ln(2/delta)/(2 varepsilon^2)) -->
  <g id="node2">
    <rect x="105" y="59" width="178" height="31" rx="4" ry="4" fill="#FFFFFF" class="box"/>
    <text x="194" y="75" class="node-text">
      <tspan class="math-italic">N</tspan><tspan> ← ⌈ln(2/</tspan><tspan class="math-italic">δ</tspan><tspan>)/(2</tspan><tspan class="math-italic">ε</tspan><tspan font-size="8.5px" dy="-4">2</tspan><tspan dy="4">)⌉</tspan>
    </text>
  </g>

  <!-- Node 3: Шаг 1. Валидация W: SOURCE, END, нормировка, V_W (W is NOT bold) -->
  <g id="node3">
    <rect x="105" y="104" width="178" height="52" rx="4" ry="4" fill="#FFFFFF" class="box"/>
    <text x="194" y="118" class="node-text">
      <tspan class="node-title">Шаг 1.</tspan><tspan> Валидация </tspan><tspan class="math-italic">𝒲</tspan><tspan>:</tspan>
    </text>
    <text x="194" y="132" class="node-text">
      <tspan>SOURCE, END,</tspan>
    </text>
    <text x="194" y="146" class="node-text">
      <tspan>нормировка, </tspan><tspan class="math-italic">V</tspan><tspan class="math-italic" font-size="8.5px" dy="2.5">W</tspan>
    </text>
  </g>

  <!-- Decision Node 4: Корректен? -->
  <g id="node4">
    <polygon points="194,172 265,206 194,240 123,206" fill="#FFFFFF" class="box"/>
    <text x="194" y="206" class="node-text">Корректен?</text>
  </g>

  <!-- Node 4-Error: Ошибка -->
  <g id="node4-error">
    <rect x="291" y="191" width="78" height="31" rx="4" ry="4" fill="#FFE6E6" class="box"/>
    <text x="330" y="207" class="node-text">Ошибка</text>
  </g>

  <!-- Node 5: Шаг 2. CDF-массивы рёбер -->
  <g id="node5">
    <rect x="105" y="259" width="178" height="36" rx="4" ry="4" fill="#FFFFFF" class="box"/>
    <text x="194" y="272" class="node-text">
      <tspan class="node-title">Шаг 2.</tspan><tspan> CDF-</tspan>
    </text>
    <text x="194" y="286" class="node-text">
      <tspan>массивы рёбер</tspan>
    </text>
  </g>

  <!-- Node 6: i <- 1 -->
  <g id="node6">
    <rect x="105" y="310" width="178" height="30" rx="4" ry="4" fill="#FFFFFF" class="box"/>
    <text x="194" y="325" class="node-text">
      <tspan class="math-italic">i</tspan><tspan> ← 1</tspan>
    </text>
  </g>

  <!-- Decision Node 7: i ⩽ N? (EXACT SLANTED RUSSIAN-TYPOGRAPHY INEQUALITY ⩽) -->
  <g id="node7">
    <polygon points="194,355 265,387.5 194,420 123,387.5" fill="#FFFFFF" class="box"/>
    <g transform="translate(194, 387.5)">
      <!-- i -->
      <text x="-15" y="3.5" class="math-italic" font-size="11.5">i</text>
      <!-- Slanted inequality sign ⩽ (uni2A7D) rendered with exact geometric outline -->
      <path d="{slant_path}" fill="#000000" transform="translate(0, 0.5)"/>
      <!-- N -->
      <text x="11" y="3.5" class="math-italic" font-size="11.5">N</text>
      <!-- ? -->
      <text x="21" y="3" class="node-text" font-size="11.5">?</text>
    </g>
  </g>

  <!-- Node 8: Шаг 3. Блуждание из SOURCE по CDF -->
  <g id="node8">
    <rect x="105" y="438" width="178" height="36" rx="4" ry="4" fill="#FFFFFF" class="box"/>
    <text x="194" y="451" class="node-text">
      <tspan class="node-title">Шаг 3.</tspan><tspan> Блуждание</tspan>
    </text>
    <text x="194" y="465" class="node-text">
      <tspan>из SOURCE по CDF</tspan>
    </text>
  </g>

  <!-- Decision Node 9: V_W или > K шагов? -->
  <g id="node9">
    <polygon points="194,488 265,520 194,552 123,520" fill="#FFFFFF" class="box"/>
    <text x="194" y="513" class="node-text">
      <tspan class="math-italic">V</tspan><tspan class="math-italic" font-size="8.5px" dy="2.5">W</tspan><tspan dy="-2.5"> или</tspan>
    </text>
    <text x="194" y="528" class="node-text">
      <tspan>&gt; </tspan><tspan class="math-italic">K</tspan><tspan> шагов?</tspan>
    </text>
  </g>

  <!-- Node 9-Xi1: X_i = 1 -->
  <g id="node9-xi1">
    <rect x="331" y="507" width="78" height="31" rx="4" ry="4" fill="#FFF2E6" class="box"/>
    <text x="370" y="523" class="node-text">
      <tspan class="math-italic">X</tspan><tspan class="math-italic" font-size="8.5px" dy="2.5">i</tspan><tspan dy="-2.5"> = 1</tspan>
    </text>
  </g>

  <!-- Node 9-Xi0: X_i = 0 -->
  <g id="node9-xi0">
    <rect x="155" y="574" width="78" height="31" rx="4" ry="4" fill="#E6FFE6" class="box"/>
    <text x="194" y="590" class="node-text">
      <tspan class="math-italic">X</tspan><tspan class="math-italic" font-size="8.5px" dy="2.5">i</tspan><tspan dy="-2.5"> = 0</tspan>
    </text>
  </g>

  <!-- Node 10: i <- i + 1 -->
  <g id="node10">
    <rect x="105" y="627" width="178" height="31" rx="4" ry="4" fill="#FFFFFF" class="box"/>
    <text x="194" y="643" class="node-text">
      <tspan class="math-italic">i</tspan><tspan> ← </tspan><tspan class="math-italic">i</tspan><tspan> + 1</tspan>
    </text>
  </g>

  <!-- Node 11: Шаг 4. p_hat_N, freq(v), топ-K -->
  <g id="node11">
    <rect x="105" y="677" width="178" height="31" rx="4" ry="4" fill="#FFFFFF" class="box"/>
    <text x="194" y="693" class="node-text">
      <tspan class="node-title">Шаг 4.</tspan><tspan> <tspan class="math-italic">p̂</tspan><tspan class="math-italic" font-size="8.5px" dy="2.5">N</tspan><tspan dy="-2.5">, freq(</tspan><tspan class="math-italic">v</tspan><tspan>), топ-</tspan><tspan class="math-italic">K</tspan></tspan>
    </text>
  </g>

  <!-- Node 12: Выход: визуализация в Tula -->
  <g id="node12">
    <rect x="105" y="723" width="178" height="35" rx="4" ry="4" fill="#ECECEC" class="box"/>
    <text x="194" y="736" class="node-text">
      <tspan>Выход: визуа-</tspan>
    </text>
    <text x="194" y="750" class="node-text">
      <tspan>лизация в Tula</tspan>
    </text>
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

    # Crop with tight bounding box using fitz
    doc_fitz = fitz.open(temp_pdf)
    page = doc_fitz[0]

    pix = page.get_pixmap(dpi=300)
    arr = np.array(Image.frombytes('RGB', [pix.width, pix.height], pix.samples).convert('L'))
    dark_y, dark_x = np.where(arr < 250)

    scale = 72.0 / 300.0
    pad = 6.0 # 6 pt padding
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
    # 1. Generate clean vector SVG
    vector_svg = create_pure_vector_svg()
    svg_paths = [
        r'd:\VTTrofimchuk\other\tula-updated\flowchart_algorithm.svg',
        r'd:\VTTrofimchuk\other\tula-updated\flowchart_algorithm_exact.svg',
        r'd:\VTTrofimchuk\other\tula-updated\figures_publication\flowchart_algorithm.svg',
        r'd:\VTTrofimchuk\other\tula-updated\figures_publication\flowchart_algorithm_exact.svg',
        r'C:\Users\VseTTrofimchuk\.gemini\antigravity\brain\82c49291-0889-46f9-ad4c-c7a0dd1b70d9\flowchart_algorithm.svg',
        r'C:\Users\VseTTrofimchuk\.gemini\antigravity\brain\82c49291-0889-46f9-ad4c-c7a0dd1b70d9\flowchart_algorithm_exact.svg'
    ]
    for p in svg_paths:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, 'w', encoding='utf-8') as f:
            f.write(vector_svg)
        print(f'Saved SVG to {p}')

    # 2. Convert to crisp, tight vector PDF
    primary_pdf = r'd:\VTTrofimchuk\other\tula-updated\flowchart_algorithm_exact.pdf'
    build_pdf_from_svg(svg_paths[0], primary_pdf)
    print(f'Successfully built {primary_pdf}')

    # 3. Distribute PDF to all targets
    pdf_targets = [
        r'd:\VTTrofimchuk\other\tula-updated\flowchart_algorithm.pdf',
        r'd:\VTTrofimchuk\other\tula-updated\figures_publication\flowchart_algorithm_exact.pdf',
        r'd:\VTTrofimchuk\other\tula-updated\figures_publication\flowchart_algorithm.pdf',
        r'C:\Users\VseTTrofimchuk\.gemini\antigravity\brain\82c49291-0889-46f9-ad4c-c7a0dd1b70d9\flowchart_algorithm_exact.pdf',
        r'C:\Users\VseTTrofimchuk\.gemini\antigravity\brain\82c49291-0889-46f9-ad4c-c7a0dd1b70d9\flowchart_algorithm.pdf'
    ]
    for t in pdf_targets:
        os.makedirs(os.path.dirname(t), exist_ok=True)
        shutil.copyfile(primary_pdf, t)
        print(f'Copied PDF to {t}')

    # 4. Generate high-res preview PNG (300 DPI)
    doc_fitz = fitz.open(primary_pdf)
    pix = doc_fitz[0].get_pixmap(dpi=300)
    preview_path = r'd:\VTTrofimchuk\other\tula-updated\figures_publication\flowchart_algorithm_preview.png'
    pix.save(preview_path)
    shutil.copyfile(preview_path, r'C:\Users\VseTTrofimchuk\.gemini\antigravity\brain\82c49291-0889-46f9-ad4c-c7a0dd1b70d9\flowchart_algorithm_preview.png')
    doc_fitz.close()
    print('Generated 300 DPI preview PNG.')
