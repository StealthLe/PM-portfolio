# tools

`md2pdf.mjs` — генератор PDF из Markdown (H1/H2/H3, списки, таблицы, callout, **bold**, изображения `![подпись](file.png)`, разрыв страницы `<!-- pagebreak -->`, front matter `kicker`/`subtitle`).

```bash
cd tools
npm install
npm run build          # пересобирает K1_pm_framework.pdf и K3_pm_framework.pdf
npm run build:k3-case  # пересобирает Case01_Клиентопоток.pdf из K3_case.md
```

Шрифты: DejaVu Sans (пакет `dejavu-fonts-ttf`) — кириллица и символы ₽/→/≤.
