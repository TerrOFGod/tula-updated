# Техническое задание и план реализации: Иерархическое представление графов, логические такты и параметризованные графовые шаблоны в Tula

**Статус:** Финальная редакция (ожидает подтверждения на старт Этапа 1)  
**Дата:** 2026-12-10  
**Эталонный кейс:** `DroneStack` (139 узлов и 290 рёбер в развёрнутой редакции; 30 узлов и 48 рёбер в атомарной редакции)

---

## 1. Цель и архитектурные инварианты

### 1.1. Цель
Повысить читаемость и управляемость сложных моделей уровня `DroneStack` в редакторе Tula для двух ролей пользователей без изменения поведения модели и без отказа от визуального формального моделирования:
- **Геймдизайнер / аналитик** видит предметную структуру («Игровая сессия», «Зарядная станция», «Лёгкий дрон», «Средний дрон», «Тяжёлый дрон», «Экономика»), перемещается по уровням иерархии, управляет параметрами компонентов и наблюдает выполнение по игровым тактам.
- **Исследователь / верификатор** в любой момент может раскрыть любой блок до штатных примитивов Tula (`Pool`, `Gate`, `Trigger`, `Converter`, `Consumer` и т.д.), проверить конкретные условия, вероятности, веса и ресурсные переходы, а также сопоставить пошаговую трассу с эталоном.

### 1.2. Обязательные архитектурные инварианты
1. **Единая каноническая модель (Single Source of Truth):** `store.nodes`, `store.edges` и `store.parameters` всегда содержат полный исполняемый граф. Вкладки, сворачивание/раскрытие подграфов, фильтры и режимы («Механика» / «Реализация») формируют исключительно **чистую проекцию отображения** (`viewNodes`, `viewEdges`) и никогда не передают урезанный граф в симулятор или верификатор.
2. **Инвариантность исполнения:** сворачивание, раскрытие, смена вкладки или переключение режима отображения не изменяют состав исполняемых узлов и рёбер, условия на рёбрах, веса, вероятности, приоритеты и очередь `pendingTasks`.
3. **Сохранение штатного движка и формальной верификации:** моделирование продолжает выполняться штатным `TreeBasedEngine` (`packages/simulation-engine`). Транспиляторы `@tula/verification-engine` (PRISM, PROMELA, NuSMV, UPPAAL) и алгоритмы `@tula/graph-engine` продолжают работать с полным плоским графом.
4. **Методологическое ограничение (для документации и публикаций):** визуальная свёртка подграфов и иерархическое представление уменьшают количество одновременно отображаемых элементов на экране, но **не являются счётчиковой факторизацией DTMC** и сами по себе не уменьшают математическое пространство состояний при формальной верификации.
5. **Обратная совместимость:** ранее сохранённые плоские JSON-графы и записи в БД без новых полей открываются без миграции в представлении «Полный граф».

---

## 2. Функциональные требования

### Модуль A (Этап 1): Иерархическое представление, префиксное разделение, вкладки, порты и режимы отображения

#### A1. Иерархия групп и префиксное разделение
- **Многоуровневая иерархия (`SubgraphGroup`):** поддержка произвольной глубины вложенности контейнеров поверх плоского графа.
  - Для `DroneStack` на обзорном уровне формируются 6 укрупнённых блоков:
    1. `Игровая сессия`
    2. `Зарядная станция`
    3. `Лёгкий дрон`
    4. `Средний дрон`
    5. `Тяжёлый дрон`
    6. `Экономика`
  - Внутри каждого дрона поддерживается второй уровень иерархии — 5 смысловых подгрупп:
    1. `База и зарядка`
    2. `Движение`
    3. `Добыча`
    4. `Возвращение`
    5. `Эвакуация`
  - Накопители текущего состояния и показателей (`*_mode`, `*_distance`, `*_battery`, `*_Y`, `*_S`, `*_charge`, `*_wait`) выделяются в компактную полосу/группу накопителей внутри блока дрона.
- **Движок префиксного разделения (`PrefixGroupingRule[]`):**
  - Автоматически размечает узлы плоского графа по `node.id` и `node.data.name` (поддерживаются как 139-узловая модель с подфазами, так и 30-узловая атомарная редакция с `L1_`/`M1_`/`H1_`).
  - Приоритетные правила маппинга:
    - `L_*`, `L1_*` → `Лёгкий дрон` (уровень 1);
    - `M_*`, `M1_*` → `Средний дрон` (уровень 1);
    - `H_*`, `H1_*` → `Тяжёлый дрон` (уровень 1);
    - `ST_*`, `P0*`, `station`, `OWNER` → `Зарядная станция`;
    - `TICK`, `clock`, `FINISH`, `START` → `Игровая сессия`;
    - `Q`, `S`, `charges`, `waits`, `CHARGES`, `WAITS` → `Экономика`;
    - второй сегмент внутри дрона (`BASE_`, `GO_`, `WORK_`, `BACK_`, `STRAND_`) → соответствующие подгруппы уровня 2;
    - накопители (`*_mode`, `*_distance`, `*_battery`, `*_Y`, `*_S`, `*_charge`, `*_wait`) → полоса накопителей дрона.
  - **Fallback-правило:** для произвольных моделей без явных правил выполняется разбор по разделителю `_` — общий первый префикс с `≥ 2` узлами образует группу уровня 1, повторяющийся второй сегмент — подгруппу уровня 2.
  - **Изоляция данных модели:** префиксная группировка записывает только `presentation.groups` и `presentation.views` и **никогда** не изменяет `node.id`, `node.data.name`, рёбра и выражения `conditionValue`.
  - В UI доступны кнопка «Разбить по префиксам», ручное переименование групп и переназначение принадлежности узлов.
- **Топологическая сортировка иерархии:** заменить текущий попарный компаратор `sort()` в `packages/frontend/src/features/graph-import/use-graph-io.ts` и `packages/frontend/src/widgets/graph-canvas/hooks/use-graph-sync.ts` на полноценную топологическую сортировку (алгоритм Кана / DFS по `parentId`), гарантирующую порядок «предок перед потомком» при любой глубине вложенности.

#### A2. Вкладки-представления и навигация
- **Вкладки поверх единой модели (`GraphViewTab[]`):**
  - Преднастроенные/автогенерируемые вкладки для `DroneStack`: `Обзор системы`, `Зарядная станция`, `Лёгкий дрон`, `Средний дрон`, `Тяжёлый дрон`, `Полный граф` + возможность создавать пользовательские вкладки.
- **Drill-down и breadcrumbs:**
  - Двойной клик по свёрнутому блоку открывает его внутренний граф (или переключает контекст вкладки на этот подграф).
  - Над канвасом отображается путь навигации (хлебные крошки), например: `DroneStack → Лёгкий дрон → Движение`.
- **Состояние вкладки и сохранность симуляции:**
  - Каждая вкладка хранит собственный `viewport` (`x`, `y`, `zoom`) и локальные настройки видимости/фильтров.
  - Переключение вкладок во время паузы или пошаговой отладки **не сбрасывает** `pendingTasks`, `microStepCount`, `logicalTickCount`, значения `Pool`, буферы `Delay` и состояние `rngState`.

#### A3. Именованные порты, типизированная агрегация рёбер и неявные зависимости
- **Внешние именованные порты (`PortDefinition`):** на границе свёрнутого контейнера отображаются понятные внешние точки (например: `Начать обработку`, `Решение станции`, `Завершено`, `Добыча`, `Потери мобильности`).
- **Проекция рёбер (`buildCanvasProjection`):** устранить текущую проблему `packages/frontend/src/widgets/graph-canvas/flow.tsx`, где фильтруются только узлы (`!node.data?.hidden`), а в `ReactFlow` отдаются сырые `edges`. Все рёбра, пересекающие границу свёрнутого или скрытого подграфа, должны перенаправляться на соответствующие порты видимого предка.
- **Запрет смешивания разнотипных связей:** рёбра разных семантических типов (ресурсные, триггерные, модификаторы, вероятностные) **не объединяются** в одну линию. Для каждого типа строится отдельный типизированный канал со стилем типа и бейджем количества исходных рёбер.
- **Инспектор свёрнутого соединения:** клик по агрегированному ребру/порту открывает popover/drawer со списком всех исходных рёбер, их ID, условий (`conditionOperator`, `conditionValue`), весов/вероятностей и быстрым переходом к ребру.
- **Неявные зависимости чтения (`ImplicitConditionDependency`):** статический анализатор на базе токенизации из `packages/simulation-engine/src/core/edge-strategies/condition-utils.ts` выявляет ссылки из `conditionValue` на чужие `Pool` (например, в арбитраже `P0` зарядной станции). Эти зависимости отображаются пунктирными read-only связями при включении фильтра «Показать зависимости условий» и перечисляются в карточке порта/узла.

#### A4. Режимы «Механика» / «Реализация» и всплытие диагностики
- **Переключатель детализации (`mechanics` | `implementation`):**
  - **«Механика» (`mechanics`):** скрывает служебные узлы с ролью `role: 'technical'` (промежуточные управляющие триггеры, технические жетоны, кодирование числовых режимов), оставляя игровые действия, условия, вероятности, расходы энергии и продуктовые результаты с сохранением транзитивных визуальных связей.
  - **«Реализация» (`implementation`):** отображает все штатные примитивы, управляющие жетоны, промежуточные переходы и реальные идентификаторы.
- **Всплытие ошибок и предупреждений (Diagnostic Bubbling):** при возникновении ошибки верификации, deadlock или сбоя вычисления условия внутри свёрнутого/скрытого подграфа на соответствующем родительском блоке отображается индикатор (badge); клик по нему открывает вкладку/подграф с проблемным узлом и фокусирует на нём камеру.

#### A5. Управляемая иерархическая раскладка (ELK)
- Расширить `packages/frontend/src/widgets/graph-canvas/hooks/use-auto-layout.ts`:
  - поддержка локальной раскладки — только для активной вкладки или выбранной смысловой группы, не нарушающей позиции остальных блоков;
  - опциональные зональные подсказки (layer/partition hints) для унифицированного чтения дрона: **условия слева → действия в центре → изменения ресурсов справа**;
  - сохранение читаемости подписей вероятностей и условий возле соответствующих развилок.

#### A6. Персистентность `presentation` и `subgraphTemplates`
- В `packages/backend/src/database/entities/graph.entity.ts` добавить две nullable JSON-колонки по аналогии с `parameters` и `abstractions`:
  - `presentation: GraphPresentation | null`
  - `subgraphTemplates: SubgraphTemplate[] | null`
- Поддержать их в backend DTO, `graphs.service.ts`, `graph.repository.ts`, автосохранении/загрузке (`use-graph-sync.ts`) и JSON Export/Import (`use-graph-io.ts`).

---

### Модуль B (Этап 2): Пользовательские (логические) такты и воспроизводимый PRNG

#### B1. Декларативный контракт границы такта (`TickBoundaryConfig`)
- **Запрещённые эвристики:** нельзя определять игровой такт как фиксированное число микрошагов (например, «20 микрошагов») или останавливаться исключительно по `pendingTasks.length === 0` (в циклических графах `FINISH` уже ставит в очередь задачу следующего цикла). Также недопустима остановка посередине применения эффектов завершающего действия.
- **Поддерживаемые критерии границы:**
  1. `node_complete` — завершение обработки заданного узла-маркера (например, `FINISH`) после полного применения всех его дочерних деревьев и эффектов;
  2. `pool_increment` — изменение контрольного `Pool` (например, увеличение `TICK` при завершении цикла);
  3. `component_exit` — завершение обработки выбранного подграфа/компонента (для команды «Шаг компонента»).
- **Защита от зависания:** обязательный предохранитель `maxMicroStepsPerTick` (по умолчанию `500`) с возвратом диагностического статуса при превышении лимита.

#### B2. Команды управления симуляцией
В `unified-canvas-hud.tsx` и `use-simulation.ts` реализуются 4 команды:
1. **`Микрошаг` (`micro`):** 1 штатный вызов `SimulationService.step` с пошаговой анимацией для отладки.
2. **`Шаг компонента` (`component`):** выполнение последовательности штатных микрошагов до завершения текущего/выбранного подграфа.
3. **`Игровой такт` (`logicalTick`):** выполнение последовательности штатных микрошагов до достижения `TickBoundaryConfig`, после чего интерфейс применяет итоговые `statePatches` и обновляет показатели такта целиком.
4. **`Сессия` (`session`):** прогон логических тактов до целевого значения `TICK` или события `GAME_END`.

**Техническое требование к маршруту исполнения:** циклы `component`, `logicalTick` и `session` строятся **поверх проверенного алгоритма `SimulationService.step`** (`packages/backend/src/modules/simulation/application/simulation.service.ts`) с обязательным сохранением `pendingTasks`, `mergeConsumerTrees` и `peekRootTasks`. Внутри `logicalTick`/`session` последовательность микрошагов выполняется на backend в одном вызове (`stepUntilBoundary` / `runTicks`), чтобы избежать накладных расходов WebSocket-ожиданий и 1000-мс анимаций на каждый служебный микрошаг. Текущий `SimulationService.run` приводится к этому же единому маршруту.

#### B3. Управление ГСЧ: тумблер `Seed` + `New seed` (Вариант A)
- В панели симуляции (`unified-canvas-hud.tsx`) добавляются:
  - **Тумблер `Seed` (`useSeed: boolean`)**;
  - **Числовое поле `seed`**;
  - **Кнопка `New seed`** (генерирует новое случайное значение `seed` и сбрасывает `rngState`).
- **Семантика режимов (Вариант A):**
  - **Тумблер ВКЛ (`useSeed = true`):** `TreeBasedEngine` использует сериализуемый детерминированный PRNG (Mulberry32 / xoshiro128**), инициализированный заданным `seed`. Текущее `rngState` передаётся в каждый запрос `step` / `stepTick` / `runTicks` и возвращается в результате, что гарантирует полную воспроизводимость и численную идентичность траекторий между режимами `micro` и `logicalTick`.
  - **Тумблер ВЫКЛ (`useSeed = false`):** используется стандартный невоспроизводимый ГСЧ (`Math.random()`), каждый запуск даёт независимую случайную траекторию.

#### B4. Графики и телеметрия по игровым тактам
- В `analytics-sidebar.tsx` и `forecast-chart.tsx` добавляется переключатель шкалы X: **«По микрошагам» / «По игровым тактам»**.
- В режиме «По игровым тактам» точки снимаются строго на границах завершённых логических тактов.
- Награды и экономические показатели (`Q`, `S`, `CHARGES`, `WAITS`) берутся напрямую из исходных `Pool` модели — интерфейс не пересчитывает игровую математику отдельно от графа.

---

### Модуль C (Этап 3): Параметризованный версионируемый графовый шаблон (`Drone`)

#### C1. Структура библиотечного шаблона (`SubgraphTemplate`)
Шаблон описывает не JS-код, а параметризованный граф из штатных примитивов Tula:
- Метаданные: `id`, `name`, `version` (semver), `description`.
- Группированная схема параметров:
  - *Характеристики класса:* ёмкость батареи, вероятность успешного движения, коэффициент продуктивности;
  - *Параметры поведения:* порог возврата, интенсивность работы, порог выезда;
  - *Начальное состояние:* режим, расстояние, заряд.
- **Согласованная параметризация (`derivedBindings`):** формулы/правила, через которые один параметр шаблона (например, интенсивность добычи) одновременно управляет всеми зависимыми узлами, весами рёбер, вероятностными группами и расходом энергии — исключая рассогласованные правки.
- **Граф-прототип:** внутренние штатные узлы, рёбра, подгруппы (5 фаз + полоса накопителей), роли (`domain`/`technical`) и локальные параметры.
- **Контракт внешних портов (`portDefinitions`):** именованные точки подключения к окружению (`Начать обработку`, `Решение станции`, `Завершено`, `Добыча`, `Потери мобильности`).

#### C2. Инстанцирование, изоляция экземпляров и переназначение ссылок
- Развитие `packages/frontend/src/features/abstractions/services/graph-instantiation-builder.ts` в `SubgraphTemplateInstantiator`:
  - генерация уникальных ID и изолированного префикса имён экземпляра (`L1_`, `M1_`, `H1_` или `drone_<shortId>_`);
  - гарантия отсутствия разделяемых внутренних `Pool` между двумя экземплярами одного класса;
  - корректное переназначение всех ссылок: `id`, `parentId`, `edge.source`/`edge.target`, `data.targetPoolId`, `data.targetNodeId`, `referenceNode`, ссылки на параметры, а также локальные имена пулов и параметров внутри строковых выражений `conditionValue` (лексическая замена по границам токенов, не затрагивающая глобальные пулы вроде `OWNER`, `Q`, `S`, `TICK`).
- Инструменты в редакторе:
  - «Сохранить выделенный подграф как шаблон» (Extract Template);
  - инспектор экземпляра с редактированием 3 групп параметров, внешних связей и индикатором версии шаблона;
  - возможность раскрыть экземпляр до штатных примитивов и при необходимости выполнить «Открепить от шаблона (Detach)».
- Хранение шаблонов: в JSON-колонке `subgraphTemplates` таблицы `graphs` и в JSON-экспорте модели.

---

### Модуль D (Этап 4, опционально после замеров): Производительность и пакетные прогоны
- Бенчмарк исполнения `DroneStack` (100 / 1000 / 10 000 тактов) поверх `stepUntilBoundary`.
- Оптимизация hot-path односессионного прогона (переиспользование экземпляра `TreeBasedEngine` и кешей графа внутри `runTicks` вместо пересоздания на каждый микрошаг — только по результатам профилирования).
- Пакетный параллельный запуск **независимых сессий** в пуле worker-потоков (`packages/backend/src/modules/simulation/infrastructure/simulation-worker.service.ts`) с детерминированным разделением потоков PRNG (`baseSeed + runIndex`), сохраняя последовательный порядок внутри каждой отдельной сессии.

---

## 3. Ориентировочные TypeScript-контракты (`@tula/shared-types`)

```ts
export type NodeVisualRole = 'domain' | 'technical';
export type PresentationMode = 'mechanics' | 'implementation';
export type EdgeChannelKind = 'resource' | 'trigger' | 'modifier' | 'probabilistic' | 'implicit_condition';

export interface PrefixGroupingRule {
  id: string;
  target: 'id' | 'name';
  pattern: string;           // префикс или regexp
  groupId: string;
  groupTitle: string;
  subGroupPattern?: string;  // правило второго уровня (например, фаза дрона)
  isMetricStrip?: boolean;   // вынести в компактную полосу накопителей
  priority: number;
}

export interface PortDefinition {
  id: string;
  label: string;
  direction: 'in' | 'out' | 'bidirectional';
  channelKind: EdgeChannelKind;
  internalNodeIds: string[];
  internalEdgeIds?: string[];
}

export interface SubgraphGroup {
  id: string;
  title: string;
  parentGroupId?: string;
  nodeIds: string[];
  ports: PortDefinition[];
  collapsedByDefault?: boolean;
  layoutHint?: 'zone_left_center_right' | 'metric_strip' | 'free';
}

export interface GraphViewTab {
  id: string;
  title: string;
  rootGroupId?: string;      // undefined = обзор системы или полный граф
  isFullGraph?: boolean;
  viewport?: { x: number; y: number; zoom: number };
}

export interface TickBoundaryConfig {
  mode: 'node_complete' | 'pool_increment' | 'component_exit';
  markerNodeId?: string;     // например, ID узла FINISH
  markerNodeName?: string;
  tickPoolId?: string;       // например, ID узла TICK / clock
  maxMicroStepsPerTick: number;
}

export interface GraphPresentation {
  version: number;
  groups: SubgraphGroup[];
  views: GraphViewTab[];
  prefixRules: PrefixGroupingRule[];
  nodeRoles: Record<string, NodeVisualRole>;
  tickBoundary?: TickBoundaryConfig;
}

export interface RngConfig {
  useSeed: boolean;          // false = Math.random(), true = воспроизводимый PRNG по seed
  seed: number;
  state?: number[];          // текущее сериализованное состояние PRNG
}

export interface SubgraphTemplate {
  id: string;
  name: string;
  version: string;
  description?: string;
  paramSchema: Array<{
    key: string;
    label: string;
    group: 'class' | 'behavior' | 'initial';
    type: 'number' | 'boolean' | 'string';
    defaultValue: number | boolean | string;
  }>;
  derivedBindings: Array<{
    targetNodeRef: string;   // локальный ID узла или ребра в шаблоне
    targetField: string;
    expression: string;      // формула от параметров схемы
  }>;
  nodes: Array<Record<string, unknown>>;
  edges: Array<Record<string, unknown>>;
  ports: PortDefinition[];
}

export interface SubgraphInstanceMeta {
  templateId: string;
  templateVersion: string;
  instancePrefix: string;
  paramValues: Record<string, number | boolean | string>;
  externalBindings: Record<string, string>; // portId -> внешний nodeId
}
```

---

## 4. Критерии приёмки и матрица проверок

| Проверка | Обязательное требование | Способ верификации |
|---|---|---|
| **Сворачивание / раскрытие и смена режима** | Канонические `SimNode[]`, `SimEdge[]`, условия, веса, вероятности и порядок обхода идентичны до и после переключения. | Unit-тесты проектора + snapshot-сравнение payload, отправляемого в `SimulationService.step`. |
| **Переключение вкладок на паузе** | Не теряются `pendingTasks`, значения `Pool`, буферы `Delay`, `microStepCount`, `logicalTickCount` и `rngState`. | Integration / Playwright E2E-тест (шаг → смена вкладки → продолжение). |
| **Микрошаги vs Игровой такт** | При `useSeed = true` и одинаковом `seed` состояния всех `Pool` и накопленные награды (`Q`, `S`, `CHARGES`, `WAITS`) совпадают бит-в-бит на границах каждого `TICK`. | Автотест на графе `DroneStack` (50+ тактов: цикл `micro` vs `stepUntilBoundary`). |
| **Шаблон vs развёрнутый граф** | Развёрнутый из шаблона `Drone` подграф изоморфен эталонному развёрнутому подграфу по ссылкам, начальным состояниям, условиям и вероятностным группам. | Unit-тест `SubgraphTemplateInstantiator` + сравнительный прогон с одинаковым `seed`. |
| **Сохранение и повторный импорт** | После Export → Import JSON и сохранения/загрузки из БД полностью восстанавливаются модель, иерархия групп, префиксные правила, вкладки, порты, `TickBoundaryConfig` и `subgraphTemplates`. | Round-trip тесты для `useGraphIO` и API `/api/graphs/:id`. |

---

## 5. Поэтапный план реализации и технические риски

### 5.1. Этапы работ

| Этап | Содержание работ | Основные файлы и пакеты | Критерий готовности (DoD) |
|---|---|---|---|
| **Этап 1.** Иерархия, префиксное разделение, вкладки, порты, режимы и персистентность *(2–3 недели)* | 1. Типы `GraphPresentation`, `SubgraphGroup`, `PrefixGroupingRule`, `PortDefinition`, `GraphViewTab` в `@tula/shared-types`.<br>2. Сервис префиксной группировки + пресет правил для `DroneStack` (`L_*`/`L1_*`, `M_*`/`M1_*`, `H_*`/`H1_*`, `ST_*`/`P0*`, `TICK`/`FINISH`, `Q`/`S`).<br>3. Топологическая сортировка по `parentId` в `use-graph-io.ts` и `use-graph-sync.ts`.<br>4. Store `view-slice.ts` и чистый проектор `buildCanvasProjection` (перепривязка пересекающих рёбер к типизированным портам, режим «Механика»/«Реализация», статический индекс неявных зависимостей `conditionValue`).<br>5. UI в `widgets/graph-canvas`: вкладки, breadcrumbs, `SubgraphContainerNode`, инспектор агрегированного ребра, всплытие ошибок, локальный ELK в `use-auto-layout.ts`.<br>6. Колонки `presentation` и `subgraphTemplates` в `graph.entity.ts`, DTO, `graphs.service.ts`, `use-graph-sync.ts`, `use-graph-io.ts`. | `packages/shared-types`<br>`packages/frontend/src/state/store/slices/view-slice.ts`<br>`packages/frontend/src/widgets/graph-canvas/flow.tsx`<br>`packages/frontend/src/widgets/graph-canvas/hooks/use-auto-layout.ts`<br>`packages/frontend/src/widgets/graph-canvas/hooks/use-graph-sync.ts`<br>`packages/frontend/src/features/graph-import/use-graph-io.ts`<br>`packages/backend/src/database/entities/graph.entity.ts`<br>`packages/backend/src/modules/graphs/` | `DroneStack` открывается как 6 блоков с портами; двойной клик проваливает в дрона (5 фаз + накопители) и до примитивов; переключение режимов и вкладок не меняет исполняемую модель; JSON и БД сохраняют `presentation`. |
| **Этап 2.** Логические такты и режим `Seed` *(1.5–2 недели)* | 1. Типы `TickBoundaryConfig`, `RngConfig`, `StepMode` в `@tula/shared-types`.<br>2. Сериализуемый PRNG (`SeededRng`) в `TreeBasedEngine` (`tree-engine.ts`) с переключением `useSeed` (Вариант A).<br>3. Функция оценки границы такта и методы `stepUntilBoundary` / `runTicks` в `simulation.service.ts` поверх логики `step()`; события `stepTick`, `stepComponent`, `runTicks` в `simulation.gateway.ts`.<br>4. В `unified-canvas-hud.tsx` и `use-simulation.ts`: 4 команды (`micro`, `component`, `logicalTick`, `session`), тумблер `Seed`, поле `seed` и кнопка `New seed`.<br>5. Переключатель шкалы X («Микрошаги» / «Игровые такты») в `analytics-sidebar.tsx` и `forecast-chart.tsx`. | `packages/shared-types/src/simulation-types.ts`<br>`packages/simulation-engine/src/tree/tree-engine.ts`<br>`packages/backend/src/modules/simulation/`<br>`packages/frontend/src/features/simulation/hooks/use-simulation.ts`<br>`packages/frontend/src/state/store/slices/node-slice.ts`<br>`packages/frontend/src/widgets/graph-canvas/components/unified-canvas-hud.tsx`<br>`packages/frontend/src/widgets/graph-canvas/components/analytics-sidebar.tsx`<br>`packages/frontend/src/widgets/graph-canvas/components/forecast-chart.tsx` | Пользователь выполняет как микрошаги, так и игровые такты/сессии; автотест подтверждает бит-в-бит совпадение траекторий `micro` и `logicalTick` при одном `seed`; графики строятся по завершённым игровым тактам. |
| **Этап 3.** Версионируемый шаблон `Drone` *(2–3 недели)* | 1. Типы `SubgraphTemplate` и `SubgraphInstanceMeta` в `@tula/shared-types`.<br>2. `SubgraphTemplateInstantiator` на базе `graph-instantiation-builder.ts` (изолированные ID/префиксы, переназначение `targetPoolId`, `targetNodeId`, `parameters` и локальных токенов в `conditionValue`, вычисление `derivedBindings`).<br>3. Инструмент «Сохранить как шаблон» (Extract Template), инспектор параметров экземпляра, раскрытие примитивов и Detach.<br>4. Персистентность `subgraphTemplates` в БД (`graphs.subgraphTemplates`) и JSON Export/Import. | `packages/shared-types`<br>`packages/frontend/src/features/abstractions/services/graph-instantiation-builder.ts`<br>`packages/frontend/src/state/store/slices/abstraction-slice.ts`<br>`packages/frontend/src/features/graph-import/use-graph-io.ts`<br>`packages/backend/src/modules/graphs/` | 3 экземпляра дрона создаются из шаблона `Drone` без общих внутренних `Pool`; изменение интенсивности согласованно пересчитывает зависимые узлы/рёбра; траектория совпадает с эталонным развёрнутым графом. |
| **Этап 4.** Производительность *(1–2 недели, после замеров)* | 1. Профилирование `DroneStack` (100 / 1000 / 10 000 тактов).<br>2. Оптимизация hot-path `runTicks` (переиспользование `TreeBasedEngine`).<br>3. Параллельный запуск независимых сессий в `simulation-worker.service.ts` с раздельными seed-потоками. | `packages/backend/src/modules/simulation/infrastructure/simulation-worker.service.ts`<br>`packages/simulation-engine/` | Измеренное ускорение пакетных прогонов без нарушения детерминизма и порядка вычислений внутри одной сессии. |

### 5.2. Выявленные технические риски в текущем коде
1. **Потеря рёбер при скрытии дочерних узлов (`flow.tsx`):** сейчас `visibleNodes` фильтрует `nodes` по `!node.data?.hidden`, а в `ReactFlow` передаётся исходный массив `edges` без перепривязки к портам видимого контейнера. Решается чистым проектором `buildCanvasProjection` на Этапе 1.
2. **Нетранзитивная сортировка `parentId` (`use-graph-io.ts`, `use-graph-sync.ts`):** локальное сравнение `a.parentId === b.id` не гарантирует правильный порядок на глубине ≥ 3. Решается заменой на топологическую сортировку на Этапе 1.
3. **Глобальное разрешение имён пулов в `conditionValue` (`condition-utils.ts`):** `getNodesByName` ищет пулы глобально по имени. При инстанцировании шаблона (Этап 3) локальные пулы обязаны получать префикс экземпляра (`L1_battery`, `M1_battery`), а глобальные (`OWNER`, `Q`, `S`, `TICK`) — оставаться в явном списке внешних портов/ссылок.
4. **Расхождение `SimulationService.run` и `SimulationService.step`:** текущий `run()` не переносит `pendingTasks` между шагами. На Этапе 2 многошаговые и тактовые режимы должны строиться исключительно поверх единого маршрута `step`.
