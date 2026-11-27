import os
import sys
import shutil
import matplotlib
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Polygon
import fitz

# Configure matplotlib for publication PDF
matplotlib.rcParams['pdf.fonttype'] = 42 # embed TrueType fonts
matplotlib.rcParams['ps.fonttype'] = 42
matplotlib.rcParams['font.family'] = 'serif'
matplotlib.rcParams['font.serif'] = ['Times New Roman', 'DejaVu Serif', 'Liberation Serif']
matplotlib.rcParams['mathtext.fontset'] = 'cm'

# Canvas size: width ~ 4.9 inches, height ~ 7.76 inches
fig, ax = plt.subplots(figsize=(4.9, 7.76), dpi=300)
ax.set_xlim(0, 490)
ax.set_ylim(0, 776)
ax.set_facecolor('#ffffff')
fig.patch.set_facecolor('#ffffff')
plt.subplots_adjust(left=0, right=1, top=1, bottom=0)
ax.axis('off')

RADIUS = 4.0

def draw_round_box(x, y, w, h, fill_col, rad=RADIUS):
    box = FancyBboxPatch(
        (x, y), w, h,
        boxstyle=f"round,pad=0,rounding_size={rad}",
        facecolor=fill_col,
        edgecolor='#000000',
        linewidth=1.2,
        zorder=2
    )
    ax.add_patch(box)

def draw_diamond(cx, cy, hw, hh, fill_col='#ffffff'):
    pts = [
        (cx, cy + hh),
        (cx + hw, cy),
        (cx, cy - hh),
        (cx - hw, cy)
    ]
    poly = Polygon(pts, facecolor=fill_col, edgecolor='#000000', linewidth=1.2, zorder=2)
    ax.add_patch(poly)

def draw_arrow(x1, y1, x2, y2):
    arrow = FancyArrowPatch(
        (x1, y1), (x2, y2),
        arrowstyle="-|>",
        mutation_scale=10,
        color='#000000',
        linewidth=1.2,
        zorder=1
    )
    ax.add_patch(arrow)

def draw_polyline_arrow(pts):
    for i in range(len(pts) - 2):
        ax.plot([pts[i][0], pts[i+1][0]], [pts[i][1], pts[i+1][1]], color='#000000', linewidth=1.2, zorder=1)
    draw_arrow(pts[-2][0], pts[-2][1], pts[-1][0], pts[-1][1])

# ==================== DRAW ARROWS & CONNECTORS ====================

# Box 1 -> Box 2
draw_arrow(194, 731, 194, 717)

# Box 2 -> Box 3
draw_arrow(194, 686, 194, 672)

# Box 3 -> Diamond 1
draw_arrow(194, 620, 194, 604)

# Diamond 1 -> Error Box (Right: "нет")
draw_arrow(265, 570, 291, 570)
ax.text(278, 576, 'нет', fontsize=9.5, ha='center', va='bottom', color='#000000')

# Diamond 1 -> Box 5 (Down: "да")
draw_arrow(194, 536, 194, 517)
ax.text(187, 525, 'да', fontsize=9.5, ha='right', va='center', color='#000000')

# Box 5 -> Box 6
draw_arrow(194, 481, 194, 466)

# Box 6 -> Diamond 2
draw_arrow(194, 436, 194, 421)

# Diamond 2 -> Box 8 (Down: "да")
draw_arrow(194, 356, 194, 338)
ax.text(187, 346, 'да', fontsize=9.5, ha='right', va='center', color='#000000')

# Diamond 2 -> Box 11 (Right: "нет" bypass route)
draw_polyline_arrow([(265, 388.5), (434, 388.5), (434, 83.5), (283, 83.5)])
ax.text(355, 394.5, 'нет', fontsize=9.5, ha='center', va='bottom', color='#000000')

# Box 8 -> Diamond 3
draw_arrow(194, 302, 194, 288)

# Diamond 3 -> Box Xi=1 (Right: "V_W")
draw_arrow(265, 256, 331, 256)
ax.text(298, 262, r'$V_W$', fontsize=9.5, ha='center', va='bottom', color='#000000')

# Diamond 3 -> Box Xi=0 (Down: "нет")
draw_arrow(194, 224, 194, 202)
ax.text(187, 211, 'нет', fontsize=9.5, ha='right', va='center', color='#000000')

# Box Xi=1 -> Box 10 right edge
draw_polyline_arrow([(370, 238), (370, 133.5), (283, 133.5)])

# Box Xi=0 -> Box 10 top center
draw_arrow(194, 171, 194, 149)

# Box 10 left edge -> Diamond 2 left apex (Loopback)
draw_polyline_arrow([(105, 133.5), (66, 133.5), (66, 388.5), (123, 388.5)])

# Box 11 -> Box 12
draw_arrow(194, 68, 194, 53)


# ==================== DRAW BOXES & LABELS ====================

# 1. Box 1: Вход: \mathcal{W}, \delta, \varepsilon
draw_round_box(105, 731, 178, 31, '#ECECEC')
ax.text(194, 746.5, r'Вход: $\mathcal{W}$, $\delta$, $\varepsilon$', fontsize=11, ha='center', va='center')

# 2. Box 2: N <- ceil(ln(2/delta)/(2 varepsilon^2))
draw_round_box(105, 686, 178, 31, '#FFFFFF')
ax.text(194, 701.5, r'$N \leftarrow \lceil \ln(2/\delta)/(2\varepsilon^2) \rceil$', fontsize=11, ha='center', va='center')

# 3. Box 3: Шаг 1. Валидация W: SOURCE, END, нормировка, V_W
draw_round_box(105, 620, 178, 52, '#FFFFFF')
ax.text(194, 658, r'\textbf{Шаг 1.} Валидация $\mathcal{W}$:', fontsize=10.5, ha='center', va='center')
ax.text(194, 644, r'$\mathrm{SOURCE}$, $\mathrm{END}$,', fontsize=10.5, ha='center', va='center')
ax.text(194, 630, r'нормировка, $V_W$', fontsize=10.5, ha='center', va='center')

# 4. Diamond 1: Корректен?
draw_diamond(194, 570, 71, 34, '#FFFFFF')
ax.text(194, 570, 'Корректен?', fontsize=11, ha='center', va='center')

# Error Box: Ошибка
draw_round_box(291, 554, 78, 31, '#FFE6E6')
ax.text(330, 569.5, 'Ошибка', fontsize=11, ha='center', va='center')

# 5. Box 5: Шаг 2. CDF- массивы рёбер
draw_round_box(105, 481, 178, 36, '#FFFFFF')
ax.text(194, 505, r'\textbf{Шаг 2.} $\mathrm{CDF}$-', fontsize=10.5, ha='center', va='center')
ax.text(194, 491, 'массивы рёбер', fontsize=10.5, ha='center', va='center')

# 6. Box 6: i <- 1
draw_round_box(105, 436, 178, 30, '#FFFFFF')
ax.text(194, 451, r'$i \leftarrow 1$', fontsize=11, ha='center', va='center')

# 7. Diamond 2: i \leqslant N? (REPLACED \le WITH \leqslant)
draw_diamond(194, 388.5, 71, 32.5, '#FFFFFF')
ax.text(194, 388.5, r'$i \leqslant N?$', fontsize=11.5, ha='center', va='center')

# 8. Box 8: Шаг 3. Блуждание из SOURCE по CDF
draw_round_box(105, 302, 178, 36, '#FFFFFF')
ax.text(194, 326, r'\textbf{Шаг 3.} Блуждание', fontsize=10.5, ha='center', va='center')
ax.text(194, 312, r'из $\mathrm{SOURCE}$ по $\mathrm{CDF}$', fontsize=10.5, ha='center', va='center')

# 9. Diamond 3: V_W или > K шагов?
draw_diamond(194, 256, 71, 32, '#FFFFFF')
ax.text(194, 264, r'$V_W$ или', fontsize=10.5, ha='center', va='center')
ax.text(194, 248, r'$> K$ шагов?', fontsize=10.5, ha='center', va='center')

# Box Xi=1: X_i = 1
draw_round_box(331, 238, 78, 31, '#FFF2E6')
ax.text(370, 253.5, r'$X_i = 1$', fontsize=11, ha='center', va='center')

# Box Xi=0: X_i = 0
draw_round_box(155, 171, 78, 31, '#E6FFE6')
ax.text(194, 186.5, r'$X_i = 0$', fontsize=11, ha='center', va='center')

# 10. Box 10: i <- i + 1
draw_round_box(105, 118, 178, 31, '#FFFFFF')
ax.text(194, 133.5, r'$i \leftarrow i + 1$', fontsize=11, ha='center', va='center')

# 11. Box 11: Шаг 4. p_hat_N, freq(v), топ-K
draw_round_box(105, 68, 178, 31, '#FFFFFF')
ax.text(194, 83.5, r'\textbf{Шаг 4.} $\hat{p}_N$, $\mathrm{freq}(v)$, топ-$K$', fontsize=10.5, ha='center', va='center')

# 12. Box 12: Выход: визуализация в Tula
draw_round_box(105, 18, 178, 35, '#ECECEC')
ax.text(194, 41, 'Выход: визуа-', fontsize=10.5, ha='center', va='center')
ax.text(194, 27, 'лизация в Tula', fontsize=10.5, ha='center', va='center')


# Save outputs with tight bounding box for LaTeX
pdf_files = [
    r'd:\VTTrofimchuk\other\tula-updated\flowchart_algorithm_exact.pdf',
    r'd:\VTTrofimchuk\other\tula-updated\flowchart_algorithm.pdf',
    r'd:\VTTrofimchuk\other\tula-updated\figures_publication\flowchart_algorithm_exact.pdf',
    r'd:\VTTrofimchuk\other\tula-updated\figures_publication\flowchart_algorithm.pdf',
    r'C:\Users\VseTTrofimchuk\.gemini\antigravity\brain\82c49291-0889-46f9-ad4c-c7a0dd1b70d9\flowchart_algorithm_exact.pdf',
    r'C:\Users\VseTTrofimchuk\.gemini\antigravity\brain\82c49291-0889-46f9-ad4c-c7a0dd1b70d9\flowchart_algorithm.pdf'
]

# Save first file with tight bounding box
primary_pdf = pdf_files[0]
plt.savefig(primary_pdf, format='pdf', bbox_inches='tight', pad_inches=0.03)
print(f'Successfully saved {primary_pdf}')

# Copy to all other destinations
for dst in pdf_files[1:]:
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copyfile(primary_pdf, dst)
    print(f'Copied to {dst}')

# Verify with PyMuPDF
doc = fitz.open(primary_pdf)
page = doc[0]
print(f'Final PDF Rect: {page.rect}')
pix = page.get_pixmap(dpi=300)
preview_path = r'd:\VTTrofimchuk\other\tula-updated\figures_publication\flowchart_algorithm_preview.png'
pix.save(preview_path)
shutil.copyfile(preview_path, r'C:\Users\VseTTrofimchuk\.gemini\antigravity\brain\82c49291-0889-46f9-ad4c-c7a0dd1b70d9\flowchart_algorithm_preview.png')
print(f'Rendered preview PNG at 300 DPI ({pix.width}x{pix.height})')
