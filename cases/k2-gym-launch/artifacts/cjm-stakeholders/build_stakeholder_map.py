# -*- coding: utf-8 -*-
"""Матрица стейкхолдеров «власть / интерес» (2×2) для кейса К2 «ФитАтлетик».

Ретроспективная реконструкция по опыту владельца (27.12.2026).
Инструмент: matplotlib (схема сгенерирована скриптом, не Miro).
Запуск: python3 build_stakeholder_map.py  → stakeholder_map.png (300 dpi).
"""
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "stakeholder_map.png")

# (name, power 0..1, interest 0..1, quadrant)
FIGURES = [
    ("Тренеры", 0.78, 0.86, "manage"),
    ("Поставщик оборудования", 0.86, 0.72, "manage"),
    ("Организации-партнёры / профсоюзы", 0.72, 0.80, "manage"),
    ("Арендодатель", 0.80, 0.25, "satisfied"),
    ("Банк / кредитор", 0.72, 0.20, "satisfied"),
    ("Надзорные органы", 0.86, 0.15, "satisfied"),
    ("Клиенты", 0.25, 0.90, "informed"),
    ("Администраторы", 0.22, 0.72, "informed"),
    ("Подрядчик ремонта", 0.30, 0.62, "informed"),
    ("Конкуренты", 0.18, 0.18, "monitor"),
]
QUAD = {
    "manage": ("Manage closely\n(высокая власть · высокий интерес)", "#C44E52"),
    "satisfied": ("Keep satisfied\n(высокая власть · низкий интерес)", "#DD8452"),
    "informed": ("Keep informed\n(низкая власть · высокий интерес)", "#55A868"),
    "monitor": ("Monitor\n(низкая власть · низкий интерес)", "#8C8C8C"),
}


def main():
    fig, ax = plt.subplots(figsize=(12, 9))
    # фоновые квадранты
    ax.add_patch(Rectangle((0.5, 0.5), 0.5, 0.5, facecolor=QUAD["manage"][1], alpha=0.10))
    ax.add_patch(Rectangle((0.5, 0.0), 0.5, 0.5, facecolor=QUAD["satisfied"][1], alpha=0.10))
    ax.add_patch(Rectangle((0.0, 0.5), 0.5, 0.5, facecolor=QUAD["informed"][1], alpha=0.10))
    ax.add_patch(Rectangle((0.0, 0.0), 0.5, 0.5, facecolor=QUAD["monitor"][1], alpha=0.10))
    ax.axhline(0.5, color="#666666", lw=1)
    ax.axvline(0.5, color="#666666", lw=1)

    # подписи квадрантов по углам (x=власть, y=интерес)
    ax.text(0.98, 0.98, QUAD["manage"][0], ha="right", va="top", fontsize=10, color=QUAD["manage"][1], weight="bold")
    ax.text(0.98, 0.02, QUAD["satisfied"][0], ha="right", va="bottom", fontsize=10, color=QUAD["satisfied"][1], weight="bold")
    ax.text(0.02, 0.98, QUAD["informed"][0], ha="left", va="top", fontsize=10, color=QUAD["informed"][1], weight="bold")
    ax.text(0.02, 0.02, QUAD["monitor"][0], ha="left", va="bottom", fontsize=10, color=QUAD["monitor"][1], weight="bold")

    for name, p, i, q in FIGURES:
        ax.scatter([p], [i], s=140, color=QUAD[q][1], edgecolor="#222222", zorder=5)
        if p > 0.65:
            ax.annotate(name, (p, i), xytext=(-8, 8), textcoords="offset points",
                        ha="right", fontsize=9.5, color="#111111", zorder=6)
        else:
            ax.annotate(name, (p, i), xytext=(8, 8), textcoords="offset points",
                        fontsize=9.5, color="#111111", zorder=6)

    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.set_xlabel("Власть / влияние →", fontsize=11)
    ax.set_ylabel("Интерес →", fontsize=11)
    ax.set_xticks([0, 0.5, 1])
    ax.set_yticks([0, 0.5, 1])
    ax.set_xticklabels(["низкая", "средняя", "высокая"])
    ax.set_yticklabels(["низкий", "средний", "высокий"])
    ax.set_title("ФитАтлетик · матрица стейкхолдеров (власть / интерес)\n"
                 "ретроспективная реконструкция по опыту владельца · 27.12.2026 · matplotlib",
                 fontsize=12, pad=14)
    for s in ax.spines.values():
        s.set_color("#999999")
    fig.tight_layout()
    fig.savefig(OUT, dpi=300, bbox_inches="tight")
    print("written", OUT)


if __name__ == "__main__":
    main()
