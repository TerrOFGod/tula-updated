import json
import os
import math

with open('video.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

nodes_dict = {n['id']: n for n in data['nodes']}
edges = data['edges']

# Node dimension constants
NODE_WIDTH = 110
NODE_HEIGHT = 64
NODE_RX = 14

def get_handle_pos(node, handle_name):
    x = node['position']['x']
    y = node['position']['y']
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
    # Default fallback
    return (x + w / 2, y + h / 2)

def compute_bezier_path(sp, tp, sh, th):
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
        c1x, c1y = sx + max(abs(tx - sx) * 0.5, 25), sy
        c2x, c2y = tx, ty - max(abs(ty - sy) * 0.5, 25)
    elif sh == 'right' and th == 'bottom':
        c1x, c1y = sx + max(abs(tx - sx) * 0.5, 25), sy
        c2x, c2y = tx, ty + max(abs(ty - sy) * 0.5, 25)
    elif sh == 'bottom' and th == 'left':
        c1x, c1y = sx, sy + max(abs(ty - sy) * 0.5, 25)
        c2x, c2y = tx - max(abs(tx - sx) * 0.5, 25), ty
    elif sh == 'top' and th == 'left':
        c1x, c1y = sx, sy - max(abs(ty - sy) * 0.5, 25)
        c2x, c2y = tx - max(abs(tx - sx) * 0.5, 25), ty
    else:
        # Generic cubic bezier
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

print("Bezier math helper defined successfully.")
