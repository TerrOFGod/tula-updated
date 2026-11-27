import matplotlib
import matplotlib.pyplot as plt

matplotlib.rcParams['font.family'] = 'serif'
matplotlib.rcParams['font.serif'] = ['Times New Roman', 'DejaVu Serif']
matplotlib.rcParams['mathtext.fontset'] = 'cm'

fig, ax = plt.subplots(figsize=(4, 2))
ax.text(0.5, 0.7, r'Шаг 1. Валидация $\mathcal{W}$:', ha='center', va='center', fontsize=12)
ax.text(0.5, 0.3, r'$N \leftarrow \lceil \ln(2/\delta)/(2\varepsilon^2) \rceil$', ha='center', va='center', fontsize=12)
plt.savefig('test_mpl_labels.pdf', format='pdf', bbox_inches='tight')
print('Rendered test_mpl_labels.pdf successfully!')
