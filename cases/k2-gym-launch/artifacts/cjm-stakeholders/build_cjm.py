# -*- coding: utf-8 -*-
"""Customer Journey Map «ФитАтлетик» (6 этапов) для кейса К2.

Ретроспективная реконструкция по опыту владельца (27.12.2026).
Боли привязаны к загрузке (средняя 70% / вечер 100% / обед 40%) и тарифным окнам.
Инструмент: matplotlib (схема сгенерирована скриптом, не Miro).
Запуск: python3 build_cjm.py  → cjm.png (300 dpi).
"""
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "cjm.png")

STAGES = ["1 Узнал", "2 Пробная", "3 Выбор тарифа", "4 Оплата", "5 Тренируется", "6 Продлил / ушёл"]
EMOTION = [1, 2, 0, 1, 1.5, 2]
ROWS = [
    ("Действия", [
        "видит рекламу,\nрозыгрыш,\nкорп. предложение",
        "заявка сайт/\nWhatsApp, визит,\nпробная тренировка",
        "сравнивает окна,\nсроки, скидки",
        "оплачивает абонемент\n1/3/6/12 мес",
        "ходит в своё окно,\nсам / с тренером",
        "продлевает\nили отваливается",
    ]),
    ("Точки контакта", [
        "реклама, мероприятия,\nсайт, профсоюз",
        "сайт, WhatsApp,\nадминистратор, тренер",
        "тарифная сетка,\nадминистратор, сайт",
        "касса / админ,\nонлайн-запись,\nучёт абонементов",
        "зал, тренер,\nблог / контент",
        "напоминание, акции,\nтренер, контент",
    ]),
    ("Боль", [
        "не понимает цену\nи окна посещения",
        "вечер 100% загрузки:\nочередь к тренажёрам",
        "безлимит дороже;\nне ясно, какое окно его",
        "ручная оплата/учёт,\nнет автопродления",
        "вечер 100% — тесно;\nобед 40% — пусто,\nно не все могут днём",
        "нет системного\nнапоминания;\nотток после 1-го мес",
    ]),
    ("Возможность", [
        "ясная оффер-сетка\nтарифов + пробная",
        "пробная в дневное/\nутреннее окно (обед 40%)",
        "дневной/утренний дешевле;\nскидка за срок 10/20/30%;\nстудентам −10%",
        "онлайн-оплата +\nавтопродление;\nкорп. скидка 15%",
        "сдвиг в дневное окно;\nперсональные тренировки;\nконтент-удержание",
        "автопродление,\n«приведи друга»,\nабонементы 3–12 мес",
    ]),
]
ROW_COLORS = ["#EEF2F7", "#EEF2F7", "#FBE9E7", "#E8F5E9"]


def main():
    fig, (ax_e, ax_g) = plt.subplots(
        2, 1, figsize=(15, 9), gridspec_kw={"height_ratios": [1, 2.6]})

    x = list(range(6))
    ax_e.plot(x, EMOTION, marker="o", color="#4C72B0", lw=2)
    for xi, yi in zip(x, EMOTION):
        ax_e.annotate(f"{yi:+.1f}", (xi, yi), xytext=(0, 8), textcoords="offset points",
                      ha="center", fontsize=9, color="#333333")
    ax_e.axhline(0, color="#BBBBBB", lw=0.8)
    ax_e.set_xticks(x)
    ax_e.set_xticklabels(STAGES, fontsize=10)
    ax_e.set_ylim(-1, 3)
    ax_e.set_ylabel("эмоция", fontsize=10)
    ax_e.set_title("ФитАтлетик · Customer Journey Map (6 этапов)\n"
                   "ретроспективная реконструкция по опыту владельца · 27.12.2026 · matplotlib · "
                   "загрузка: средняя 70% / вечер 100% / обед 40%",
                   fontsize=12, pad=12)
    ax_e.grid(axis="y", color="#DDDDDD", lw=0.6)
    for s in ("top", "right"):
        ax_e.spines[s].set_visible(False)

    ax_g.set_xlim(-0.6, 5.6)
    ax_g.set_ylim(-0.5, 4.0)
    ax_g.axis("off")
    for r, (label, cells) in enumerate(ROWS):
        ytop = 3.6 - r * 1.0
        ax_g.add_patch(plt.Rectangle((-0.6, ytop - 0.95), 6.2, 0.95,
                                     facecolor=ROW_COLORS[r], edgecolor="#CCCCCC", lw=0.6))
        ax_g.text(-0.55, ytop - 0.475, label, ha="left", va="center",
                  fontsize=10, weight="bold", color="#222222")
        for c, txt in enumerate(cells):
            ax_g.text(c + 0.28, ytop - 0.475, txt, ha="left", va="center",
                      fontsize=8.3, color="#111111")
    for c in range(6):
        ax_g.axvline(c - 0.02, color="#CCCCCC", lw=0.6, ymin=0.02, ymax=0.98)

    fig.tight_layout()
    fig.savefig(OUT, dpi=300, bbox_inches="tight")
    print("written", OUT)


if __name__ == "__main__":
    main()
