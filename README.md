# PM-portfolio

Кейсы по управлению проектами и процессами: банковская операционка, финтех.

| Кейс | Тема | PM Focus Area | Артефакты |
|---|---|---|---|
| [К1 · Реинжиниринг операционной модели отделения](cases/k1-operating-model/) | процессы · операционная модель · KPI · качество | Operational Excellence & Cost Optimization | 1-стр. PDF · пакет A1–A6 · PM-рамка |
| [К3 · Клиентопоток AS-IS → TO-BE](cases/k3-client-flow/) | BPMN · замеры · сценарный эффект | Process Reengineering & CX Improvement | Case01 PDF, 6 стр. · BPMN-схемы локально · PM-рамка |

## PM-рамка

PM-рамка — управленческий слой поверх фактов кейса: роль и полномочия, стейкхолдеры, скоуп и изменения, риски, календарь, метрики, ROI. Не заменяет кейс, а связывает его факты в рамку.

- [К1 · PM-рамка](cases/k1-operating-model/K1_pm_framework.md) — [PDF](cases/k1-operating-model/K1_pm_framework.pdf)
- [К3 · PM-рамка](cases/k3-client-flow/K3_pm_framework.md) — [PDF](cases/k3-client-flow/K3_pm_framework.pdf)

## Связь кейсов

- К1 — операционная модель отделения: 4 контура, 20 → 4 FTE, 40/63 → топ-15 за 2 месяца.
- К3 — углубление контура «клиентопоток/очередь» из К1: AS-IS/TO-BE BPMN, замеры 2 дней, 5 рычагов.
- Метрики К3 (mean / p90 / max, отток, доля бумаги) — источник для KPI-отчётности К1 (A2).

## Дисклеймер

- Банк — анонимно; название и внутренние документы не публикуются.
- Процессные данные — синтетика (помечено на артефактах).
- Карьерные результаты — реальные: 20 → 4 FTE без потери качества; 40/63 → топ-15 за 2 месяца.
- Эффект К3 (~2–2.5 ч/день) — сценарная оценка, не замер.

## Структура

```
cases/
  k1-operating-model/   K1_case.pdf · K1_case.md · K1_artifacts.pdf (A1–A6) · K1_pm_framework.md/.pdf
  k3-client-flow/       Case01_Клиентопоток.pdf · K3_case.md · appendix_A/B/C (BPMN, дашборд) · K3_pm_framework.md/.pdf
tools/
  md2pdf.mjs            генератор PM-рамок из Markdown (npm install → npm run build)
```

## В работе

- К2 · Запуск зала под ключ
- К4 · FAQ-бот
