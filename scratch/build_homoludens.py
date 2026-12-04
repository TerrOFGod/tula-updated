import copy
import io
import pptx
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml.ns import qn

TPL_PATH = 'docs/me/Шаблон_презентации_Homo_Ludens.pptx'
OUT_PATH = 'docs/me/Homo_Ludens_Presentation.pptx'

# Harmonized light palette matching official Homo Ludens template
KFU_BLUE = RGBColor(0, 79, 139)        # #004F8B
TEAL = RGBColor(14, 148, 168)          # #0E94A8
CORAL = RGBColor(225, 55, 72)          # #E13748
EMERALD = RGBColor(5, 150, 105)        # #059669
AMBER = RGBColor(217, 119, 6)          # #D97706
INDIGO = RGBColor(67, 56, 202)         # #4338CA

DARK_TEXT = RGBColor(30, 41, 59)       # #1E293B
MUTED_TEXT = RGBColor(71, 85, 105)     # #475569
WHITE = RGBColor(255, 255, 255)
CARD_LIGHT = RGBColor(248, 250, 252)   # #F8FAFC
CARD_BLUE = RGBColor(239, 246, 255)    # #EFF6FF
CARD_TEAL = RGBColor(236, 254, 255)    # #ECFEFF
CARD_GREEN = RGBColor(236, 253, 245)   # #ECFDF5
CARD_AMBER = RGBColor(255, 251, 235)   # #FFFBEB
CARD_CORAL = RGBColor(255, 241, 242)   # #FFF1F2
CARD_INDIGO = RGBColor(238, 242, 255)  # #EEF2FF
CODE_BG = RGBColor(241, 245, 249)      # #F1F5F9
BORDER_GRAY = RGBColor(203, 213, 225)  # #CBD5E1


def set_run(run, text, size=13, bold=False, italic=False, color=DARK_TEXT, font_name='Calibri'):
    run.text = text
    run.font.name = font_name
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color


def add_textbox(slide, left, top, width, height, text, size=14, bold=False, italic=False,
                color=DARK_TEXT, align=PP_ALIGN.LEFT, font_name='Calibri'):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.05)
    tf.margin_right = Inches(0.05)
    tf.margin_top = Inches(0.03)
    tf.margin_bottom = Inches(0.03)
    p = tf.paragraphs[0]
    p.alignment = align
    set_run(p.add_run(), text, size=size, bold=bold, italic=italic, color=color, font_name=font_name)
    return tb


def add_card(slide, left, top, width, height, title, bullets, accent=KFU_BLUE,
             bg=CARD_LIGHT, title_size=15, body_size=12, space_after=4):
    card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
    card.adjustments[0] = 0.04
    card.fill.solid()
    card.fill.fore_color.rgb = bg
    card.line.color.rgb = BORDER_GRAY
    card.line.width = Pt(1.0)

    bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(0.07))
    bar.fill.solid()
    bar.fill.fore_color.rgb = accent
    bar.line.fill.background()

    tf = card.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.TOP
    tf.margin_left = Inches(0.18)
    tf.margin_right = Inches(0.16)
    tf.margin_top = Inches(0.15)
    tf.margin_bottom = Inches(0.10)

    p0 = tf.paragraphs[0]
    p0.space_after = Pt(5)
    set_run(p0.add_run(), title, size=title_size, bold=True, color=accent)

    for b in bullets:
        p = tf.add_paragraph()
        p.space_after = Pt(space_after)
        if isinstance(b, tuple):
            lead, rest = b
            set_run(p.add_run(), lead, size=body_size, bold=True, color=DARK_TEXT)
            set_run(p.add_run(), rest, size=body_size, bold=False, color=MUTED_TEXT)
        else:
            set_run(p.add_run(), b, size=body_size, bold=False, color=DARK_TEXT)
    return card


def add_code_card(slide, left, top, width, height, title, lines, accent=INDIGO, font_size=10.0, title_size=13.5):
    card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
    card.adjustments[0] = 0.03
    card.fill.solid()
    card.fill.fore_color.rgb = CODE_BG
    card.line.color.rgb = BORDER_GRAY
    card.line.width = Pt(1.0)

    bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(0.07))
    bar.fill.solid()
    bar.fill.fore_color.rgb = accent
    bar.line.fill.background()

    tf = card.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.TOP
    tf.margin_left = Inches(0.18)
    tf.margin_right = Inches(0.14)
    tf.margin_top = Inches(0.14)
    tf.margin_bottom = Inches(0.10)

    p0 = tf.paragraphs[0]
    p0.space_after = Pt(5)
    set_run(p0.add_run(), title, size=title_size, bold=True, color=accent)

    for ln in lines:
        p = tf.add_paragraph()
        p.space_after = Pt(1.5)
        is_cmt = ln.strip().startswith('//')
        set_run(p.add_run(), ln, size=font_size, bold=False, italic=is_cmt,
                color=MUTED_TEXT if is_cmt else DARK_TEXT, font_name='Consolas')
    return card


def add_badge(slide, left, top, width, height, text, bg_color=KFU_BLUE, text_color=WHITE, size=11):
    sh = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
    sh.adjustments[0] = 0.20
    sh.fill.solid()
    sh.fill.fore_color.rgb = bg_color
    sh.line.fill.background()
    tf = sh.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    set_run(p.add_run(), text, size=size, bold=True, color=text_color)
    return sh


def clone_banner_and_logo(src_slide, dst_slide, logo_blob):
    for sh in src_slide.shapes:
        if sh.shape_type == 6:  # GROUP
            grp_el = copy.deepcopy(sh._element)
            r_embed_attr = qn('r:embed')
            for el in grp_el.iter():
                if r_embed_attr in el.attrib:
                    old_rid = el.attrib[r_embed_attr]
                    orig_rel = src_slide.part.rels[old_rid]
                    new_rid = dst_slide.part.relate_to(orig_rel.target_part, orig_rel.reltype)
                    el.attrib[r_embed_attr] = new_rid
            dst_slide.shapes._spTree.append(grp_el)
            break
    dst_slide.shapes.add_picture(
        io.BytesIO(logo_blob),
        Inches(0.30), Inches(0.40),
        width=Inches(1.38), height=Inches(0.65)
    )


def prepare_content_slide(prs, tpl_slide3, logo_blob, title_text, slide_num, is_first_content=False):
    if is_first_content:
        sl = tpl_slide3
    else:
        sl = prs.slides.add_slide(prs.slide_layouts[1])
        clone_banner_and_logo(tpl_slide3, sl, logo_blob)

    to_remove = []
    for sh in sl.shapes:
        if sh.is_placeholder:
            idx = sh.placeholder_format.idx
            if idx == 0:
                tf = sh.text_frame
                tf.clear()
                tf.word_wrap = True
                p = tf.paragraphs[0]
                set_run(p.add_run(), title_text, size=20.5, bold=True, color=KFU_BLUE, font_name='Arial')
            elif idx == 1:
                to_remove.append(sh._element)
            elif idx == 12:
                tf = sh.text_frame
                tf.clear()
                p = tf.paragraphs[0]
                p.alignment = PP_ALIGN.CENTER
                set_run(p.add_run(), str(slide_num), size=12, bold=True, color=MUTED_TEXT, font_name='Arial')

    for el in to_remove:
        el.getparent().remove(el)

    has_num = any(sh.is_placeholder and sh.placeholder_format.idx == 12 for sh in sl.shapes)
    if not has_num:
        add_textbox(sl, 5.17, 6.90, 3.00, 0.40, str(slide_num), size=12, bold=True,
                    color=MUTED_TEXT, align=PP_ALIGN.CENTER, font_name='Arial')
    return sl


def set_notes(slide, text):
    slide.notes_slide.notes_text_frame.text = text


def move_slide(prs, old_idx, new_idx):
    sldIdLst = prs.slides._sldIdLst
    el = sldIdLst[old_idx]
    sldIdLst.remove(el)
    sldIdLst.insert(new_idx, el)


def main():
    prs = pptx.Presentation(TPL_PATH)
    s_cover = prs.slides[0]
    s_title = prs.slides[1]
    s_content_tpl = prs.slides[2]
    s_end = prs.slides[3]

    logo_blob = None
    for sh in s_content_tpl.shapes:
        if sh.shape_type == 13:
            logo_blob = sh.image.blob
            break
    assert logo_blob is not None, 'Logo not found on template slide 3'

    # --- SLIDE 1: Cover ---
    for sh in s_cover.shapes:
        if sh.has_text_frame and '2025' in sh.text_frame.text:
            tf = sh.text_frame
            tf.clear()
            p = tf.paragraphs[0]
            p.alignment = PP_ALIGN.CENTER
            set_run(p.add_run(), 'Казань, 2026', size=22, bold=True, color=KFU_BLUE, font_name='Arial')
        elif sh.has_text_frame and 'III' in sh.text_frame.text:
            tf = sh.text_frame
            tf.clear()
            p1 = tf.paragraphs[0]
            p1.alignment = PP_ALIGN.CENTER
            set_run(p1.add_run(), 'Всероссийская конференция разработчиков видеоигр\n«Homo ludens»',
                    size=26, bold=True, color=KFU_BLUE, font_name='Arial')
    set_notes(s_cover, 'Заставка конференции «Homo ludens», Казань, 2026.')

    # --- SLIDE 2: Report Title ---
    for sh in s_title.shapes:
        if sh.is_placeholder:
            if sh.placeholder_format.idx == 0:
                tf = sh.text_frame
                tf.clear()
                tf.word_wrap = True
                p = tf.paragraphs[0]
                p.alignment = PP_ALIGN.CENTER
                set_run(p.add_run(),
                        'От дизайн-документа к проверяемой механике:\nлогика, алгоритмы и LLM-синтез формальных моделей в Tula',
                        size=26, bold=True, color=KFU_BLUE, font_name='Arial')
            elif sh.placeholder_format.idx == 1:
                tf = sh.text_frame
                tf.clear()
                tf.word_wrap = True
                for line, sz, bld in [
                    ('Трофимчук Всеволод Тимофеевич', 18, True),
                    ('аспирант ИТИС КФУ (специальность 2.3.8)', 15, False),
                    ('научный руководитель – Кугуракова Влада Владимировна, д.т.н., доцент', 15, False),
                ]:
                    p = tf.add_paragraph() if tf.paragraphs[0].text else tf.paragraphs[0]
                    p.alignment = PP_ALIGN.CENTER
                    set_run(p.add_run(), line, size=sz, bold=bld, color=DARK_TEXT, font_name='Arial')
    set_notes(s_title, 'Добрый день, коллеги! Сегодня я представлю постановку задачи, логический аппарат и алгоритмическую архитектуру синтеза формальных моделей игровых механик из текста дизайн-документов на базе платформы Tula.')

    # --- SLIDE 3: Formalisms (Game -> Mechanic -> Model) ---
    s3 = prepare_content_slide(prs, s_content_tpl, logo_blob,
                               'Формализмы: от видеоигры к механике и графовой модели', 3, is_first_content=True)
    add_textbox(s3, 0.65, 2.25, 12.0, 0.35,
                'Переход от замысла геймдизайнера к алгоритмической проверке требует строгой иерархии представлений:',
                size=13, italic=True, color=MUTED_TEXT)

    add_card(s3, 0.65, 2.75, 3.65, 3.90,
             '1. ИГРА (G)',
             [('Кортеж: ', 'G = ⟨S, A, δ, R, Π, ω, W⟩'),
              ('• S — ', 'пространство игровых состояний'),
              ('• A — ', 'множество действий игрока/системы'),
              ('• δ: S×A → Δ(S) — ', 'стохастические переходы'),
              ('• R, Π — ', 'ресурсы и правила доступа'),
              ('• ω, W — ', 'веса баланса и целевые состояния'),
              ('Ограничение: ', 'пространство S экспоненциально велико для ручного анализа.')],
             accent=KFU_BLUE, bg=CARD_BLUE, title_size=15.5, body_size=12)

    add_card(s3, 4.84, 2.75, 3.65, 3.90,
             '2. МЕХАНИКА (MDA)',
             [('Парадигма MDA: ', 'Mechanics → Dynamics → Aesthetics (Hunicke et al., 2004).'),
              ('Суть: ', 'атомарный цикл правил, ограничений и обратной связи.'),
              ('Ключевые свойства механик:', ''),
              ('• ', 'Управление ресурсами (мана, HP, золото)'),
              ('• ', 'Временная динамика (кулдауны, тики)'),
              ('• ', 'Стохастика (дроп-рейты, криты)')],
             accent=TEAL, bg=CARD_TEAL, title_size=15.5, body_size=12)

    add_card(s3, 9.03, 2.75, 3.65, 3.90,
             '3. МОДЕЛЬ (GD-FST)',
             [('Кортеж: ', 'W = ⟨V, E, ξ_V, ξ_E⟩'),
              ('Определение: ', 'конечный трансдьюсер состояний игрового дизайна.'),
              ('• V = V_ctrl ∪ V_res — ', 'управляющие узлы и пулы'),
              ('• E = E_exec ∪ E_flow — ', 'шаги логики и потоки ресурсов'),
              ('Ценность: ', 'является операционным представлением G и транслируется в DTMC/MDP/CTL.')],
             accent=EMERALD, bg=CARD_GREEN, title_size=15.5, body_size=12)

    for ax in (4.36, 8.55):
        arr = s3.shapes.add_shape(MSO_SHAPE.RIGHT_ARROW, Inches(ax), Inches(4.45), Inches(0.42), Inches(0.35))
        arr.fill.solid()
        arr.fill.fore_color.rgb = CORAL
        arr.line.fill.background()

    set_notes(s3, 'В нашем подходе видеоигра формализуется кортежем G, игровая механика — атомарным циклом правил в парадигме MDA, а рабочим инструментом верификации выступает трансдьюсер GD-FST.')

    # --- SLIDE 4: Existing Solutions + Real Figures ---
    s4 = prepare_content_slide(prs, s_content_tpl, logo_blob,
                               'Существующие решения моделирования игровых механик', 4)
    rows, cols = 6, 5
    tbl_sh = s4.shapes.add_table(rows, cols, Inches(0.65), Inches(2.28), Inches(12.03), Inches(2.15))
    tbl = tbl_sh.table
    for idx_c, w in enumerate([2.65, 2.15, 2.40, 2.35, 2.48]):
        tbl.columns[idx_c].width = Inches(w)

    tdata = [
        ['Инструмент / нотация', 'Ресурсные потоки', 'Время и вероятности', 'Формальная верификация', 'Порог для дизайнера'],
        ['Machinations (Дорманс)', 'Да (наглядно)', 'Ограниченно (шаги)', 'Нет (только симуляция)', 'Низкий'],
        ['Сети Петри (TPN / SPN)', 'Через фишки', 'Да (расширения)', 'Да (достижимость)', 'Высокий'],
        ['UML State Machines', 'Нет явно', 'Нет вероятностей', 'Ограниченно', 'Средний'],
        ['NuSMV / PRISM / SPIN', 'Вручную (переменные)', 'Да (LTL / CTL / PCTL)', 'Да (полная проверка)', 'Очень высокий'],
        ['Tula (GD-FST)', 'Да (узлы POOL / E_flow)', 'Да (DELAY + RANDOM)', 'Да (авто-трансляция)', 'Низкий (визуальный)'],
    ]
    for r_i, row in enumerate(tdata):
        for c_i, val in enumerate(row):
            cell = tbl.cell(r_i, c_i)
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            cell.text = val
            p = cell.text_frame.paragraphs[0]
            p.alignment = PP_ALIGN.LEFT if c_i == 0 else PP_ALIGN.CENTER
            cell.fill.solid()
            if r_i == 0:
                cell.fill.fore_color.rgb = KFU_BLUE
                set_run(p.runs[0], val, size=11, bold=True, color=WHITE)
            elif r_i == 5:
                cell.fill.fore_color.rgb = CARD_GREEN
                set_run(p.runs[0], val, size=11, bold=True, color=EMERALD if c_i > 0 else DARK_TEXT)
            else:
                cell.fill.fore_color.rgb = CARD_LIGHT if r_i % 2 == 1 else WHITE
                set_run(p.runs[0], val, size=10.5, bold=(c_i == 0), color=DARK_TEXT)

    for left, title_img, img_path, img_w in [
        (0.65, 'Пример диаграммы Machinations (боевая механика)', 'docs/me/tula_assets/machinations.png', 3.31),
        (6.83, 'Эквивалентная временная сеть Петри (высокая сложность графа)', 'docs/me/tula_assets/petri.png', 3.40),
    ]:
        box = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(4.55), Inches(5.85), Inches(2.22))
        box.adjustments[0] = 0.03
        box.fill.solid()
        box.fill.fore_color.rgb = WHITE
        box.line.color.rgb = BORDER_GRAY
        box.line.width = Pt(1.0)
        s4.shapes.add_picture(img_path, Inches(left + (5.85 - img_w) / 2.0), Inches(4.62), height=Inches(1.75))
        add_textbox(s4, left + 0.1, 6.40, 5.65, 0.32, title_img, size=10.5, italic=True,
                    color=MUTED_TEXT, align=PP_ALIGN.CENTER)

    set_notes(s4, 'Сравнение существующих решений показывает разрыв: Machinations не поддерживают строгую верификацию, а сети Петри и верификаторы сложны для геймдизайнеров. Платформа Tula объединяет визуальный уровень дизайна и формальные бэкенды.')

    # --- SLIDE 5: Tula Platform Visuals + Software Stack ---
    s5 = prepare_content_slide(prs, s_content_tpl, logo_blob,
                               'Платформа Tula: визуальный язык и программный стек', 5)

    # Top-left: Tula primitives
    add_card(s5, 0.65, 2.28, 5.45, 2.95,
             'Визуальные примитивы GD-FST', [],
             accent=KFU_BLUE, bg=CARD_LIGHT, title_size=14)
    s5.shapes.add_picture('docs/me/tula_assets/tula_primitives.png', Inches(0.85), Inches(2.74), width=Inches(5.05))
    add_textbox(s5, 0.80, 4.86, 5.15, 0.32,
                'SOURCE, POOL, GATE, RANDOM, DELAY, END + потоки E_exec / E_flow',
                size=10.5, italic=True, color=MUTED_TEXT, align=PP_ALIGN.CENTER)

    # Top-right: Real Tula editor model
    add_card(s5, 6.30, 2.28, 6.38, 2.95,
             'Боевая механика в интерфейсе редактора Tula', [],
             accent=EMERALD, bg=CARD_LIGHT, title_size=14)
    s5.shapes.add_picture('docs/me/tula_assets/tula_editor.png', Inches(6.48), Inches(2.74), width=Inches(5.70))
    add_textbox(s5, 6.45, 4.96, 6.08, 0.25,
                'Единая модель для визуализации, симуляции и генерации кода верификаторов',
                size=10, italic=True, color=MUTED_TEXT, align=PP_ALIGN.CENTER)

    # Bottom 4 software stack boxes
    stack_boxes = [
        (0.65, 'frontend', 'Next.js / React — редактор графов и визуализация трасс', KFU_BLUE, CARD_BLUE),
        (3.71, 'backend + shared-schema', 'NestJS API, версионирование графов и JSON Schema GD-FST', TEAL, CARD_TEAL),
        (6.77, '@tula/graph-engine', 'tarjan.ts (тупики), reachability.ts, louvain.ts (кластеры)', INDIGO, CARD_INDIGO),
        (9.83, 'verification & simulation', 'smv.ts, promela.ts, prism.ts, xml-nta.ts + SimTrace (SMC)', EMERALD, CARD_GREEN),
    ]
    for bx, btitle, bdesc, bacc, bbg in stack_boxes:
        add_card(s5, bx, 5.38, 2.86, 1.38, btitle, [bdesc],
                 accent=bacc, bg=bbg, title_size=12.5, body_size=10.5, space_after=2)

    set_notes(s5, 'На слайде показаны примитивы и реальный интерфейс Tula, а внизу — программный стек монорепозитория: фронтенд, бэкенд со схемой shared-schema, графовый движок и транспиляторы в NuSMV, SPIN, PRISM и UPPAAL. Задача нашей работы — встроить перед ними модуль синтеза моделей из GDD.')

    # --- SLIDE 6: Formal Problem Statement & LLM Failure Taxonomy ---
    s6 = prepare_content_slide(prs, s_content_tpl, logo_blob,
                               'Постановка задачи синтеза и таксономия отказов LLM', 6)

    add_card(s6, 0.65, 2.30, 12.03, 1.48,
             'Математическая постановка задачи',
             [('Дано: ', 'текстовое описание механики T ∈ L_NL и множество формальных требований Φ = {φ_safe, φ_live, φ_prob}.'),
              ('Требуется синтезировать оператор: ', 'F : L_NL × Φ → W,  возвращающий графовый трансдьюсер W, который удовлетворяет одновременно синтаксической схеме (W ⊢ G_schema) и темпоральной спецификации (W ⊨ Φ).')],
             accent=KFU_BLUE, bg=CARD_BLUE, title_size=15, body_size=12.5, space_after=4)

    add_textbox(s6, 0.65, 3.88, 12.03, 0.34,
                'Почему прямая генерация LLM (zero-shot) не решает задачу — таксономия отказов из 4 классов:',
                size=13, bold=True, color=DARK_TEXT)

    tax_cards = [
        (0.65, '1. Синтаксис AST', ['Невалидный JSON, пропуск обязательных полей FAST-GM, некорректные типы узлов и рёбер.'], AMBER, CARD_AMBER),
        (3.71, '2. Топология графа', ['Изолированные компоненты, «висячие» ссылки edges, отсутствие достижимости из SOURCE.'], CORAL, CARD_CORAL),
        (6.77, '3. Стохастика', ['Нарушение нормировки весов в узлах RANDOM: ∑ w(e_i) ≠ 1.0 или отрицательные веса.'], INDIGO, CARD_INDIGO),
        (9.83, '4. Семантика логики', ['Скрытые дедлоки, софт-локи квестов, переполнение пулов C_max, обход ограничений.'], KFU_BLUE, CARD_LIGHT),
    ]
    for cx, ct, cb, ca, cbg in tax_cards:
        add_card(s6, cx, 4.28, 2.86, 2.48, ct, cb,
                 accent=ca, bg=cbg, title_size=13.5, body_size=11.5, space_after=4)

    set_notes(s6, 'Мы формализуем задачу синтеза не просто как перевод текста в JSON, а как поиск модели, одновременно валидной по схеме и удовлетворяющей формальной спецификации Φ. При этом ошибки LLM разделяются на четыре чётких класса — от синтаксиса до семантических дедлоков.')

    # --- SLIDE 7: LLM Synthesis Architecture (2-Stage + Constrained Decoding) ---
    s7 = prepare_content_slide(prs, s_content_tpl, logo_blob,
                               'Архитектура LLM-синтеза: декомпозиция и Constrained Decoding', 7)

    add_card(s7, 0.65, 2.32, 5.85, 2.05,
             'Этап 1. Семантическое извлечение → FAST-GM IR',
             [('Вход: ', 'фрагмент GDD (естественный язык).'),
              ('Задача LLM: ', 'выделить сущности (ресурсы, состояния, вероятности, триггеры) в промежуточное представление FAST-GM IR без построения топологии графа.'),
              ('Эффект: ', 'снижение когнитивной нагрузки на модель и явная фиксация пулов и параметров до генерации рёбер.')],
             accent=TEAL, bg=CARD_TEAL, title_size=14, body_size=11.5, space_after=3)

    add_card(s7, 0.65, 4.52, 5.85, 2.25,
             'Этап 2. Grammar-Constrained Decoding → JSON-AST',
             [('Механизм: ', 'генерация графа под управлением конечного автомата грамматики JSON Schema (@tula/shared-schema).'),
              ('Принцип работы: ', 'на каждом шаге декодирования логиты токенов, нарушающих схему (недопустимый type или структура ребра), маскируются значением −∞.'),
              ('Гарантия: ', 'класс синтаксических ошибок AST (Класс 1) исключается конструктивно на уровне генерации токенов.')],
             accent=KFU_BLUE, bg=CARD_BLUE, title_size=14, body_size=11.5, space_after=3)

    add_code_card(s7, 6.72, 2.32, 5.96, 4.45,
                  'Проекция в типизированный JSON-AST (фрагмент GD-FST)',
                  ['// Правило: "Удар тратит 20 маны; крит 25% возвращает 10 маны"',
                   '{',
                   '  "nodes": [',
                   '    { "id": "src",  "type": "SOURCE" },',
                   '    { "id": "mana", "type": "POOL", "init": 100, "max": 100 },',
                   '    { "id": "cast", "type": "GATE", "guard": "mana >= 20" },',
                   '    { "id": "crit", "type": "RANDOM" },',
                   '    { "id": "nrm",  "type": "END" },',
                   '    { "id": "crt",  "type": "END" }',
                   '  ],',
                   '  "edges": [',
                   '    { "from": "src",  "to": "cast", "kind": "EXEC" },',
                   '    { "from": "mana", "to": "cast", "kind": "FLOW", "delta": -20 },',
                   '    { "from": "cast", "to": "crit", "kind": "EXEC" },',
                   '    { "from": "crit", "to": "nrm",  "kind": "EXEC", "weight": 0.75 },',
                   '    { "from": "crit", "to": "crt",  "kind": "EXEC", "weight": 0.25 },',
                   '    { "from": "crt",  "to": "mana", "kind": "FLOW", "delta": +10 }',
                   '  ]',
                   '}'],
                  accent=INDIGO, font_size=9.5, title_size=13.5)

    set_notes(s7, 'Чтобы устранить первый класс ошибок на корню, мы разбиваем генерацию на два этапа. Сначала LLM выделяет сущности в промежуточное представление FAST-GM, а затем формирует граф в режиме Grammar-Constrained Decoding по строгой схеме shared-schema, где невалидные токены маскируются.')

    # --- SLIDE 8: Formal Logic of Checks (LTL / CTL / PCTL) ---
    s8 = prepare_content_slide(prs, s_content_tpl, logo_blob,
                               'Формальная логика проверок: темпоральные спецификации Φ', 8)
    add_textbox(s8, 0.65, 2.25, 12.0, 0.35,
                'Семантическая корректность графа задаётся набором темпоральных формул Φ и проверяется через транспиляторы Tula:',
                size=13, italic=True, color=MUTED_TEXT)

    add_card(s8, 0.65, 2.70, 3.85, 4.05,
             '1. Безопасность (Safety — CTL/LTL)',
             [('Смысл: ', '«плохое состояние никогда не наступит».'),
              ('Типовые формулы:', ''),
              ('• Отсутствие тупиков (deadlock):', ''),
              ('  AG ( ¬deadlock )', ''),
              ('• Границы ресурсных пулов:', ''),
              ('  AG ( 0 ≤ mana ≤ C_max )', ''),
              ('• Защита от отрицательного баланса:', ''),
              ('  AG ( cast → mana ≥ 20 )', ''),
              ('Бэкенд: ', 'smv.ts (NuSMV), promela.ts (SPIN).')],
             accent=KFU_BLUE, bg=CARD_BLUE, title_size=14.5, body_size=11.5, space_after=4)

    add_card(s8, 4.74, 2.70, 3.85, 4.05,
             '2. Живучесть (Liveness — LTL)',
             [('Смысл: ', '«хорошее событие рано или поздно произойдёт».'),
              ('Типовые формулы:', ''),
              ('• Отсутствие софт-локов цикла:', ''),
              ('  AG ( start → AF end )', ''),
              ('• Справедливость отката (кулдаун):', ''),
              ('  G ( cooldown_active → F ready )', ''),
              ('• Достижимость всех веток механики:', ''),
              ('  EF ( hit_crit )', ''),
              ('Бэкенд: ', 'NuSMV, SPIN, tarjan.ts (SCC).')],
             accent=TEAL, bg=CARD_TEAL, title_size=14.5, body_size=11.5, space_after=4)

    add_card(s8, 8.83, 2.70, 3.85, 4.05,
             '3. Вероятности (PCTL / SMC)',
             [('Смысл: ', 'количественные гарантии стохастических исходов на DTMC.'),
              ('Типовые формулы:', ''),
              ('• Ограниченная достижимость (гарант):', ''),
              ('  P ≥ 0.95 [ F ≤ 90 legendary ]', ''),
              ('• Риск разорения / исчерпания:', ''),
              ('  P ≤ 0.05 [ F ≤ k (pool = 0) ]', ''),
              ('• Частота критических событий:', ''),
              ('  P = ? [ G_win ]', ''),
              ('Бэкенд: ', 'prism.ts (PRISM) и SimTrace (SMC).')],
             accent=EMERALD, bg=CARD_GREEN, title_size=14.5, body_size=11.5, space_after=4)

    set_notes(s8, 'Что касается логической части, формальные требования Φ разделяются на три класса: инварианты безопасности CTL/LTL против переполнений и тупиков, свойства живучести против софт-локов и вероятностные свойства PCTL для гача-систем и лут-таблиц.')

    # --- SLIDE 9: Two-Level CEGAR Algorithm (Pseudocode + Diagram) ---
    s9 = prepare_content_slide(prs, s_content_tpl, logo_blob,
                               'Двухуровневый алгоритм CEGAR-синтеза (псевдокод и контур)', 9)

    add_code_card(s9, 0.65, 2.32, 6.45, 4.45,
                  'Алгоритм CEGAR_Synthesize(T, Φ, G_schema, K_max)',
                  ['1:  IR ← LLM_Extract_FAST_GM(T)',
                   '2:  P_0 ← BuildConstrainedPrompt(T, IR, G_schema); Visited ← ∅',
                   '3:  for k = 0 .. K_max - 1 do',
                   '4:      W_k ← LLM_Decode_Constrained(P_k, G_schema)',
                   '5:      if hash(W_k) ∈ Visited then P_k ← Diversify(P_k); continue',
                   '6:      Visited ← Visited ∪ {hash(W_k)}',
                   '        // Уровень 1: быстрый структурный оракул O(|V|+|E|)',
                   '7:      D_syn ← ValidateSchema(W_k, G_schema) ∪ TarjanSCC(W_k)',
                   '8:      if D_syn ≠ ∅ then',
                   '9:          P_{k+1} ← ApplyFeedback(P_k, W_k, D_syn); continue',
                   '        // Уровень 2: глубокая семантическая верификация',
                   '10:     M_k ← Transpile(W_k)   // smv.ts / prism.ts / SimTrace',
                   '11:     (ok, σ) ← ModelCheck(M_k, Φ)',
                   '12:     if ok then return W_k   // Гарантия: W_k ⊢ G_schema ∧ W_k ⊨ Φ',
                   '13:     Δ_patch ← LiftCounterexample(σ, W_k, Φ)',
                   '14:     P_{k+1} ← PatchPrompt(P_k, W_k, Δ_patch)',
                   '15: return FAIL  // Требуется уточнение неоднозначного GDD'],
                  accent=KFU_BLUE, font_size=9.5, title_size=13)

    diag_box = s9.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(7.28), Inches(2.32), Inches(5.40), Inches(4.45))
    diag_box.adjustments[0] = 0.03
    diag_box.fill.solid()
    diag_box.fill.fore_color.rgb = WHITE
    diag_box.line.color.rgb = BORDER_GRAY
    diag_box.line.width = Pt(1.0)
    s9.shapes.add_picture('docs/me/pipeline_lobachevsky.png', Inches(7.38), Inches(2.75), width=Inches(5.20))
    add_textbox(s9, 7.38, 5.25, 5.20, 1.35,
                'Ключевая идея двухуровневой фильтрации:\n'
                '• Уровень 1 отсеивает топологические и вероятностные дефекты за миллисекунды, не запуская тяжёлый Model Checker.\n'
                '• Уровень 2 вызывается только для синтаксически здоровых графов.\n'
                '• Множество Visited предотвращает осцилляции LLM.',
                size=10.5, color=MUTED_TEXT, align=PP_ALIGN.LEFT)

    set_notes(s9, 'В основе метода лежит двухуровневый алгоритм CEGAR. Первый уровень за линейное время отсекает разрывы, тупики Тарьяна и дисбалансы RANDOM, не тратя ресурсы на запуск NuSMV. И только прошедший его граф транспилируется на второй уровень — для полной темпоральной проверки.')

    # --- SLIDE 10: Counterexample Lifting & JSON Patch ---
    s10 = prepare_content_slide(prs, s_content_tpl, logo_blob,
                                'Counterexample Lifting: перевод контрпримера в локальный патч', 10)

    add_card(s10, 0.65, 2.30, 12.03, 1.15,
             'Проблема обратной связи: почему нельзя подавать «сырой» вывод NuSMV/SPIN напрямую в LLM',
             [('Шум транспиляции: ', 'сырой контрпример содержит низкоуровневые булевы регистры SMV, а просьба «перегенерируй граф заново» приводит к потере уже корректных веток и регрессии ошибок.')],
             accent=CORAL, bg=CARD_CORAL, title_size=14, body_size=12, space_after=2)

    add_card(s10, 0.65, 3.65, 3.65, 3.10,
             '1. Трасса ошибки σ',
             [('Выход верификатора: ', 'последовательность состояний (s_0 → s_1 → … → s_k), нарушающая формулу φ ∈ Φ.'),
              ('Пример: ', 'переполнение переменной mana_pool = 110 > C_max при срабатывании крита.')],
             accent=AMBER, bg=CARD_AMBER, title_size=14.5, body_size=11.5, space_after=5)

    add_card(s10, 4.84, 3.65, 3.65, 3.10,
             '2. Оператор лифтинга L(σ, W_k)',
             [('Маппинг трассы: ', 'использование таблицы трассировки транспилятора для обратного отображения шага перехода на node_id и edge_id в GD-FST.'),
              ('Локализация: ', 'выделяется минимальный дефектный подграф и нарушенный guard.')],
             accent=TEAL, bg=CARD_TEAL, title_size=14.5, body_size=11.5, space_after=5)

    add_card(s10, 9.03, 3.65, 3.65, 3.10,
             '3. Хирургический JSON Patch',
             [('Формат RFC 6902: ', 'LLM генерирует не весь граф, а точечные операции replace / add над дефектным узлом.'),
              ('Плюс: ', 'остальная топология графа сохраняется инвариантной между итерациями.')],
             accent=EMERALD, bg=CARD_GREEN, title_size=14.5, body_size=11.5, space_after=5)

    for ax in (4.36, 8.55):
        arr = s10.shapes.add_shape(MSO_SHAPE.RIGHT_ARROW, Inches(ax), Inches(5.00), Inches(0.42), Inches(0.35))
        arr.fill.solid()
        arr.fill.fore_color.rgb = KFU_BLUE
        arr.line.fill.background()

    set_notes(s10, 'Тонкий инженерный момент алгоритма — Counterexample Lifting. Вместо того чтобы скармливать нейросети сырой дамп NuSMV и просить переписать всё с нуля, оператор лифтинга проецирует трассу ошибки на конкретные ID узлов и рёбер GD-FST, а LLM выдаёт хирургический JSON Patch по стандарту RFC 6902.')

    # --- SLIDE 11: Constructive Step-by-Step Trace ---
    s11 = prepare_content_slide(prs, s_content_tpl, logo_blob,
                                'Конструктивный разбор работы алгоритма (иллюстративный пример)', 11)

    add_card(s11, 0.65, 2.28, 12.03, 0.92,
             'Конструктивный иллюстративный пример: трассировка шагов алгоритма',
             [('Входное правило GDD: ', '«Способность тратит 20 маны (пул 0..100); шанс крита 25%; при крите возвращается +10 маны».  Инвариант Φ: AG (0 ≤ mana ≤ 100).')],
             accent=INDIGO, bg=CARD_INDIGO, title_size=13, body_size=11.5, space_after=2)

    add_card(s11, 0.65, 3.38, 3.85, 3.38,
             'Итерация 0: Черновик LLM',
             [('Генерация JSON-AST:', ''),
              ('• ', 'Узел mana (POOL, max=100), узел crit (RANDOM).'),
              ('• ', 'Дефект A (стохастика): веса crit заданы как 0.25 и 0.80 (∑ = 1.05).'),
              ('• ', 'Дефект B (семантика): ребро возврата +10 маны не ограничивает потолок max=100.')],
             accent=CORAL, bg=CARD_CORAL, title_size=14, body_size=11.5, space_after=4)

    add_card(s11, 4.74, 3.38, 3.85, 3.38,
             'Диагностика оракулов',
             [('Уровень 1 (SchemaValidator):', ''),
              ('→ ', 'ERR_PROB_SUM(node="crit", sum=1.05, expected=1.0).'),
              ('После правки A → Уровень 2 (NuSMV):', ''),
              ('→ ', 'Контрпример σ: при старте mana=95 → -20 → +10 → переход к потолку 100 нарушен (или переполнение без clamp/guard).')],
             accent=AMBER, bg=CARD_AMBER, title_size=14, body_size=11.5, space_after=4)

    add_card(s11, 8.83, 3.38, 3.85, 3.38,
             'Итерация 1: JSON Patch → PASS',
             [('Применяемые патчи (RFC 6902):', ''),
              ('• ', '{"op":"replace", "path":"/edges/3/weight", "value":0.75}'),
              ('• ', '{"op":"add", "path":"/edges/5/guard", "value":"clamp(0,100)"}'),
              ('Итог: ', 'D_syn = ∅ и NuSMV подтверждает AG(0 ≤ mana ≤ 100) → возврат W*.')],
             accent=EMERALD, bg=CARD_GREEN, title_size=14, body_size=11.5, space_after=4)

    set_notes(s11, 'Рассмотрим работу алгоритма на конкретном иллюстративном примере механики с возвратом маны при крите. На нулевой итерации валидатор первого уровня ловит сумму вероятностей 1.05, а после её исправления NuSMV находит нарушение верхней границы пула, которое закрывается локальным патчем.')

    # --- SLIDE 12: Theoretical Guarantees & Probabilistic Bounds ---
    s12 = prepare_content_slide(prs, s_content_tpl, logo_blob,
                                'Теоретические гарантии и вероятностные оценки', 12)

    add_card(s12, 0.65, 2.32, 3.85, 4.45,
             '1. Частичная корректность',
             [('Утверждение:', ''),
              ('  Если алгоритм возвращает граф W*, то конструктивно гарантировано:', ''),
              ('  W* ⊢ G_schema ∧ W* ⊨ Φ.', ''),
              ('Обоснование:', ''),
              ('• ', 'Оракул Уровня 1 детерминированно проверяет связность, типизацию потоков и сумму весов RANDOM.'),
              ('• ', 'Оракул Уровня 2 проверяет формулы Φ полными алгоритмами Model Checking.')],
             accent=KFU_BLUE, bg=CARD_BLUE, title_size=14.5, body_size=11.5, space_after=4)

    add_card(s12, 4.74, 2.32, 3.85, 4.45,
             '2. Конечная завершаемость',
             [('Утверждение:', ''),
              ('  Цикл строго ограничен K_max итерациями; осцилляции исключены множеством Visited.', ''),
              ('Верхняя оценка времени:', ''),
              ('  T ≤ K_max · (T_LLM + O(|V|+|E|) + T_MC)', ''),
              ('Обработка отказа (FAIL):', ''),
              ('• ', 'При исчерпании K_max выдаётся структурированный отчёт о противоречии или неполноте текста GDD.')],
             accent=TEAL, bg=CARD_TEAL, title_size=14.5, body_size=11.5, space_after=4)

    add_card(s12, 8.83, 2.32, 3.85, 4.45,
             '3. PAC-оценка для SimTrace (SMC)',
             [('Проблема масштабирования:', ''),
              ('• ', 'Точный расчёт PCTL в PRISM на DTMC имеет сложность O(|S|²) на каждую итерацию.'),
              ('Решение (двухфазный оракул):', ''),
              ('• ', 'Внутри цикла используется быстрый SMC-оракул SimTrace с порогом прогонов по неравенству Хёффдинга:'),
              ('  N* ≥ ⌈ ln(2·m·K / δ) / (2·ε²) ⌉', ''),
              ('• ', 'PRISM вызывается однократно на финальном графе (гарантия ≥ 1 − δ).')],
             accent=EMERALD, bg=CARD_GREEN, title_size=14.5, body_size=11.5, space_after=4)

    set_notes(s12, 'Остановимся отдельно на математических гарантиях проектируемого метода. Во-первых, это частичная корректность — ни один граф с нарушением схемы или формул Ф не пройдёт на выход. Во-вторых, конечная завершаемость за K_max шагов с защитой от зацикливания. В-третьих, для сложных стохастических моделей внутри цикла вместо дорогого PRISM используется статистический оракул SimTrace с PAC-границей по неравенству Хёффдинга, а PRISM вызывается однократно в конце.')

    # --- SLIDE 13: Implementation Plan & Future Evaluation ---
    s13 = prepare_content_slide(prs, s_content_tpl, logo_blob,
                                'План реализации и будущей апробации', 13)

    add_card(s13, 0.65, 2.32, 3.85, 2.60,
             'Гача и лут-экономика',
             [('Ориентир: ', 'Genshin Impact'),
              ('Механика: ', 'стохастический выбор редкости (3★/4★/5★) и счётчик гаранта («pity»).'),
              ('Фокус анализа: ', 'точность генерации узлов RANDOM и ограниченных PCTL-свойств.')],
             accent=AMBER, bg=CARD_AMBER, title_size=14.5, body_size=11.5, space_after=4)

    add_card(s13, 4.74, 2.32, 3.85, 2.60,
             'Выносливость и кулдауны',
             [('Ориентиры: ', 'Dark Souls, Hades'),
              ('Механика: ', 'расход стамины, временные окна отката способностей (DELAY).'),
              ('Фокус анализа: ', 'разделение потоков E_flow и E_exec, отсутствие блокировок.')],
             accent=TEAL, bg=CARD_TEAL, title_size=14.5, body_size=11.5, space_after=4)

    add_card(s13, 8.83, 2.32, 3.85, 2.60,
             'Колодостроение и ресурсы',
             [('Ориентир: ', 'Slay the Spire'),
              ('Механика: ', 'добор/сброс карт, генерация и трата энергии за ход.'),
              ('Фокус анализа: ', 'замкнутость ресурсных циклов и пределы пулов C_max.')],
             accent=INDIGO, bg=CARD_BLUE, title_size=14.5, body_size=11.5, space_after=4)

    add_card(s13, 0.65, 5.08, 12.03, 1.68,
             'Дорожная карта и методика предстоящих экспериментов',
             [('1. Программная реализация: ', 'создание сервиса LLM Synthesis Service в NestJS backend платформы Tula (Constrained Decoding + Counterexample Lifting + JSON Patch).'),
              ('2. Сбор эталонного корпуса: ', 'формирование набора текстовых описаний GDD и эталонных формальных спецификаций Φ по указанным архетипам.'),
              ('3. Критерии оценки гипотез: ', 'сравнение Pass@1 (zero-shot) vs CEGAR Success Rate, измерение среднего числа итераций до сходимости и профиля ошибок (Классы 1–4).')],
             accent=EMERALD, bg=CARD_GREEN, title_size=14, body_size=11.5, space_after=3)

    set_notes(s13, 'На этом слайде представлен план предстоящих работ. Мы соберём эталонный корпус текстовых механик по трём ключевым игровым архетипам, реализуем сервис синтеза в бэкенде Tula и проведём сравнительные эксперименты по доле валидных моделей и числу итераций сходимости.')

    # --- SLIDE 14: Related Work (GOST, including all Kugurakova papers on Tula, G, FAST-GM, GD-FST) ---
    s14 = prepare_content_slide(prs, s_content_tpl, logo_blob,
                                'Связанные работы (библиография по ГОСТ)', 14)

    # Left column: KFU Scientific School (Tula, G, FAST-GM, GD-FST)
    left_bib = [
        '1. Кугуракова, В. В. A Formal Approach to Spatio-Temporal Modeling of Game Systems / В. В. Кугуракова // Учён. зап. Казан. ун-та. Сер. Физ.-мат. науки. – 2024. – Т. 166, № 4. – С. 532–554.',
        '2. Кугуракова, В. В. Видеоигра как информационная система: научные основания и классификация задач / В. В. Кугуракова // Информационное общество. – 2026. – № 4. – С. 105–122.',
        '3. Кугуракова, В. В. Граф зависимостей игровых механик как аналитический объект / В. В. Кугуракова // Геймификация, игры, креативные индустрии. – 2026. – Т. 1, № 1. – С. 46–54.',
        '4. Кугуракова, В. В. Проверка бисимуляционной эквивалентности формальных моделей игровых механик / В. В. Кугуракова // Программные системы: теория и приложения. – 2026. (в печати).',
        '5. Kugurakova, V. V. Correctness of Translation of Formal Game Mechanic Models into Temporal Logics / V. V. Kugurakova // Lobachevskii J. Math. – 2026. (accepted).',
        '6. Рахманкулова, В. Р. Онлайн-инструмент Tula для балансировки видеоигр / В. Р. Рахманкулова, В. В. Кугуракова // Электронные библиотеки. – 2024. – Т. 28, № 4. – С. 903–930.',
        '7. Rakhmankulova, V. R. Tula Online Tool for Balancing Video Games / V. R. Rakhmankulova, V. V. Kugurakova // Autom. Doc. Math. Linguist. – 2025. – Vol. 59, Suppl. 4. – P. S344–S356.',
        '8. Кугуракова, В. В. Визуальное моделирование игровых механик в инструменте Tula: темпоральные и вероятностные аспекты / В. В. Кугуракова, В. Т. Трофимчук // Электронные библиотеки. – 2026. – Т. 29, № 5. – С. 1–27.',
        '9. Шубин, А. В. Designing a Tool for Creating Gameplay through the Systematization of Game Mechanics / А. В. Шубин, В. В. Кугуракова // Autom. Doc. Math. Linguist. – 2024. – Vol. 58, Suppl. 5. – P. S299–S306.',
        '10. Свидетельство о гос. регистрации программы для ЭВМ № 2024686381. Платформа Tula / В. В. Кугуракова ; правообладатель КФУ. – Зарег. в Роспатенте, 2024.',
    ]
    add_card(s14, 0.65, 2.28, 6.75, 4.50,
             'Работы школы КФУ (Tula, G, FAST-GM, GD-FST)', left_bib,
             accent=KFU_BLUE, bg=CARD_LIGHT, title_size=12.5, body_size=8.2, space_after=2.2)

    # Right column: Foundational Works (Model Checking, CEGAR, LLM, Game Design)
    right_bib = [
        '11. Кларк, Э. М. Верификация моделей программ: Model Checking / Э. М. Кларк, О. Грамберг, Д. Пелед. – М.: МЦНМО, 2002. – 416 с.',
        '12. Шелл, Дж. Искусство геймдизайна: книга линз / Дж. Шелл. – М.: Бомбора, 2019. – 544 с.',
        '13. Brown, T. Language Models are Few-Shot Learners / T. Brown [et al.] // Advances in Neural Information Processing Systems (NeurIPS). – 2020. – Vol. 33. – P. 1877–1901.',
        '14. Clarke, E. M. Counterexample-guided abstraction refinement for symbolic model checking / E. M. Clarke [et al.] // Journal of the ACM. – 2003. – Vol. 50, № 5. – P. 752–794.',
        '15. Dormans, J. Engineering Emergence: Applied Theory for Game Design / J. Dormans. – Amsterdam: Creative Next, 2012. – 258 p.',
        '16. Hunicke, R. MDA: A Formal Approach to Game Design and Game Research / R. Hunicke, M. LeBlanc, R. Zubek // Proc. AAAI Workshop on Challenges in Game AI. – 2004. – P. 1–5.',
    ]
    add_card(s14, 7.55, 2.28, 5.13, 4.50,
             'Фундаментальные работы (Model Checking, LLM, MDA)', right_bib,
             accent=TEAL, bg=CARD_LIGHT, title_size=12.5, body_size=9.2, space_after=5.0)

    set_notes(s14, 'На слайде приведены связанные работы, оформленные по ГОСТ: в левой колонке — цикл работ научной школы КФУ под руководством В. В. Кугураковой по кортежной модели G, формализмам FAST-GM, GD-FST и платформе Tula; в правой — классические труды по Model Checking, CEGAR, языковым моделям и теории геймдизайна.')

    # --- SLIDE 15: Move official template slide 4 ("Спасибо за внимание!") to the end ---
    # Currently slides: [0] cover, [1] title, [2] s3, [3] s_end, [4..14] s4..s14
    move_slide(prs, 3, len(prs.slides) - 1)
    s15 = prs.slides[14]
    for sh in s15.shapes:
        if sh.is_placeholder and sh.placeholder_format.idx == 1:
            tf = sh.text_frame
            tf.clear()
            tf.word_wrap = True
            for line, sz, bld in [
                ('Трофимчук Всеволод Тимофеевич', 18, True),
                ('vtrofimchuk@kpfu.ru', 16, False),
                ('ИТИС Казанский (Приволжский) федеральный университет', 15, False),
            ]:
                p = tf.add_paragraph() if tf.paragraphs[0].text else tf.paragraphs[0]
                p.alignment = PP_ALIGN.CENTER
                set_run(p.add_run(), line, size=sz, bold=bld, color=DARK_TEXT, font_name='Arial')
    set_notes(s15, 'Спасибо за внимание! Буду рад ответить на ваши вопросы.')

    prs.save(OUT_PATH)
    print('Successfully generated:', OUT_PATH, 'slides:', len(prs.slides))


if __name__ == '__main__':
    main()
