# -*- coding: utf-8 -*-
"""Горизонтальный Gantt запуска «ФитАтлетик 2015» из wbs_launch_2015.csv.

Ретроспективная реконструкция (27.12.2026) по фактическим данным владельца.
В 2015 г. формализованный WBS/Gantt не вёлся; даты — модельный календарь.
Инструмент: matplotlib (схема сгенерирована скриптом, не Miro).

Запуск:  python3 build_gantt.py   (требует matplotlib; pip install matplotlib)
Выход:   gantt_2015.png (300 dpi) рядом со скриптом.
"""
import csv
import os
from datetime import datetime, timedelta

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.dates as mdates
from matplotlib.patches import Patch
from matplotlib.lines import Line2D

HERE = os.path.dirname(os.path.abspath(__file__))
CSV = os.path.join(HERE, "wbs_launch_2015.csv")
OUT = os.path.join(HERE, "gantt_2015.png")

PHASE_COLORS = {
    "Аналитика и бюджет": "#4C72B0",
    "Локация и проект": "#55A868",
    "Ремонт и оборудование": "#8172B2",
    "Команда и стандарты": "#CCB974",
    "Тарифы и цифра": "#64B5CD",
    "Продажи и продвижение": "#DA8BC3",
    "Буфер запуска": "#FFD400",
}
CP_COLOR = "#C44E52"
BUFFER_COLOR = "#FFD400"


def d(s):
    return datetime.strptime(s, "%d.%m.%Y")


def load():
    with open(CSV, encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f, delimiter=";"))
    tasks = [r for r in rows if r["Type"] in ("task", "buffer")]
    miles = [r for r in rows if r["Type"] == "milestone" and r["ID"] in ("M1", "M2", "M3")]
    return tasks, miles


def main():
    tasks, miles = load()
    n = len(tasks)
    fig, ax = plt.subplots(figsize=(14, 8.5))

    ylabels = []
    for i, t in enumerate(tasks):
        y = n - 1 - i
        start, finish = d(t["Start"]), d(t["Finish"])
        width = (finish - start).days + 1
        crit = t["Critical"] == "yes"
        is_buf = t["Type"] == "buffer"
        color = BUFFER_COLOR if is_buf else (CP_COLOR if crit else PHASE_COLORS.get(t["Phase"], "#999999"))
        ax.barh(y, width, left=mdates.date2num(start), height=0.62,
                color=color, edgecolor="#333333", linewidth=0.6, zorder=3)
        label = f"{t['ID']}. {t['Name']}"
        if crit:
            label += "  ★"
        ylabels.append((y, label))
        ax.text(mdates.date2num(start) + width / 2, y,
                f"{start:%d.%m}–{finish:%d.%m}", ha="center", va="center",
                fontsize=7.2, color="#111111", zorder=4)

    # вехи — ромбы на отдельной дорожке сверху
    my = n + 0.6
    for m in miles:
        x = mdates.date2num(d(m["Start"]))
        ax.plot([x], [my], marker="D", markersize=9, color="#111111", zorder=5)
        ax.text(x, my + 0.45, f"{m['ID']} {m['Name']} · {d(m['Start']):%d.%m}",
                ha="center", va="bottom", fontsize=8, color="#111111")
    ax.axvline(mdates.date2num(d("03.06.2015")), color="#111111", linestyle="--", linewidth=1, zorder=2)

    ax.set_yticks([y for y, _ in ylabels] + [my])
    ax.set_yticklabels([lab for _, lab in ylabels] + ["Вехи"], fontsize=8.5)
    ax.set_ylim(-0.8, my + 1.4)
    ax.set_xlim(mdates.date2num(d("02.03.2015")) - 2, mdates.date2num(d("05.06.2015")) + 2)
    ax.xaxis.set_major_locator(mdates.WeekdayLocator(byweekday=mdates.MO))
    ax.xaxis.set_major_formatter(mdates.DateFormatter("%d.%m"))
    ax.grid(axis="x", color="#DDDDDD", linewidth=0.6, zorder=0)
    ax.set_axisbelow(True)
    for s in ("top", "right", "left"):
        ax.spines[s].set_visible(False)

    ax.set_title("ФитАтлетик · запуск 2015 · WBS/Gantt\n"
                 "ретроспективная реконструкция 27.12.2026 · модельный календарь · 64 р.д. (CP 61 + буфер 3)",
                 fontsize=12, pad=14)
    ax.set_xlabel("2015 год (рабочие дни, 5-дневка)", fontsize=9)

    handles = [Patch(facecolor=c, edgecolor="#333333", label=p)
               for p, c in PHASE_COLORS.items() if p != "Буфер запуска"]
    handles += [
        Patch(facecolor=CP_COLOR, edgecolor="#333333", label="Критический путь (★)"),
        Patch(facecolor=BUFFER_COLOR, edgecolor="#333333", label="Буфер запуска"),
        Line2D([0], [0], marker="D", color="w", markerfacecolor="#111111", markersize=8, label="Веха"),
    ]
    ax.legend(handles=handles, loc="upper center", bbox_to_anchor=(0.5, -0.10),
              fontsize=8, framealpha=0.95, ncol=4)

    fig.tight_layout()
    fig.savefig(OUT, dpi=300, bbox_inches="tight")
    print("written", OUT)


if __name__ == "__main__":
    main()
