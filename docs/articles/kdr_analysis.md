# Анализ и исправление симуляционного движка: сценарий КДР

*Конкурентный доступ к разделяемому ресурсу — диагностика GD-FST трансдьюсера*

---

## 1. Контекст и архитектура модели

### 1.1 Описание сценария

Сценарий КДР (Конкурентный Доступ к Ресурсу) моделирует двух агентов A и B, конкурирующих за общий пул ресурсов ёмкостью C. Трансдьюсер реализован в Tula и содержит следующие ключевые компоненты:

**Пулы состояния:**
- `RESOURCE_POOL` — разделяемый ресурс (initial = C)
- `TRIALS_POOL` — счётчик раундов (initial = n\_trials)
- `A_HOLDING_POOL` — удержание A (0 = idle, 1 = holding)
- `B_HOLDING_POOL` — удержание B (0 = idle, 1 = holding)
- `CHECK_A`, `CHECK_B` — прокси RESOURCE\_POOL для проверки условий
- `SIG_ACQUIRE_A/B`, `SIG_RELEASE_A/B` — сигнальные пулы для синхронизации ресурсных переходов

**Логика раунда:**
1. Вход через `ROUND_II / IH / HI / HH` (определяет состояние A в начале раунда)
2. Агент A принимает вероятностное решение (запросить / освободить)
3. После A — агент B (тип его решения определяется `B_HOLDING_POOL`)
4. `END_ROUND` — декремент `TRIALS_POOL`
5. Проверка завершения и маршрутизация в следующий раунд

**PCTL-спецификация:** `P≤0,05 [F resource_exhausted]`

### 1.2 Стек симуляционного движка

Движок расположен в `packages/simulation-engine/`. Ключевые файлы:

| Файл | Назначение |
|---|---|
| `src/core/edge-strategies/condition-utils.ts/.js` | Вычисление условий на рёбрах |
| `src/tree/tree-builder.ts/.js` | Построение дерева переходов за один шаг |
| `src/tree/tree-engine.ts/.js` | Основной цикл выполнения |
| `src/tree/strategies/pool.behavior.ts/.js` | Операции deposit/withdraw на пулах |

**Критическое расхождение:** `.js`-файлы в репозитории — это **старые скомпилированные артефакты**, которые отличаются от актуальных `.ts`-исходников. В частности:
- `condition-utils.js` не поддерживает ни переменные по имени, ни оператор `&&`
- `tree-builder.js` не содержит логику `isDeterministic` для взаимоисключающего выбора рёбер

Если бэкенд запускает старые `.js` без пересборки — значительная часть модели не работает.

---

## 2. Найденные баги

### Баг 1 — Критический: `probabilityValue` не выставлен на DECIDE-рёбрах

**Файл:** `tree-builder.js`, функция `buildOutgoingAllocations`

**Суть:** Все рёбра из DECIDE-узлов (`DECIDE_REQ_A`, `DECIDE_REL_A`, `DECIDE_REQ_B`, `DECIDE_REL_B`) имеют `edgeSubtype: "probabilistic"`, но не имеют поля `probabilityValue`. Функция `getEdgeWeight` возвращает `1` по умолчанию для любого ребра без явного веса.

**Поведение в JS-движке (стохастический режим):**
```javascript
var prob = getEdgeWeight(edge); // = 1
var rand = getRandom(ctx);       // = Math.random() ∈ [0, 1)
if (rand <= prob) { ... }        // rand <= 1 — ВСЕГДА ИСТИННО
```
Результат: оба ребра (например, CHECK\_A и Idle\_A\_Trigger) срабатывают **одновременно каждый раз**. Агент и запрашивает ресурс, и уходит в idle в одном шаге.

**Поведение в TS-движке (deterministic gate):**
```typescript
// Без нормализации:
cumulative += getEdgeWeight(edge); // edge1: cumulative=1, edge2: cumulative=2
if (rand <= cumulative) { ... }    // rand ∈ [0,1) → rand<=1 ВСЕГДА при edge1
```
Результат: **первое ребро в массиве побеждает всегда** — нет случайности.

**Проявление:** агент A в каждом раунде одновременно пытается занять ресурс и объявляет себя idle → логика маршрутизации разрушается.

---

### Баг 2 — Критический: JS-версия `condition-utils` не поддерживает переменные и `&&`

**Файл:** `condition-utils.js`

**Суть:** JS-версия реализует только простое сравнение `value [operator] numericLiteral`. Условия, содержащие имена других пулов или логическое `&&`, не распознаются.

**Что ломается:**

| Ребро | conditionValue | JS-результат |
|---|---|---|
| CHECK\_A → ACQUIRE\_A\_Trigger | `RESOURCE_POOL > 0` | `parseFloat("RESOURCE_POOL > 0")` = NaN → **false** |
| RESOURCE\_POOL → A\_HOLDING\_POOL | `SIG_ACQUIRE_A > 0` | NaN → **false** |
| CHECK\_POOL → ROUTE\_II | `A_HOLDING_POOL == 0 && B_HOLDING_POOL == 0` | NaN → **false** |
| CHECK\_TRIALS → session\_complete | `TRIALS_POOL == 0 && RESOURCE_POOL > 0` | NaN → **false** |

Итог: ACQUIRE никогда не срабатывает, ресурсные переходы между пулами не выполняются, маршрутизация в ROUND\_XX не работает, сессия никогда не завершается.

---

### Баг 3 — Критический: `ctx` не передаётся в `evaluateEdgeCondition`

**Файл:** `tree-builder.js`, строка ~25933

**Суть:** Даже если `condition-utils.js` будет исправлен (Баг 2), переменные не будут разрешаться, так как вызов не передаёт контекст движка:

```javascript
// ТЕКУЩИЙ КОД:
evaluateEdgeCondition(edge, amount, poolType)
// context = undefined → getNodesByName недоступен → varValue = undefined → fallback = local value
```

Контекст `ctx` содержит `ctx.graph.nodes` и `ctx.nodeStates`, необходимые для поиска пула по имени.

---

### Баг 4 — Важный: JS-движок не имеет логики взаимоисключающего выбора для deterministic gate

**Файл:** `tree-builder.js`

**Суть:** TS-версия содержит блок:
```typescript
const isDeterministic = getNodeType(sourceNode) === "gate" && 
                        sourceNode.data?.gateType === "deterministic";
if (isDeterministic) {
  // нормализует веса и выбирает РОВНО ОДНО ребро
}
```

В JS-версии этого блока нет. Probabilistic-рёбра из deterministic gate обрабатываются как независимые Бернулли-испытания — каждое может сработать независимо от других. При весах = 1 все срабатывают одновременно (см. Баг 1).

---

### Баг 5 — Важный: смешанный формат условия на CHECK\_A и CHECK\_B

**Суть:** На рёбрах из CHECK\_A и CHECK\_B одновременно заполнены `conditionOperator` и `conditionValue` в разных форматах:

```
conditionOperator = ">"
conditionValue    = "RESOURCE_POOL > 0"
```

В TS complex-mode `conditionOperator` игнорируется (parses `conditionValue` напрямую). В JS legacy-mode `parseFloat("RESOURCE_POOL > 0")` = NaN → false. Несовместимость форматов.

---

### Баг 6 — Важный: дублирующиеся рёбра

**Суть:** Из `KEEP_A_Source` выходят два идентичных ребра в `DECIDE_REL_B` с условием `B_HOLDING_POOL>0`. Аналогично для других A-outcome источников — рёбра к `DECIDE_REQ_B` и `DECIDE_REL_B` задублированы (по 5 экземпляров каждое).

Результат: при каждом срабатывании DECIDE\_REQ\_B получает 5-кратный ресурсный поток вместо одного.

---

### Баг 7 — Незначительный: ROUTE-узлы probabilistic вместо deterministic

**Суть:** ROUTE\_II, ROUTE\_IH, ROUTE\_HI, ROUTE\_HH имеют `gateType: "probabilistic"`. Они должны быть `deterministic` — каждый безусловно пересылает сигнал в соответствующий ROUND\_XX\_Trigger.

---

### Баг 8 — Незначительный: RESOURCE\_POOL инициализирован значением 1

**Суть:** `RESOURCE_POOL.value = 1`. Должно быть C (параметр), например 10. Аналогично CHECK\_A, CHECK\_B, CHECK\_POOL должны инициализироваться значением C, а не 0.

---

## 3. Исправления кода

### Патч 1: `condition-utils.js` — полная замена функции

**Файл:** `packages/simulation-engine/src/core/edge-strategies/condition-utils.js`

```javascript
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.evaluateEdgeCondition = evaluateEdgeCondition;

function evaluateEdgeCondition(edge, value, poolType, context) {
  var _a, _b, _c, _d;
  if (((_a = edge.data) === null || _a === void 0 ? void 0 : _a.edgeSubtype) !== 'conditional')
    return true;

  var conditionVal = ((_c = (_b = edge.data) === null || _b === void 0
    ? void 0 : _b.conditionValue) !== null && _c !== void 0 ? _c : '');
  var operator = ((_d = edge.data) === null || _d === void 0
    ? void 0 : _d.conditionOperator) || '==';

  // Complex mode: conditionValue содержит имя переменной или &&
  if (conditionVal.includes('&&') || /[a-zA-Z_]/.test(conditionVal)) {
    var expressions = conditionVal.split('&&')
      .map(function (s) { return s.trim(); })
      .filter(Boolean);

    for (var i = 0; i < expressions.length; i++) {
      var match = expressions[i].match(
        /^([a-zA-Z0-9_]+)\s*(==|!=|<=|>=|<|>)\s*(.+)$/
      );
      if (!match) {
        console.warn('Condition parser: invalid expression "' + expressions[i] + '"');
        return false;
      }
      var varName = match[1], op = match[2], targetNum = parseFloat(match[3]);

      // Разрешить переменную через контекст движка
      var varValue = undefined;
      if (context && context.graph && context.nodeStates) {
        context.graph.nodes.forEach(function (node) {
          if (node.data && node.data.name === varName) {
            var state = context.nodeStates.get(node.id);
            if (state && state.type === 'pool') {
              varValue = state.value;
            }
          }
        });
      }
      // Fallback: использовать значение текущего пула
      if (varValue === undefined) varValue = value;

      var numValue = typeof varValue === 'number'
        ? varValue : parseFloat(String(varValue));
      if (isNaN(numValue) || isNaN(targetNum)) return false;

      var ok = false;
      switch (op) {
        case '==': ok = numValue === targetNum; break;
        case '!=': ok = numValue !== targetNum; break;
        case '<':  ok = numValue < targetNum;   break;
        case '<=': ok = numValue <= targetNum;  break;
        case '>':  ok = numValue > targetNum;   break;
        case '>=': ok = numValue >= targetNum;  break;
        default:   ok = false;
      }
      if (!ok) return false;
    }
    return true;
  }

  // Legacy mode: простое числовое сравнение
  if (poolType === 'int') {
    var numValue = typeof value === 'number' ? value : parseFloat(value);
    var targetNum = parseFloat(conditionVal);
    if (isNaN(numValue) || isNaN(targetNum)) return false;
    switch (operator) {
      case '==': return numValue === targetNum;
      case '!=': return numValue !== targetNum;
      case '<':  return numValue < targetNum;
      case '<=': return numValue <= targetNum;
      case '>':  return numValue > targetNum;
      case '>=': return numValue >= targetNum;
      default:   return false;
    }
  } else if (poolType === 'enum') {
    return String(value) === conditionVal;
  }
  return false;
}
```

**Аналогичное изменение внести в `condition-utils.ts`** — добавить параметр `context` в сигнатуру (уже реализован в TS-версии, проверить что передаётся корректно).

---

### Патч 2: `tree-builder.js` — две правки

**Файл:** `packages/simulation-engine/src/tree/tree-builder.js`

#### Правка 2а: передать `ctx` в `evaluateEdgeCondition`

Найти строку (в функции `buildOutgoingAllocations`):
```javascript
// БЫЛО:
(0, condition_utils_1.evaluateEdgeCondition)(edge, amount,
  String((_b = (_a = sourceNode.data) === null || _a === void 0
    ? void 0 : _a.type) !== null && _b !== void 0 ? _b : "int"))
```

Заменить на:
```javascript
// СТАЛО:
(0, condition_utils_1.evaluateEdgeCondition)(edge, amount,
  String((_b = (_a = sourceNode.data) === null || _a === void 0
    ? void 0 : _a.type) !== null && _b !== void 0 ? _b : "int"),
  ctx)
```

#### Правка 2б: добавить логику взаимоисключающего выбора для deterministic gate

Найти строку:
```javascript
var probabilisticEdges = nonModifierEdges.filter(utils_1.isProbabilisticEdge);
if (probabilisticEdges.length > 0) {
```

Вставить **перед** этим блоком:
```javascript
    // ---- Deterministic gate: выбрать РОВНО ОДНО ребро (resource + trigger вместе) ----
    var isDeterministicGate = (0, utils_1.getNodeType)(sourceNode) === 'gate' &&
        String(sourceNode.data && sourceNode.data.gateType) === 'deterministic';

    if (isDeterministicGate) {
        var allProbabilistic = []
            .concat(triggerEdges.filter(utils_1.isProbabilisticEdge))
            .concat(nonModifierEdges.filter(utils_1.isProbabilisticEdge));

        if (allProbabilistic.length > 0) {
            // Нормализованный выбор: rand * totalWeight → cumulative
            var totalWeight = allProbabilistic.reduce(function (s, e) {
                return s + getEdgeWeight(e);
            }, 0);
            if (totalWeight <= 0) totalWeight = allProbabilistic.length;

            for (var unit = 0; unit < amount; unit++) {
                var rand = getRandom(ctx) * totalWeight;
                var cumulative = 0;
                var selectedEdge = null;

                for (var k = 0; k < allProbabilistic.length; k++) {
                    cumulative += getEdgeWeight(allProbabilistic[k]);
                    if (rand < cumulative) {
                        selectedEdge = allProbabilistic[k];
                        break;
                    }
                }
                // Fallback: последнее ребро (защита от float precision)
                if (!selectedEdge) {
                    selectedEdge = allProbabilistic[allProbabilistic.length - 1];
                }

                var isTrigger = (0, utils_1.isTriggerEdge)(selectedEdge);
                allocations.push({ edge: selectedEdge, amount: 1, isTrigger: isTrigger });

                // Остальные помечаем как пропущенные
                allProbabilistic.forEach(function (e) {
                    if (e.id !== selectedEdge.id) {
                        (_b = ctx.missedEdges) === null || _b === void 0
                            ? void 0 : _b.push(e.id);
                    }
                });
            }
            return allocations;
        }
    }
    // ---- (существующий код probabilisticEdges продолжается ниже) ----
```

**Аналогичные изменения внести в `tree-builder.ts`** — логика `isDeterministic` там уже есть, но нужно проверить что нормализация весов выполняется через `rand * totalWeight`, а не просто `rand <= cumulative` (последнее ломается при весах = 1).

---

### Патч 3: JSON-граф — исправления через скрипт

**Файл:** граф в формате JSON (экспорт из Tula)

```python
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
```

---

## 4. Таблица багов и патчей

| # | Серьёзность | Симптом | Фикс |
|---|---|---|---|
| 1 | Критический | Агент всегда и запрашивает, и idle одновременно | Патч 2б + Патч 3 (probabilityValue) |
| 2 | Критический | Условия с именами переменных и `&&` всегда false | Патч 1 |
| 3 | Критический | Переменные не разрешаются даже в TS-версии | Патч 2а (передать ctx) |
| 4 | Важный | deterministic gate в JS не выбирает одно ребро | Патч 2б |
| 5 | Важный | conditionOperator и conditionValue конфликтуют | Патч 3 (очистка conditionOperator) |
| 6 | Важный | Рёбра к DECIDE\_REQ/REL\_B задублированы ×5 | Патч 3 (дедупликация) |
| 7 | Незначительный | ROUTE-узлы probabilistic | Патч 3 (→ deterministic) |
| 8 | Незначительный | RESOURCE\_POOL = 1 вместо C | Патч 3 (→ C = 10) |

---

## 5. Порядок применения

1. Применить **Патч 3** (Python-скрипт на JSON) — исправляет граф без изменения кода.
2. Применить **Патч 1** (`condition-utils.js`) — разблокирует условия с переменными.
3. Применить **Патч 2а** (передать `ctx`) — связывает условия с состоянием движка.
4. Применить **Патч 2б** (deterministic gate) — обеспечивает взаимоисключение.
5. Пересобрать проект (`tsc`) — синхронизировать `.js` с `.ts`.
6. Запустить симуляцию и верифицировать:
   - Агент A выбирает ровно один путь за раунд
   - RESOURCE\_POOL убывает при ACQUIRE и возвращается при RELEASE
   - session\_complete и resource\_exhausted достижимы
   - Маршрутизация ROUND\_II/IH/HI/HH работает корректно

---

## 6. Архитектурное примечание

Механизм сигнальных пулов (`SIG_ACQUIRE_A/B`, `SIG_RELEASE_A/B`) является нестандартным паттерном в Tula: он использует временные пулы-флаги для синхронизации ресурсных переходов между несвязанными пулами. После применения патчей этот механизм должен работать, однако при расширении модели рекомендуется рассмотреть альтернативу — прямые ресурсные рёбра с условиями на основе значения целевого пула, что упростит граф и исключит необходимость в потребителях-дренажах для сигнальных пулов.
