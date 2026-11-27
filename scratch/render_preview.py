import subprocess
import os

edge = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
svg_dir = os.path.abspath("figures_svg")
png_dir = os.path.abspath("figures_png")
os.makedirs(png_dir, exist_ok=True)

files = [
    "fig1_player_b_sync",
    "fig2_player_a_decide",
    "fig3_coordinator_pools",
    "fig4_coordinator_simulation",
    "fig5_player_b_decide"
]

for f in files:
    svg_file = os.path.join(svg_dir, f"{f}.svg")
    png_file = os.path.join(png_dir, f"{f}.png")
    # Read SVG width & height to set proper window size
    cmd = [
        edge,
        "--headless",
        "--disable-gpu",
        "--force-device-scale-factor=2",
        f"--screenshot={png_file}",
        f"file:///{svg_file.replace(os.sep, '/')}"
    ]
    subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    print(f"Rendered {f}.png: exists={os.path.exists(png_file)} size={os.path.getsize(png_file) if os.path.exists(png_file) else 0}")
