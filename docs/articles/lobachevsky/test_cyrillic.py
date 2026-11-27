import sys
import matplotlib
import matplotlib.pyplot as plt
import fitz

sys.stdout.reconfigure(encoding='utf-8')

matplotlib.rcParams['font.family'] = 'serif'
matplotlib.rcParams['font.serif'] = ['Times New Roman', 'DejaVu Serif']
matplotlib.rcParams['mathtext.fontset'] = 'cm'

fig, ax = plt.subplots(figsize=(5, 3))
ax.text(0.5, 0.8, 'Шаг 1. Валидация $\\mathcal{W}$:', ha='center', fontsize=12)
ax.text(0.5, 0.5, 'Корректен? нет / да / Ошибка', ha='center', fontsize=12)
ax.text(0.5, 0.2, '$i \\leqslant N?$', ha='center', fontsize=12)
ax.axis('off')
plt.savefig('test_cyrillic.pdf', format='pdf', bbox_inches='tight')

# Inspect extracted text with PyMuPDF
doc = fitz.open('test_cyrillic.pdf')
page = doc[0]
print('PyMuPDF extracted text:')
print(page.get_text())
