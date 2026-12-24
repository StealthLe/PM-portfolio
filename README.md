# PM-portfolio

Кейсы по управлению проектами и процессами: банковская операционка, финтех, запуск малого бизнеса, AI-продукты.

| Кейс | Тема | PM Focus Area | Артефакты |
|---|---|---|---|
| [К1 · Реинжиниринг операционной модели отделения](cases/k1-operating-model/) | процессы · операционная модель · KPI · качество | Operational Excellence & Cost Optimization | 1-стр. PDF · пакет A1–A6 · PM-рамка |
| [К2 · ФитАтлетик: запуск зала под ключ](cases/k2-gym-launch/) | малый бизнес · запуск · операционная модель | Venture Launch & Operations Setup / P&L ownership | Case PDF · PM-рамка |
| [К3 · Клиентопоток AS-IS → TO-BE](cases/k3-client-flow/) | BPMN · замеры · сценарный эффект | Process Reengineering & CX Improvement | Case01 PDF, 6 стр. · BPMN-схемы локально · PM-рамка |
| [К4 · FAQ-бот банка «Заречный»](cases/k4-faq-bot/) | AI-продукт · гейт · измеримое качество | AI Delivery Governance & Measurable Quality Gates | Case PDF · PM-рамка |

## PM-рамка

PM-рамка — управленческий слой поверх фактов кейса: роль и полномочия, стейкхолдеры, скоуп и изменения, риски, календарь, метрики, ROI. Не заменяет кейс, а связывает его факты в рамку.

- [К1 · PM-рамка](cases/k1-operating-model/K1_pm_framework.md) — [PDF](cases/k1-operating-model/K1_pm_framework.pdf)
- [К2 · PM-рамка](cases/k2-gym-launch/K2_pm_framework.md) — [PDF](cases/k2-gym-launch/K2_pm_framework.pdf)
- [К3 · PM-рамка](cases/k3-client-flow/K3_pm_framework.md) — [PDF](cases/k3-client-flow/K3_pm_framework.pdf)
- [К4 · PM-рамка](cases/k4-faq-bot/K4_pm_framework.md) — [PDF](cases/k4-faq-bot/K4_pm_framework.pdf)

## Связь кейсов

- **К1 ↔ К3:** метрики клиентопотока (mean / p90 / max, отток, доля бумаги) — источник KPI-отчётности К1 (A2).
- **К1 ↔ К2:** общий управленческий слой — операционная модель, KPI, P&L.
- **К2 ↔ К3:** клиентский путь, удержание, контент.
- **К1/К2/К3 ↔ К4:** процесс/бизнес → AI-delivery governance: измеримый гейт, abstention, честный отказ.
- К1 — операционная модель отделения: 4 контура, 20 → 4 FTE, 40/63 → топ-15 за 2 месяца.
- К3 — углубление контура «клиентопоток/очередь» из К1: AS-IS/TO-BE BPMN, замеры 2 дней, 5 рычагов.
- К2 — запуск тренажёрного зала: 2015 (2,8 млн ₽), 2018 (переезд 1,5 млн ₽), загрузка 70%.
- К4 — банковский FAQ-бот: синтетический KB, сет 40, слепая 10, мусор 10, гейт ≥85.

## Дисклеймер

- Банк — анонимно; название и внутренние документы не публикуются.
- Процессные данные — синтетика (помечено на артефактах).
- Карьерные результаты — реальные: 20 → 4 FTE без потери качества; 40/63 → топ-15 за 2 месяца.
- Эффект К3 (~2–2.5 ч/день) — сценарная оценка, не замер.
- К2 — реальный бизнес владельца (тренажёрный зал); цифры — данные владельца; финансовая отчётность не раскрыта; ИНН не публикуется.
- К4 — банковский FAQ-бот на синтетическом KB; банк анонимно; реальные банковские данные не использовались. Значения — measured (v1.4, 24.12): сет40 49.88/50 + мусор 10/10, 0 criticals; MVP принят мной (PM/владелец) с задокументированными ограничениями, формальный гейт-PASS не заявлен (owner-слепая не проводилась, генерализация ограничена).

## Структура

```
cases/
  k1-operating-model/   K1_case.pdf · K1_case.md · K1_artifacts.pdf (A1–A6) · K1_pm_framework.md/.pdf
  k2-gym-launch/        K2_case.pdf · K2_case.md · K2_pm_framework.md/.pdf
  k3-client-flow/       Case01_Клиентопоток.pdf · K3_case.md · appendix_A/B/C (BPMN, дашборд) · K3_pm_framework.md/.pdf
  k4-faq-bot/           K4_case.pdf · K4_case.md · K4_pm_framework.md/.pdf (бот-репо: case1-faq-bot, demo/ + видео)
tools/
  md2pdf.mjs            генератор PM-рамок из Markdown (npm install → npm run build)
```
