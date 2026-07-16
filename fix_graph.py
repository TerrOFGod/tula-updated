#!/usr/bin/env python3
"""
fix_graph.py — исправляет граф КДР:
  1. Выставляет probabilityValue на рёбрах DECIDE-узлов
  2. Очищает conflicting conditionOperator на CHECK_A/CHECK_B
  3. Меняет ROUTE-узлы на deterministic
  4. Исправляет начальные значения пулов
  5. Удаляет дублирующиеся рёбра
"""
import json
from collections import defaultdict

INPUT  = 'tula-graph-2026-07-15.json'
OUTPUT = 'tula-graph-fixed.json'

# Параметр C (начальная ёмкость ресурса)
C = 10

with open(INPUT, 'r', encoding='utf-8') as f:
    graph = json.load(f)

nodes = graph['nodes']
edges = graph['edges']
id2name = {n['id']: n['data'].get('name', '') for n in nodes}
name2id = {n['data'].get('name', ''): n['id'] for n in nodes if n['data'].get('name')}

# --- 1. Начальные значения пулов ---
for n in nodes:
    name = n['data'].get('name', '')
    if name in ('RESOURCE_POOL', 'CHECK_A', 'CHECK_B', 'CHECK_POOL'):
        n['data']['value'] = C
        n['data']['initialValue'] = C
        n['data']['label'] = str(C)

# --- 2. ROUTE-узлы → deterministic ---
for n in nodes:
    if n['data'].get('name', '').startswith('ROUTE_'):
        n['data']['gateType'] = 'deterministic'

# --- 3. probabilityValue на DECIDE-рёбрах ---
decide_ids = {n['id'] for n in nodes
              if n['data'].get('name', '').startswith('DECIDE_')}

# Подсчитать количество prob-рёбер на каждый DECIDE-узел
prob_edges_by_source = defaultdict(list)
for e in edges:
    if e['source'] in decide_ids:
        d = e.get('data', {})
        if d.get('edgeSubtype') == 'probabilistic':
            prob_edges_by_source[e['source']].append(e)

for src_id, pedges in prob_edges_by_source.items():
    n = len(pedges)
    if n == 0:
        continue
    weight = round(1.0 / n, 6)
    for e in pedges:
        if 'data' not in e or e['data'] is None:
            e['data'] = {}
        e['data']['probabilityValue'] = weight
    print(f"[FIX] {id2name[src_id]}: {n} edges → probabilityValue={weight}")

# --- 4. Очистить conflicting conditionOperator на CHECK_A/CHECK_B ---
check_ids = {name2id.get('CHECK_A'), name2id.get('CHECK_B')} - {None}
for e in edges:
    if e['source'] in check_ids:
        d = e.get('data', {})
        cond_val = d.get('conditionValue', '')
        # Если conditionValue содержит имя переменной — убрать conditionOperator
        import re
        if re.search(r'[a-zA-Z_]', cond_val):
            if d.get('conditionOperator'):
                print(f"[FIX] {id2name[e['source']]} → {id2name.get(e['target'], '?')}: "
                      f"убираем conditionOperator='{d['conditionOperator']}'")
                d['conditionOperator'] = ''

# --- 5. Удалить дублирующиеся рёбра ---
seen = set()
deduped = []
for e in edges:
    key = (
        e['source'],
        e['target'],
        e.get('data', {}).get('edgeBlock', ''),
        e.get('data', {}).get('edgeSubtype', ''),
        e.get('data', {}).get('conditionValue', '')
    )
    if key in seen:
        print(f"[FIX] Удалён дубль: {id2name.get(e['source'],'?')} → "
              f"{id2name.get(e['target'],'?')}")
        continue
    seen.add(key)
    deduped.append(e)

removed = len(edges) - len(deduped)
graph['edges'] = deduped
print(f"[FIX] Удалено дублей: {removed}")

with open(OUTPUT, 'w', encoding='utf-8') as f:
    json.dump(graph, f, ensure_ascii=False, indent=2)

print(f"\nГотово: {OUTPUT}")
print(f"  Узлов: {len(graph['nodes'])}")
print(f"  Рёбер: {len(graph['edges'])} (было: {len(edges)})")