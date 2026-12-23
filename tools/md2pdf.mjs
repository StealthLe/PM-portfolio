#!/usr/bin/env node
/**
 * md2pdf — минимальный конвертер Markdown → PDF для PM-рамок портфолио.
 *
 * Поддерживает: H1, H2, H3, параграфы, списки, таблицы, цитаты (callout), ---.
 * Инлайн: **bold**.
 *
 * Использование:
 *   node tools/md2pdf.mjs input.md output.pdf
 *
 * Зависимости: pdfkit, dejavu-fonts-ttf (см. tools/package.json).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import PDFDocument from 'pdfkit';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONT_DIR = path.join(__dirname, 'node_modules', 'dejavu-fonts-ttf', 'ttf');

// ---------- разметка ----------
const URL_RE = /(https?:\/\/[^\s]+|github\.com\/[^\s]+)/g;

function parseInline(text) {
  const runs = [];
  text.split('**').forEach((part, i) => {
    const clean = part.replace(/`/g, '');
    if (clean === '') return;
    const bold = i % 2 === 1;
    let last = 0;
    for (const m of clean.matchAll(URL_RE)) {
      const start = m.index;
      if (start > last) runs.push({ text: clean.slice(last, start), bold });
      let url = m[0];
      let trail = '';
      const tm = url.match(/[;,.)]+$/);
      if (tm) { trail = tm[0]; url = url.slice(0, -trail.length); }
      runs.push({ text: url, bold, link: true });
      if (trail) runs.push({ text: trail, bold });
      last = start + m[0].length;
    }
    if (last < clean.length) runs.push({ text: clean.slice(last), bold });
  });
  return runs;
}

function parseMarkdown(src) {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let meta = [];
  let title = '';
  let inMeta = true;
  let i = 0;
  const front = {};

  if (lines[0] && lines[0].trim() === '---') {
    i = 1;
    while (i < lines.length && lines[i].trim() !== '---') {
      const fm = lines[i].match(/^([A-Za-zА-Яа-я0-9_-]+)\s*:\s*(.*)$/);
      if (fm) front[fm[1]] = fm[2];
      i++;
    }
    i++;
  }

  while (i < lines.length) {
    const line = lines[i].trim();
    if (line === '') { i++; continue; }

    if (line.startsWith('# ')) { title = line.slice(2).trim(); i++; continue; }

    const metaMatch = line.match(/^\*\*(.+?):\*\*\s*(.*)$/);
    if (inMeta && metaMatch) { meta.push({ key: metaMatch[1], value: metaMatch[2] }); i++; continue; }

    if (line.startsWith('## ')) { inMeta = false; blocks.push({ type: 'h2', text: line.slice(3).trim() }); i++; continue; }
    if (line.startsWith('### ')) { blocks.push({ type: 'h3', text: line.slice(4).trim() }); i++; continue; }

    if (line === '<!-- pagebreak -->') { blocks.push({ type: 'pagebreak' }); i++; continue; }

    const imgMatch = line.match(/^!\[(.*?)\]\((.*?)\)$/);
    if (imgMatch) { blocks.push({ type: 'image', alt: imgMatch[1], path: imgMatch[2] }); i++; continue; }

    if (line.startsWith('> ')) {
      const parts = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) { parts.push(lines[i].trim().slice(2)); i++; }
      blocks.push({ type: 'quote', text: parts.join(' ') });
      continue;
    }
    if (line.startsWith('- ')) {
      const items = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) { items.push(lines[i].trim().slice(2)); i++; }
      blocks.push({ type: 'ul', items });
      continue;
    }
    if (/^\d+\.\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) { items.push(lines[i].trim().replace(/^\d+\.\s/, '')); i++; }
      blocks.push({ type: 'ol', items });
      continue;
    }
    if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(lines[i].trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim()));
        i++;
      }
      blocks.push({ type: 'table', rows: rows.filter(r => !r.every(c => /^:?-{3,}:?$/.test(c))) });
      continue;
    }
    if (line === '---') { blocks.push({ type: 'hr' }); i++; continue; }

    const parts = [line];
    i++;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (next === '' || next.startsWith('#') || next.startsWith('>') || next.startsWith('- ') ||
          next.startsWith('|') || next === '---' || /^\d+\.\s/.test(next)) break;
      parts.push(next);
      i++;
    }
    blocks.push({ type: 'p', text: parts.join(' ') });
  }
  return { title, meta, blocks, front };
}

// ---------- PDF ----------
const PAGE = { w: 595.28, h: 841.89 };
const M = { l: 46, r: 46 };
const CW = PAGE.w - M.l - M.r;
const BOTTOM = PAGE.h - 52;

const C = {
  navy: '#111E38', blue: '#2563EB', text: '#3B4454', muted: '#6B7280',
  line: '#DCE3EC', light: '#F2F5F9', white: '#FFFFFF', headBg: '#EEF2F7',
};

const BODY = 9.2;
const LINE = 13.4;
const T_SIZE = 7.6;
const T_LINE = 10.6;
const T_PADX = 5;
const T_PADY = 4.6;

export function mdToPdf(mdPath, pdfPath, opts = {}) {
  const { title, meta, blocks, front } = parseMarkdown(fs.readFileSync(mdPath, 'utf8'));
  const doc = new PDFDocument({
    size: 'A4',
    margins: { left: M.l, right: M.r, top: 0, bottom: 44 },
    bufferPages: true,
    pdfVersion: '1.7',
    info: { Title: title, Creator: 'PM-portfolio' },
  });
  const stream = fs.createWriteStream(pdfPath);
  doc.pipe(stream);

  doc.registerFont('regular', path.join(FONT_DIR, 'DejaVuSans.ttf'));
  doc.registerFont('bold', path.join(FONT_DIR, 'DejaVuSans-Bold.ttf'));

  let y = 0;

  function newPage() {
    doc.addPage();
    doc.font('regular').fontSize(7.2).fillColor(C.muted);
    doc.text(title, M.l, 26, { lineBreak: false });
    const right = 'PM-portfolio';
    doc.text(right, PAGE.w - M.r - doc.widthOfString(right), 26, { lineBreak: false });
    doc.moveTo(M.l, 34).lineTo(PAGE.w - M.r, 34).strokeColor(C.line).lineWidth(0.6).stroke();
    y = 50;
  }

  function ensure(h) { if (y + h > BOTTOM) newPage(); }

  function widthOf(text, size, bold) {
    doc.font(bold ? 'bold' : 'regular').fontSize(size);
    return doc.widthOfString(text, { features: ['kern'] });
  }

  function isLinkText(text) {
    return /^(https?:\/\/|github\.com\/)/.test(text);
  }

  function linkHref(text) {
    const clean = text.replace(/[;,.]+$/, '');
    return clean.startsWith('http') ? clean : 'https://' + clean;
  }

  function wrap(runs, maxWidth, size = BODY) {
    const words = [];
    for (const run of runs) {
      for (const p of run.text.split(/(\s+)/)) {
        if (p === '') continue;
        words.push({ text: p, bold: run.bold, link: run.link });
      }
    }
    const lines = [];
    let cur = [], curW = 0;
    const push = () => {
      while (cur.length && /^\s+$/.test(cur[cur.length - 1].text)) cur.pop();
      if (cur.length) lines.push(cur);
      cur = []; curW = 0;
    };
    for (const w of words) {
      const isSpace = /^\s+$/.test(w.text);
      const ww = widthOf(w.text, size, w.bold);
      if (isSpace) {
        if (!cur.length) continue;
        if (curW + ww > maxWidth) { push(); continue; }
        cur.push(w); curW += ww;
      } else {
        if (curW + ww > maxWidth && cur.length) push();
        cur.push(w); curW += ww;
      }
    }
    push();
    return lines.length ? lines : [[]];
  }

  function drawRich(lines, x, top, size = BODY, color = C.text, lineH = LINE) {
    let yy = top;
    for (const line of lines) {
      let xx = x;
      for (const run of line) {
        const link = !!run.link;
        doc.font(run.bold ? 'bold' : 'regular').fontSize(size).fillColor(link ? C.blue : color);
        doc.text(run.text, xx, yy, { lineBreak: false, features: ['kern'] });
        if (link) {
          const w = widthOf(run.text, size, run.bold);
          doc.link(xx, yy - 1, w, size + 2, linkHref(run.text));
          doc.moveTo(xx, yy + size + 0.5).lineTo(xx + w, yy + size + 0.5).strokeColor(C.blue).lineWidth(0.4).stroke();
        }
        xx += widthOf(run.text, size, run.bold);
      }
      yy += lineH;
    }
    return yy;
  }

  function drawTitle() {
    doc.rect(0, 0, PAGE.w, 104).fill(C.navy);
    doc.rect(0, 104, PAGE.w, 3).fill(C.blue);
    doc.font('bold').fontSize(7.4).fillColor('#9DB4D6');
    doc.text(front.kicker || 'PM FRAMEWORK', M.l, 30, { lineBreak: false });
    let ts = 21;
    while (ts > 13.5 && widthOf(title, ts, true) > CW) ts -= 0.5;
    doc.font('bold').fontSize(ts).fillColor(C.white);
    doc.text(title, M.l, 48 + (21 - ts) * 0.4, { lineBreak: false });
    doc.font('regular').fontSize(8.4).fillColor('#C9D6E8');
    doc.text(front.subtitle || opts.subtitle || 'PM-слой поверх фактов кейса', M.l, 78, { lineBreak: false });
    y = 124;

    const keyW = 92;
    for (const m of meta) {
      ensure(18);
      doc.font('bold').fontSize(8.4).fillColor(C.navy);
      doc.text(m.key, M.l, y, { lineBreak: false });
      const lines = wrap(parseInline(m.value), CW - keyW, 8.4);
      let yy = y;
      for (const line of lines) {
        let xx = M.l + keyW;
        for (const run of line) {
          doc.font(run.bold ? 'bold' : 'regular').fontSize(8.4).fillColor(C.text);
          doc.text(run.text, xx, yy, { lineBreak: false, features: ['kern'] });
          xx += widthOf(run.text, 8.4, run.bold);
        }
        yy += 12.5;
      }
      y = Math.max(y + 12.5, yy) + 1.5;
      doc.moveTo(M.l, y - 1).lineTo(PAGE.w - M.r, y - 1).strokeColor(C.line).lineWidth(0.4).stroke();
      y += 3.2;
    }
    y += 8;
  }

  // ---------- таблицы ----------
  function layoutTable(rows) {
    const cols = Math.max(...rows.map(r => r.length));
    const maxWord = Array(cols).fill(0);
    const avgLen = Array(cols).fill(0);
    rows.forEach(r => {
      for (let c = 0; c < cols; c++) {
        const txt = r[c] || '';
        txt.split(/\s+/).filter(Boolean).forEach(w => {
          let ww = 0;
          parseInline(w).forEach(run => { ww += widthOf(run.text, T_SIZE, run.bold); });
          if (ww > maxWord[c]) maxWord[c] = ww;
        });
        avgLen[c] += txt.length;
      }
    });
    const avail = CW - T_PADX * 2 * cols;
    const weights = [];
    for (let c = 0; c < cols; c++) {
      const avg = rows.length ? avgLen[c] / rows.length : 0;
      weights.push(Math.max(50, maxWord[c]) + avg * 1.4);
    }
    const sumW = weights.reduce((a, b) => a + b, 0);
    let widths = weights.map(w => Math.max(44, (w / sumW) * avail));
    const curSum = widths.reduce((a, b) => a + b, 0);
    widths = widths.map(w => (w / curSum) * avail);

    const wrapped = rows.map(r => {
      const out = [];
      for (let c = 0; c < cols; c++) out.push(wrap(parseInline(r[c] || ''), widths[c] - T_PADX * 2, T_SIZE));
      return out;
    });
    const rowH = wrapped.map(cells => Math.max(...cells.map(l => l.length)) * T_LINE + T_PADY * 2);
    return { cols, widths, wrapped, rowH, totalH: rowH.reduce((a, b) => a + b, 0) };
  }

  function drawTable(rows) {
    if (!rows.length) return;
    const { cols, widths, wrapped, rowH } = layoutTable(rows);

    const drawHeader = () => {
      let x = M.l;
      doc.rect(M.l, y, CW, rowH[0]).fill(C.headBg);
      for (let c = 0; c < cols; c++) {
        let yy = y + T_PADY;
        for (const line of wrapped[0][c]) {
          let xx = x + T_PADX;
          for (const run of line) {
            doc.font('bold').fontSize(T_SIZE).fillColor(C.navy);
            doc.text(run.text, xx, yy, { lineBreak: false, features: ['kern'] });
            xx += widthOf(run.text, T_SIZE, true);
          }
          yy += T_LINE;
        }
        x += widths[c];
      }
      y += rowH[0];
    };

    if (y + rowH.reduce((a, b) => a + b, 0) > BOTTOM) newPage();
    drawHeader();

    for (let r = 1; r < rows.length; r++) {
      if (y + rowH[r] > BOTTOM) { newPage(); drawHeader(); }
      let x = M.l;
      for (let c = 0; c < cols; c++) {
        let yy = y + T_PADY;
        for (const line of wrapped[r][c]) {
          let xx = x + T_PADX;
          for (const run of line) {
            const link = !!run.link;
            doc.font(run.bold ? 'bold' : 'regular').fontSize(T_SIZE).fillColor(link ? C.blue : C.text);
            doc.text(run.text, xx, yy, { lineBreak: false, features: ['kern'] });
            if (link) {
              const w = widthOf(run.text, T_SIZE, run.bold);
              doc.link(xx, yy - 1, w, T_SIZE + 2, linkHref(run.text));
              doc.moveTo(xx, yy + T_SIZE + 0.5).lineTo(xx + w, yy + T_SIZE + 0.5).strokeColor(C.blue).lineWidth(0.4).stroke();
            }
            xx += widthOf(run.text, T_SIZE, run.bold);
          }
          yy += T_LINE;
        }
        x += widths[c];
      }
      doc.moveTo(M.l, y + rowH[r]).lineTo(PAGE.w - M.r, y + rowH[r]).strokeColor(C.line).lineWidth(0.4).stroke();
      y += rowH[r];
    }
    doc.rect(M.l, y - rowH.reduce((a, b) => a + b, 0), CW, rowH.reduce((a, b) => a + b, 0))
      .strokeColor(C.line).lineWidth(0.5).stroke();
    y += 12;
  }

  // ---------- блоки ----------
  function drawH2(text) {
    const m = text.match(/^(\d{2})\s*·\s*(.+)$/) || text.match(/^(\d+)\.\s+(.+)$/);
    const num = m ? m[1] : '';
    const titleText = m ? m[2] : text;
    ensure(34);
    y += 6;
    if (num) {
      doc.font('bold').fontSize(8.6).fillColor(C.blue);
      doc.text(num, M.l, y + 3, { lineBreak: false });
    }
    doc.font('bold').fontSize(13).fillColor(C.navy);
    doc.text(titleText, M.l + (num ? 24 : 0), y, { lineBreak: false });
    y += 19;
    doc.moveTo(M.l, y).lineTo(PAGE.w - M.r, y).strokeColor(C.line).lineWidth(0.6).stroke();
    y += 10;
  }

  function drawH3(text) {
    ensure(22);
    y += 4;
    doc.font('bold').fontSize(10.2).fillColor(C.navy);
    doc.text(text, M.l, y, { lineBreak: false });
    y += 17;
  }

  function drawP(text) {
    const lines = wrap(parseInline(text), CW, BODY);
    ensure(lines.length * LINE + 4);
    y = drawRich(lines, M.l, y, BODY, C.text, LINE);
    y += 5;
  }

  function drawUL(items) {
    for (const item of items) {
      const lines = wrap(parseInline(item), CW - 13, BODY);
      ensure(lines.length * LINE + 1.5);
      doc.font('regular').fontSize(BODY).fillColor(C.blue);
      doc.text('•', M.l, y, { lineBreak: false });
      y = drawRich(lines, M.l + 13, y, BODY, C.text, LINE);
      y += 1.5;
    }
    y += 4;
  }

  function drawOL(items) {
    items.forEach((item, idx) => {
      const lines = wrap(parseInline(item), CW - 18, BODY);
      ensure(lines.length * LINE + 1.5);
      doc.font('regular').fontSize(BODY).fillColor(C.blue);
      doc.text(`${idx + 1}.`, M.l, y, { lineBreak: false });
      y = drawRich(lines, M.l + 18, y, BODY, C.text, LINE);
      y += 1.5;
    });
    y += 4;
  }

  function drawQuote(text) {
    const pad = 11;
    const lines = wrap(parseInline(text), CW - pad * 2 - 4, 8.6);
    const lh = 12.2;
    const h = lines.length * lh + pad * 2;
    ensure(h + 6);
    doc.rect(M.l, y, CW, h).fill(C.light);
    doc.rect(M.l, y, 3, h).fill(C.blue);
    y = drawRich(lines, M.l + pad + 4, y + pad, 8.6, '#334155', lh);
    y += pad + 8;
  }

  function drawPageBreak() {
    newPage();
  }

  function drawImage(alt, imagePath) {
    const abs = path.resolve(path.dirname(mdPath), imagePath);
    const img = doc.openImage(abs);
    const ratio = img.width / img.height;
    const maxH = BOTTOM - y - 30;
    let w = CW, h = w / ratio;
    if (h > maxH) { h = maxH; w = h * ratio; }
    ensure(h + (alt ? 24 : 12));
    doc.image(img, M.l + (CW - w) / 2, y, { width: w, height: h });
    y += h + 6;
    if (alt) {
      const lines = wrap(parseInline(alt), CW, 7.6);
      for (const line of lines) {
        let tw = 0;
        line.forEach(r => { tw += widthOf(r.text, 7.6, r.bold); });
        let xx = M.l + (CW - tw) / 2;
        for (const run of line) {
          doc.font(run.bold ? 'bold' : 'regular').fontSize(7.6).fillColor(C.muted);
          doc.text(run.text, xx, y, { lineBreak: false, features: ['kern'] });
          xx += widthOf(run.text, 7.6, run.bold);
        }
        y += 10;
      }
    }
    y += 10;
  }

  function drawHr() {
    ensure(12);
    y += 4;
    doc.moveTo(M.l, y).lineTo(PAGE.w - M.r, y).strokeColor(C.line).lineWidth(0.6).stroke();
    y += 10;
  }

  function measureNext(block) {
    if (!block) return 0;
    if (block.type === 'p') return wrap(parseInline(block.text), CW, BODY).length * LINE + 4;
    if (block.type === 'table') return layoutTable(block.rows).totalH + 12;
    if (block.type === 'ul') return block.items.reduce((s, it) => s + wrap(parseInline(it), CW - 13, BODY).length * LINE + 1.5, 0) + 4;
    if (block.type === 'quote') return wrap(parseInline(block.text), CW - 26, 8.6).length * 12.2 + 30;
    return 0;
  }

  // ---------- рендер ----------
  drawTitle();
  for (let bi = 0; bi < blocks.length; bi++) {
    const block = blocks[bi];
    if ((block.type === 'h2' || block.type === 'h3') && blocks[bi + 1]) {
      const headerH = block.type === 'h2' ? 35 : 22;
      if (y + headerH + measureNext(blocks[bi + 1]) > BOTTOM) newPage();
    }
    switch (block.type) {
      case 'h2': drawH2(block.text); break;
      case 'h3': drawH3(block.text); break;
      case 'p': drawP(block.text); break;
      case 'ul': drawUL(block.items); break;
      case 'ol': drawOL(block.items); break;
      case 'quote': drawQuote(block.text); break;
      case 'table': drawTable(block.rows); break;
      case 'image': drawImage(block.alt, block.path); break;
      case 'pagebreak': drawPageBreak(); break;
      case 'hr': drawHr(); break;
    }
  }

  // ---------- колонтитулы ----------
  const range = doc.bufferedPageRange();
  for (let i = 0; i < range.count; i++) {
    doc.switchToPage(i);
    doc.font('regular').fontSize(6.8).fillColor(C.muted);
    doc.text(`${title} · PM-portfolio`, M.l, PAGE.h - 32, { lineBreak: false });
    const pg = `стр. ${i + 1} / ${range.count}`;
    doc.text(pg, PAGE.w - M.r - doc.widthOfString(pg), PAGE.h - 32, { lineBreak: false });
    doc.moveTo(M.l, PAGE.h - 40).lineTo(PAGE.w - M.r, PAGE.h - 40).strokeColor(C.line).lineWidth(0.5).stroke();
  }

  doc.end();
  return new Promise((resolve, reject) => {
    stream.on('finish', resolve);
    stream.on('error', reject);
  });
}

const [inPath, outPath] = process.argv.slice(2);
if (!inPath || !outPath) {
  console.error('usage: node md2pdf.mjs input.md output.pdf');
  process.exit(1);
}
mdToPdf(inPath, outPath, { subtitle: process.env.SUBTITLE }).then(() => console.log('written', outPath)).catch(err => { console.error(err); process.exit(1); });
