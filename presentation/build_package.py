# -*- coding: utf-8 -*-
"""Сборка единого презентационного пакета из справок K1–K5 + матрицы компетенций.
Обложка (H1) + секции (H2/H3, pagebreak) + страница ссылок → PM_portfolio_presentation.md.
Запуск: python3 presentation/build_package.py (из корня PM-portfolio)."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))

COVER = """---
kicker: ПРЕЗЕНТАЦИОННЫЙ ПАКЕТ
subtitle: Портфолио PM · 5 кейсов + матрица компетенций
---

# Портфолио PM — презентационный пакет

**Формат:** единый пакет для презентации · обложка + 5 кейсов + матрица компетенций
**Кейсы:** К1 операционная модель · К2 запуск бизнеса · К3 клиентопоток · К4 AI-delivery · К5 публичный бюджет
**Голос:** от моего первого лица (без соавторства); значения — measured/документированные, не self-report
**Дисклеймер:** банк анонимен; процессные данные и KB — синтетика; К2 — мой реальный бизнес; К5 — публичные данные бюджета поселения (я председатель комитета, не CFO)

## Содержание

| Раздел | PM-фокус | Ключевой результат |
|---|---|---|
| К1 · Операционная модель отделения | Operational Excellence & Cost Optimization | 20→4 FTE; 40/63→топ-15 за 2 мес |
| К2 · ФитАтлетик: запуск под ключ | Venture Launch & P&L ownership | запуск 3 мес / 2,8 млн ₽; прибыль со 2-го года |
| К3 · Клиентопоток AS-IS→TO-BE | Process Reengineering & CX | 5 рычагов; эффект ~2–2,5 ч/день (сценарно) |
| К4 · FAQ-бот «Заречный» | AI Delivery Governance | сет40 49.88/50; мусор 10/10; 0 criticals (MVP) |
| К5 · Годовой бюджет поселения | Public Financial Governance & Budget Control | дефицит 27,1→4,5 млн ₽; 91,1% программы; R1–R8 |
| Матрица PM-компетенций | все 5 направлений | навыки + расшифровка + уровни L1–L3 |

В этом пакете я объединил краткие справки по пяти моим кейсам и матрицу PM-компетенций. Каждый кейс включает суть в одном предложении, ключевые цифры, мои PM-действия, результат/статус и расшифровку терминов. Уровни в матрице — мой ориентир по артефактам кейсов; финальная калибровка — за мной.
"""

CLOSING = """
## Артефакты и ссылки

- Портфолио: github.com/StealthLe/PM-portfolio — кейсы K1–K5, PM-рамки, presentation/.
- Бот-репо К4: github.com/StealthLe/case1-faq-bot — src/, eval/, demo/ + видео ≤2 мин.
- Презентационные справки: presentation/K1_brief.pdf … K5_brief.pdf.
- Матрица компетенций: presentation/PM_skills_matrix.pdf.

> Единый пакет: обложка + 5 справок + матрица + ссылки. Значения — measured/документированные; К4 формальный гейт-PASS не заявляю (моя слепая проверка не проводилась, генерализация ограничена); К5 — публичные данные, я председатель комитета (не CFO), несводки R1–R8 = надзорная работа моего комитета; синтетика/реальность помечены в каждом кейсе.
"""

SECTIONS = ["K1_brief.md", "K2_brief.md", "K3_brief.md", "K4_brief.md", "K5_brief.md", "PM_skills_matrix.md"]


def strip_frontmatter(text):
    lines = text.split("\n")
    if lines and lines[0].strip() == "---":
        j = 1
        while j < len(lines) and lines[j].strip() != "---":
            j += 1
        lines = lines[j + 1:]
    return "\n".join(lines).strip()


def demote(text):
    out = []
    for ln in text.split("\n"):
        if ln.startswith("## "):
            out.append("### " + ln[3:])
        elif ln.startswith("# "):
            out.append("## " + ln[2:])
        else:
            out.append(ln)
    return "\n".join(out)


parts = [COVER]
for fn in SECTIONS:
    body = demote(strip_frontmatter(open(os.path.join(HERE, fn), encoding="utf-8").read()))
    parts.append("\n<!-- pagebreak -->\n\n" + body + "\n")
parts.append("\n<!-- pagebreak -->\n" + CLOSING)
result = "\n".join(parts)
out = os.path.join(HERE, "PM_portfolio_presentation.md")
open(out, "w", encoding="utf-8").write(result)
print("собрано:", out, "|", len(result), "символов |", result.count("<!-- pagebreak -->"), "pagebreaks")
