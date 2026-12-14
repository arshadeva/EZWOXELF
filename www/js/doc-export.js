/* EZWOXELF — ekspor dokumen ke Word (.docx) dan PDF */
(function () {
  const X = (EZ.DocExport = {});
  const PX_PT = 0.75, CM_PT = 28.3465, CM_TW = 566.93;
  const hex = (c) => { const x = EZ.rgbToHex(c); return x ? x.slice(1).toUpperCase() : null; };

  // ---------- 1. DOM editor -> struktur antara (IR) ----------
  const natCache = {};
  function naturalLH(fontCss) { // tinggi baris "normal" font relatif terhadap ukuran
    if (natCache[fontCss]) return natCache[fontCss];
    const s = document.createElement('span'); s.style.cssText = `font-family:${fontCss};font-size:100px;line-height:normal;position:absolute;visibility:hidden;white-space:nowrap`; s.textContent = 'Hg';
    document.body.appendChild(s); const v = s.getBoundingClientRect().height / 100 / ((document.querySelector('.doc-pages') || {}).style?.zoom || 1); s.remove();
    return (natCache[fontCss] = v > 0.8 && v < 2 ? v : 1.15);
  }
  function runsOf(el, base) {
    const runs = [];
    const z = parseFloat(el.closest('.doc-pages, #print-root')?.style.zoom || 1) || 1;
    function walk(n) {
      if (n.nodeType === 3) {
        if (!n.data) return;
        const p = n.parentElement; const cs = getComputedStyle(p);
        let text = n.data.replace(/​/g, ''); if (!text) return;
        if (cs.textTransform === 'uppercase') text = text.toUpperCase();
        let u = false, bg = null; for (let a = p; a && a !== el.parentElement; a = a.parentElement) { const s = getComputedStyle(a); if (/underline/.test(s.textDecorationLine)) u = true; if (!bg) { const b = EZ.rgbToHex(s.backgroundColor); if (b && b !== '#ffffff' && a !== el) bg = b; } if (a === el) break; }
        runs.push({ text, b: +cs.fontWeight >= 600 || cs.fontWeight === 'bold', i: cs.fontStyle === 'italic', u, s: cs.textDecorationLine.includes('line-through'), color: EZ.rgbToHex(cs.color), bg, font: EZ.fontFromStack(cs.fontFamily), size: parseFloat(cs.fontSize) * PX_PT, sup: cs.verticalAlign === 'super', sub: cs.verticalAlign === 'sub' });
        return;
      }
      if (n.nodeType !== 1) return;
      if (n.hasAttribute('data-caret')) return;
      if (n.classList && n.classList.contains('ez-tab')) { // tab Word -> spasi / titik sepanjang lebarnya
        const cs = getComputedStyle(n); const fs = parseFloat(cs.fontSize) || 16; const w = parseFloat(n.style.width) || fs;
        const dot = n.classList.contains('ld-dot');
        runs.push({ text: dot ? ' ' + '.'.repeat(Math.max(1, Math.round(w / (fs * 0.27)) - 2)) + ' ' : '\u00a0'.repeat(Math.max(1, Math.round(w / (fs * 0.25)))), b: false, i: false, u: false, color: EZ.rgbToHex(cs.color), font: EZ.fontFromStack(cs.fontFamily), size: fs * PX_PT });
        return;
      }
      if (n.tagName === 'BR') { if (n.nextSibling || runs.length === 0) runs.push({ br: true }); return; }
      if (n.tagName === 'IMG') return;
      for (const c of n.childNodes) walk(c);
    }
    for (const c of el.childNodes) walk(c);
    // nomor judul (::before)
    const num = el.getAttribute('data-num');
    if (num && !el.hasAttribute('data-cont')) {
      const cs = getComputedStyle(el);
      const r = { text: num, b: +cs.fontWeight >= 600, i: false, u: false, color: EZ.rgbToHex(cs.color), font: EZ.fontFromStack(cs.fontFamily), size: parseFloat(cs.fontSize) * PX_PT };
      const bab = el.tagName === 'H1' && /^BAB /.test(num);
      runs.unshift(r, bab ? { br: true } : { ...r, text: ' ' });
    }
    void z; void base;
    return runs;
  }
  function paraProps(el) {
    const cs = getComputedStyle(el); const fs = parseFloat(cs.fontSize) || 16;
    const lhPx = cs.lineHeight === 'normal' ? fs * 1.15 : parseFloat(cs.lineHeight);
    return {
      align: /center/.test(cs.textAlign) ? 'center' : /right|end/.test(cs.textAlign) ? 'right' : /justify/.test(cs.textAlign) ? 'justify' : 'left',
      indent: parseFloat(cs.textIndent) || 0, lh: lhPx / fs, fontCss: cs.fontFamily, fs: fs * PX_PT,
      before: parseFloat(cs.marginTop) || 0, after: parseFloat(cs.marginBottom) || 0, padLeft: parseFloat(cs.paddingLeft) || 0,
    };
  }
  function tableIR(t) {
    const rows = []; const tw = t.offsetWidth || 1;
    for (const tr of t.rows) {
      if (tr.hasAttribute('data-rep')) continue;
      const cells = [];
      for (const td of tr.cells) {
        const cs = getComputedStyle(td);
        const paras = []; let cur = [];
        // isi sel: gabungkan teks inline; blok di dalam sel jadi paragraf terpisah
        const blocks = Array.from(td.childNodes).some((n) => n.nodeType === 1 && /^(P|DIV|H\d|UL|OL)$/.test(n.tagName));
        if (blocks) { for (const n of td.childNodes) { if (n.nodeType === 1 && /^(P|DIV|H\d|UL|OL)$/.test(n.tagName)) { if (cur.length) { paras.push(cur); cur = []; } paras.push(runsOf(n)); } else { const tmp = document.createElement('span'); td.insertBefore(tmp, n); tmp.appendChild(n); cur.push(...runsOf(tmp)); td.insertBefore(n, tmp); tmp.remove(); } } if (cur.length) paras.push(cur); }
        else paras.push(runsOf(td));
        cells.push({ paras, header: td.tagName === 'TH', colspan: td.colSpan || 1, rowspan: td.rowSpan || 1, bg: EZ.rgbToHex(cs.backgroundColor), align: /center/.test(cs.textAlign) ? 'center' : /right/.test(cs.textAlign) ? 'right' : 'left', w: td.offsetWidth / tw, noBorder: cs.borderTopStyle === 'none' || EZ.rgbToHex(cs.borderTopColor) === null || cs.borderTopColor === 'rgba(0, 0, 0, 0)' });
      }
      rows.push(cells);
    }
    return { t: 'table', rows, sign: t.classList.contains('ez-sign'), noBorder: t.classList.contains('t-none') || t.classList.contains('ez-sign') };
  }
  function listIR(l, depth, listId) {
    const items = [];
    for (const li of l.children) {
      if (li.tagName !== 'LI') continue;
      const nested = Array.from(li.children).filter((c) => c.tagName === 'UL' || c.tagName === 'OL');
      nested.forEach((n) => n.remove());
      items.push({ runs: runsOf(li), depth, type: l.tagName === 'OL' ? 'ol' : 'ul', listId });
      nested.forEach((n) => { li.appendChild(n); items.push(...listIR(n, depth + 1, listId + '_' + depth)); });
    }
    return items;
  }
  X.buildIR = function (E) {
    const out = []; let listCounter = 0; let lastListId = null;
    E.pages.forEach((p, pi) => {
      const kids = Array.from(p.body.children);
      kids.forEach((el, k) => {
        const startHard = k === 0 && p.hard && pi > 0;
        const cont = el.hasAttribute('data-cont');
        const prev = out[out.length - 1];
        const base = { page: pi, pageStart: k === 0 && !cont, hard: startHard };
        if (el.classList.contains('ez-toc-head')) { out.push({ ...base, t: 'tochead', text: el.textContent, pp: paraProps(el) }); return; }
        if (el.classList.contains('ez-toc-row')) { out.push({ ...base, t: 'toc', label: el.children[0].textContent, pn: el.children[2].textContent, level: +(/l(\d)/.exec(el.className) || [0, 1])[1], pp: paraProps(el), bold: el.classList.contains('l1') }); return; }
        if (el.tagName === 'TABLE') { const t = tableIR(el); if (cont && prev && prev.t === 'table') { prev.rows.push(...t.rows); return; } out.push({ ...base, ...t, pp: paraProps(el) }); return; }
        if (el.tagName === 'UL' || el.tagName === 'OL') {
          const id = cont && lastListId ? lastListId : 'L' + ++listCounter; lastListId = id;
          const items = listIR(el, 0, id); if (cont && prev && prev.t === 'list') { prev.items.push(...items); return; }
          out.push({ ...base, t: 'list', items, pp: paraProps(el) }); return;
        }
        if (el.tagName === 'HR') { out.push({ ...base, t: 'hr' }); return; }
        const img = el.querySelector('img');
        if (img && !el.textContent.trim()) { out.push({ ...base, t: 'img', src: img.src, w: img.offsetWidth, h: img.offsetHeight, align: paraProps(el).align }); return; }
        const runs = runsOf(el);
        if (cont && prev && prev.t === 'p') { const sp = prev.runs.length && !/\s$/.test(prev.runs[prev.runs.length - 1].text || '') ? [{ ...prev.runs[prev.runs.length - 1], text: ' ', br: false }] : []; prev.runs.push(...sp, ...runs); return; }
        out.push({ ...base, t: 'p', tag: el.tagName, level: /^H[1-3]$/.test(el.tagName) ? +el.tagName[1] : 0, runs, pp: paraProps(el) });
      });
    });
    return out;
  };

  // ---------- 2. DOCX ----------
  X.docx = async function (E) {
    if (!EZ.License.canSave()) return EZ.License.needPro('menyimpan ke Word');
    const done = EZ.loading('Membuat file Word...');
    try {
      const bytes = await X.docxBytes(E);
      done();
      await EZ.saveFile(EZ.safeName(E.serialize().title) + '.docx', bytes, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    } catch (e) { done(); console.error(e); EZ.toast('Gagal membuat Word: ' + e.message, 'err', 5000); }
  };
  X.docxBytes = async function (E) {
    const D = window.docx; const S = E.settings; const F = S.footer, H = S.header;
    const ir = X.buildIR(E);
    const AL = { left: D.AlignmentType.LEFT, center: D.AlignmentType.CENTER, right: D.AlignmentType.RIGHT, justify: D.AlignmentType.JUSTIFIED };
    let dims = { A4: [21, 29.7], F4: [21.5, 33], Letter: [21.59, 27.94], Legal: [21.59, 35.56], A5: [14.8, 21] }[S.size] || [21, 29.7];
    if (S.orient === 'landscape') dims = [dims[1], dims[0]];
    const contentTw = (dims[0] - S.margin.l - S.margin.r) * CM_TW;
    const run = (r) => {
      if (r.br) return new D.TextRun({ text: '', break: 1 });
      const o = { text: r.text, bold: r.b, italics: r.i, font: r.font ? r.font.name : S.font, size: Math.round((r.size || S.fontSize) * 2) };
      if (r.u) o.underline = {}; if (r.s) o.strike = true;
      if (r.color && r.color !== '#000000') o.color = r.color.slice(1);
      if (r.bg) o.shading = { type: D.ShadingType.CLEAR, fill: r.bg.slice(1), color: 'auto' };
      if (r.sup) o.superScript = true; if (r.sub) o.subScript = true;
      return new D.TextRun(o);
    };
    const indentOf = (pp) => { const o = {}; if (pp.padLeft) o.left = Math.round(pp.padLeft * 15); if (pp.indent > 0) o.firstLine = Math.round(pp.indent * 15); else if (pp.indent < 0) o.hanging = Math.round(-pp.indent * 15); return Object.keys(o).length ? o : undefined; };
    const spacing = (pp) => ({ line: Math.round(240 * Math.min(3, Math.max(0.8, pp.lh / EZ.Doc.WL))), lineRule: D.LineRuleType ? D.LineRuleType.AUTO : undefined, before: Math.round(pp.before * PX_PT * 20), after: Math.round(pp.after * PX_PT * 20) });
    const HL = { 1: D.HeadingLevel.HEADING_1, 2: D.HeadingLevel.HEADING_2, 3: D.HeadingLevel.HEADING_3 };
    // bagi section (halaman romawi vs angka)
    const romanN = F.pageNum ? E.romanCount() : 0;
    let splitAt = -1;
    if (romanN > 0) splitAt = ir.findIndex((b) => b.page >= romanN && b.pageStart);
    const instances = {}; let instN = 0;
    const children = [[], []];
    for (let k = 0; k < ir.length; k++) {
      const b = ir[k]; const sec = splitAt >= 0 && k >= splitAt ? 1 : 0;
      const brk = b.hard && !(k === splitAt);
      const out = children[sec];
      if (b.t === 'p') {
        out.push(new D.Paragraph({ children: b.runs.map(run), alignment: AL[b.pp.align], heading: HL[b.level], spacing: spacing(b.pp), indent: indentOf(b.pp), pageBreakBefore: brk || undefined, keepNext: b.level ? true : undefined }));
      } else if (b.t === 'tochead') {
        out.push(new D.Paragraph({ children: [new D.TextRun({ text: b.text, bold: true, font: S.font, size: 28 })], alignment: D.AlignmentType.CENTER, spacing: { after: 240 }, pageBreakBefore: brk || undefined }));
      } else if (b.t === 'toc') {
        out.push(new D.Paragraph({ children: [new D.TextRun({ text: b.label, bold: b.bold, font: S.font, size: S.fontSize * 2 }), new D.TextRun({ children: [new D.Tab(), b.pn], bold: b.bold, font: S.font, size: S.fontSize * 2 })], tabStops: [{ type: D.TabStopType.RIGHT, position: Math.round(contentTw) - 10, leader: D.LeaderType ? D.LeaderType.DOT : 'dot' }], indent: { left: (b.level - 1) * 450 }, spacing: { line: Math.round(240 * Math.min(2, b.pp.lh)), after: 60 }, pageBreakBefore: brk || undefined }));
      } else if (b.t === 'list') {
        b.items.forEach((it, j) => {
          const key = it.listId; if (!(key in instances)) instances[key] = ++instN;
          out.push(new D.Paragraph({ children: it.runs.map(run), numbering: { reference: it.type === 'ol' ? 'ez-num' : 'ez-bullet', level: Math.min(it.depth, 2), instance: instances[key] }, spacing: spacing(b.pp), pageBreakBefore: (brk && j === 0) || undefined }));
        });
      } else if (b.t === 'hr') {
        out.push(new D.Paragraph({ children: [], border: { bottom: { style: D.BorderStyle.SINGLE, size: 6, color: '000000', space: 1 } }, pageBreakBefore: brk || undefined }));
      } else if (b.t === 'img') {
        try {
          const bytes = EZ.dataUrlToBytes(b.src); const type = /image\/png/.test(b.src) ? 'png' : /image\/gif/.test(b.src) ? 'gif' : 'jpg';
          out.push(new D.Paragraph({ children: [new D.ImageRun({ type, data: bytes, transformation: { width: Math.round(b.w), height: Math.round(b.h) } })], alignment: AL[b.align] || D.AlignmentType.CENTER, pageBreakBefore: brk || undefined }));
        } catch (e) { /* lewati gambar rusak */ }
      } else if (b.t === 'table') {
        if (brk) out.push(new D.Paragraph({ children: [new D.PageBreak()] }));
        const NB = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' }, SB = { style: D.BorderStyle.SINGLE, size: 4, color: '000000' };
        const rows = b.rows.map((cells) => new D.TableRow({ cantSplit: false, tableHeader: cells.every((c) => c.header) || undefined, children: cells.map((c) => {
          const bd = b.noBorder ? NB : SB;
          return new D.TableCell({
            children: c.paras.map((rs) => new D.Paragraph({ children: rs.map(run), alignment: b.sign ? D.AlignmentType.CENTER : c.header ? D.AlignmentType.CENTER : AL[c.align] })),
            columnSpan: c.colspan > 1 ? c.colspan : undefined, rowSpan: c.rowspan > 1 ? c.rowspan : undefined,
            width: { size: Math.round(c.w * 100), type: D.WidthType.PERCENTAGE },
            shading: c.bg && c.bg !== '#ffffff' ? { type: D.ShadingType.CLEAR, fill: c.bg.slice(1), color: 'auto' } : undefined,
            borders: { top: bd, bottom: bd, left: bd, right: bd },
            margins: { top: 40, bottom: 40, left: 90, right: 90 },
          });
        }) }));
        out.push(new D.Table({ rows, width: { size: 100, type: D.WidthType.PERCENTAGE } }));
        out.push(new D.Paragraph({ children: [], spacing: { after: 60 } }));
      }
    }
    // header / footer
    const fmtChildren = (fmt) => {
      const C = D.PageNumber.CURRENT;
      if (fmt === 'hal') return ['Halaman ', C]; if (fmt === 'dash') return ['- ', C, ' -']; if (fmt === 'of') return [C, ' dari ', D.PageNumber.TOTAL_PAGES]; return [C];
    };
    const runOpts = { font: S.font, size: 20 };
    const slots = (text, align, num, numAlign) => {
      const sl = { left: [], center: [], right: [] };
      if (text) sl[align].push(new D.TextRun({ ...runOpts, text }));
      if (num) { if (sl[numAlign].length) sl[numAlign].push(new D.TextRun({ ...runOpts, text: '   ' })); sl[numAlign].push(new D.TextRun({ ...runOpts, children: fmtChildren(F.fmt) })); }
      const used = Object.entries(sl).filter(([, v]) => v.length);
      if (used.length <= 1) { const [al, ch] = used[0] || ['left', []]; return new D.Paragraph({ children: ch, alignment: AL[al] }); }
      return new D.Paragraph({ tabStops: [{ type: D.TabStopType.CENTER, position: Math.round(contentTw / 2) }, { type: D.TabStopType.RIGHT, position: Math.round(contentTw) }], children: [...sl.left, new D.TextRun({ ...runOpts, children: [new D.Tab()] }), ...sl.center, new D.TextRun({ ...runOpts, children: [new D.Tab()] }), ...sl.right] });
    };
    const mkFooter = () => { const p = slots(F.on ? F.text : '', F.align, F.pageNum, F.numAlign); return new D.Footer({ children: [F.on && F.line ? new D.Paragraph({ children: [], border: { top: { style: D.BorderStyle.SINGLE, size: 6, color: '000000', space: 1 } } }) : null, p].filter(Boolean) }); };
    const mkHeader = () => new D.Header({ children: H.on ? [new D.Paragraph({ children: [new D.TextRun({ ...runOpts, text: H.text })], alignment: AL[H.align], border: H.line ? { bottom: { style: D.BorderStyle.SINGLE, size: 6, color: '000000', space: 1 } } : undefined })] : [] });
    const empty = () => ({ header: new D.Header({ children: [] }), footer: new D.Footer({ children: [] }) });
    const pageProps = (start, fmtType) => ({ page: { size: { width: Math.round(dims[0] * CM_TW), height: Math.round(dims[1] * CM_TW) }, margin: { top: Math.round(S.margin.t * CM_TW), bottom: Math.round(S.margin.b * CM_TW), left: Math.round(S.margin.l * CM_TW), right: Math.round(S.margin.r * CM_TW), header: 709, footer: 709 }, pageNumbers: { start, formatType: fmtType } } });
    const sections = [];
    const sec0 = { properties: { ...pageProps(1, romanN > 0 ? D.NumberFormat.LOWER_ROMAN : D.NumberFormat.DECIMAL) }, headers: { default: mkHeader() }, footers: { default: mkFooter() }, children: children[0] };
    if (romanN === 0) sec0.properties.page.pageNumbers.start = Number(F.start) || 1;
    if (F.hideFirst) { sec0.properties.titlePage = true; const e = empty(); sec0.headers.first = e.header; sec0.footers.first = e.footer; }
    sections.push(sec0);
    if (children[1].length) sections.push({ properties: { ...pageProps(Number(F.start) || 1, D.NumberFormat.DECIMAL), type: D.SectionType.NEXT_PAGE }, headers: { default: mkHeader() }, footers: { default: mkFooter() }, children: children[1] });
    if (!sections[0].children.length) sections[0].children.push(new D.Paragraph({ children: [] }));
    const hstyle = (sz) => ({ run: { font: S.font, size: Math.round(sz * 2), bold: true, color: '000000' }, paragraph: { spacing: { before: 120, after: 120 } } });
    const lvl = (fmt, text) => [0, 1, 2].map((level) => ({ level, format: fmt, text: fmt === D.LevelFormat.BULLET ? ['•', '◦', '▪'][level] : `%${level + 1}.`, alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 720 * (level + 1), hanging: 360 } } } }));
    const doc = new D.Document({
      creator: 'EZWOXELF', title: E.serialize().title,
      styles: { default: { document: { run: { font: S.font, size: Math.round(S.fontSize * 2) } }, heading1: hstyle(14), heading2: hstyle(S.fontSize), heading3: hstyle(S.fontSize), title: hstyle(16) } },
      numbering: { config: [{ reference: 'ez-bullet', levels: lvl(D.LevelFormat.BULLET) }, { reference: 'ez-num', levels: lvl(D.LevelFormat.DECIMAL) }] },
      sections,
    });
    const blob = await D.Packer.toBlob(doc);
    return new Uint8Array(await blob.arrayBuffer());
  };

  // ---------- 3. PDF ----------
  X.pdf = async function (E) {
    if (!EZ.License.canSave()) return EZ.License.needPro('menyimpan ke PDF');
    const done = EZ.loading('Membuat file PDF...');
    try {
      let bytes;
      if (EZ.isElectron) bytes = await X.electronPdf(E);
      else bytes = await X.pdfBytes(E);
      done();
      await EZ.saveFile(EZ.safeName(E.serialize().title) + '.pdf', bytes, 'application/pdf');
    } catch (e) { done(); console.error(e); EZ.toast('Gagal membuat PDF: ' + e.message, 'err', 5000); }
  };
  function preparePrint(E) {
    const root = EZ.$('#print-root'); root.innerHTML = '';
    const box = E.pagesBox.cloneNode(true); box.style.zoom = 1; box.style.padding = '0'; box.style.gap = '0'; box.style.display = 'block';
    box.querySelectorAll('[contenteditable]').forEach((x) => x.removeAttribute('contenteditable'));
    box.querySelectorAll('.watermark,.page-tag').forEach((x) => x.remove());
    root.appendChild(box);
    let d = { A4: [21, 29.7], F4: [21.5, 33], Letter: [21.59, 27.94], Legal: [21.59, 35.56], A5: [14.8, 21] }[E.settings.size] || [21, 29.7];
    if (E.settings.orient === 'landscape') d = [d[1], d[0]];
    let st = EZ.$('#print-page-style'); if (!st) { st = document.createElement('style'); st.id = 'print-page-style'; document.head.appendChild(st); }
    st.textContent = `@page{size:${d[0]}cm ${d[1]}cm;margin:0}`;
    return d;
  }
  X.electronPdf = async function (E) {
    const d = preparePrint(E);
    const r = await window.ezNative.printToPDF({ width: d[0], height: d[1] });
    EZ.$('#print-root').innerHTML = '';
    return r;
  };
  X.print = function (E) {
    if (!EZ.License.canSave()) return EZ.License.needPro('mencetak');
    preparePrint(E);
    setTimeout(() => { window.print(); setTimeout(() => (EZ.$('#print-root').innerHTML = ''), 1000); }, 200);
  };

  const measureCtx = document.createElement('canvas').getContext('2d');
  X.pdfBytes = async function (E) {
    const S = E.settings, F = S.footer, H = S.header;
    const ir = X.buildIR(E);
    let dims = { A4: [21, 29.7], F4: [21.5, 33], Letter: [21.59, 27.94], Legal: [21.59, 35.56], A5: [14.8, 21] }[S.size] || [21, 29.7];
    if (S.orient === 'landscape') dims = [dims[1], dims[0]];
    const W = dims[0] * CM_PT, contentW = (dims[0] - S.margin.l - S.margin.r) * CM_PT;
    const fonts = new Set([EZ.fontByName(S.font).pdf]);
    const run = (r) => {
      if (r.br) return { text: '\n' };
      const f = (r.font || EZ.fontByName(S.font)).pdf; fonts.add(f);
      const o = { text: r.text, font: f, fontSize: r.size || S.fontSize };
      if (r.b) o.bold = true; if (r.i) o.italics = true; if (r.u) o.decoration = 'underline'; if (r.s) o.decoration = 'lineThrough';
      if (r.color && r.color !== '#000000') o.color = r.color; if (r.bg) o.background = r.bg;
      if (r.sup) o.sup = true; if (r.sub) o.sub = true;
      return o;
    };
    const nat = {}; const pdfName = (css) => (EZ.fontFromStack(css) || EZ.fontByName(S.font)).pdf;
    for (const n of new Set([EZ.fontByName(S.font).pdf, ...ir.filter((b) => b.pp).map((b) => pdfName(b.pp.fontCss))])) nat[n] = await EZ.pdfNatLH(n);
    const lhFor = (pp) => Math.max(0.6, pp.lh / (nat[pdfName(pp.fontCss)] || 1.15));
    const content = []; let prevAfter = 0;
    for (const b of ir) {
      // ikuti pemisahan halaman editor agar nomor halaman & daftar isi sama persis
      const brk = b.hard || (b.pageStart && b.page > 0) ? 'before' : undefined;
      // margin CSS saling "runtuh" (collapse): jarak = max(bawah sebelumnya, atas ini)
      const pageTop = brk || content.length === 0;
      const top = (before) => { const v = pageTop ? before : Math.max(0, before - prevAfter); return v; };
      if (b.t === 'p') {
        const runs = b.runs.length ? b.runs.map(run) : [{ text: ' ' }];
        content.push({ text: runs, alignment: b.pp.align, lineHeight: lhFor(b.pp), leadingIndent: b.pp.indent > 0 ? b.pp.indent * PX_PT : undefined, margin: [b.pp.padLeft * PX_PT, top(b.pp.before * PX_PT), 0, b.pp.after * PX_PT], pageBreak: brk, headlineLevel: b.level || undefined, fontSize: b.pp.fs });
      } else if (b.t === 'tochead') {
        content.push({ text: b.text, bold: true, fontSize: b.pp.fs, alignment: 'center', lineHeight: lhFor(b.pp), margin: [0, top(b.pp.before * PX_PT), 0, b.pp.after * PX_PT], pageBreak: brk });
      } else if (b.t === 'toc') {
        const fontCss = (EZ.fontByName(S.font) || EZ.FONTS[0]).css; const fs = S.fontSize / PX_PT;
        measureCtx.font = `${b.bold ? 'bold ' : ''}${fs}px ${fontCss}`;
        const indent = (b.level - 1) * 22; const avail = contentW / PX_PT - indent * (1 / PX_PT) - measureCtx.measureText(b.label + '  ' + b.pn).width - 6;
        const dotW = measureCtx.measureText('.').width || 3; const dots = ' ' + '.'.repeat(Math.max(2, Math.floor(avail / dotW) - 1)) + ' ';
        fonts.add(EZ.fontByName(S.font).pdf);
        content.push({ columns: [{ width: '*', text: [{ text: b.label, bold: b.bold }, { text: dots, bold: false }] }, { width: 'auto', text: b.pn, bold: b.bold }], columnGap: 2, margin: [indent, top(b.pp.before * PX_PT), 0, b.pp.after * PX_PT], lineHeight: lhFor(b.pp), pageBreak: brk });
      } else if (b.t === 'list') {
        const mk = (it) => ({ text: it.runs.map(run), margin: [it.depth * 14, 0, 0, 0], lineHeight: lhFor(b.pp) });
        // kelompokkan per jenis daftar teratas
        const ol = b.items[0] && b.items[0].type === 'ol';
        content.push({ [ol ? 'ol' : 'ul']: b.items.map(mk), margin: [6, top(b.pp.before * PX_PT), 0, b.pp.after * PX_PT], pageBreak: brk });
      } else if (b.t === 'hr') {
        content.push({ canvas: [{ type: 'line', x1: 0, y1: 0, x2: contentW, y2: 0, lineWidth: 0.75 }], margin: [0, 4, 0, 6], pageBreak: brk });
      } else if (b.t === 'img') {
        if (/^data:image\/(png|jpe?g)/.test(b.src)) content.push({ image: b.src, width: Math.min(contentW, b.w * PX_PT), alignment: b.align === 'justify' ? 'center' : b.align || 'center', margin: [0, 2, 0, 6], pageBreak: brk });
      } else if (b.t === 'table') {
        // peta grid (colspan/rowspan)
        const ncol = Math.max(...b.rows.map((r) => r.reduce((s, c) => s + c.colspan, 0)));
        const body = []; const occupied = [];
        b.rows.forEach((cells, ri) => {
          const row = new Array(ncol).fill(null); let ci = 0;
          for (const c of cells) {
            while (occupied[ri] && occupied[ri][ci]) { row[ci] = {}; ci++; }
            const cell = { stack: c.paras.map((rs) => ({ text: rs.length ? rs.map(run) : ' ', alignment: b.sign ? 'center' : c.header ? 'center' : c.align })), fillColor: c.bg && c.bg !== '#ffffff' ? c.bg : undefined };
            if (c.header) cell.bold = true;
            if (c.colspan > 1) cell.colSpan = c.colspan; if (c.rowspan > 1) cell.rowSpan = c.rowspan;
            row[ci] = cell;
            for (let dr = 0; dr < c.rowspan; dr++) for (let dc = 0; dc < c.colspan; dc++) { if (dr === 0 && dc === 0) continue; (occupied[ri + dr] = occupied[ri + dr] || [])[ci + dc] = true; if (dr === 0) row[ci + dc] = {}; }
            ci += c.colspan;
          }
          for (let k = 0; k < ncol; k++) if (row[k] == null) row[k] = occupied[ri] && occupied[ri][k] ? {} : { text: '' };
          body.push(row);
        });
        const first = b.rows[0] || []; const widths = []; first.forEach((c) => { for (let k = 0; k < c.colspan; k++) widths.push(Math.max(10, (c.w / c.colspan) * contentW - 9)); });
        while (widths.length < ncol) widths.push('*');
        const headerRows = first.length && first.every((c) => c.header) ? 1 : 0;
        content.push({ table: { widths: widths.slice(0, ncol), body, headerRows, dontBreakRows: true }, layout: b.noBorder ? 'noBorders' : { hLineWidth: () => 0.75, vLineWidth: () => 0.75, paddingLeft: () => 4, paddingRight: () => 4, paddingTop: () => 2, paddingBottom: () => 2 }, margin: [0, top(b.pp.before * PX_PT), 0, b.pp.after * PX_PT], fontSize: b.pp.fs, pageBreak: brk });
      }
      const last = content[content.length - 1]; prevAfter = last && last.margin ? last.margin[3] || 0 : 0;
    }
    const pf = EZ.fontByName(S.font).pdf;
    const ml = S.margin.l * CM_PT, mr = S.margin.r * CM_PT;
    const label = (i) => E.numLabel(E.pageLabel(i), F.fmt, '__TOTAL__');
    const dd = {
      pageSize: { width: W, height: dims[1] * CM_PT },
      pageMargins: [ml, S.margin.t * CM_PT, mr, S.margin.b * CM_PT],
      defaultStyle: { font: pf, fontSize: S.fontSize, lineHeight: S.lineHeight / (nat[pf] || 1.15) },
      info: { title: E.serialize().title, creator: 'EZWOXELF' },
      header: (cur) => {
        if (!H.on || (F.hideFirst && cur === 1)) return null;
        return { text: H.text, alignment: H.align, fontSize: 10, font: pf, margin: [ml, Math.min(1.25, S.margin.t * 0.45) * CM_PT, mr, 0] };
      },
      footer: (cur, total) => {
        if (F.hideFirst && cur === 1) return null;
        const num = F.pageNum ? label(cur - 1).replace('__TOTAL__', total) : '';
        const txt = F.on ? F.text : '';
        if (!num && !txt) return null;
        const top = (S.margin.b - Math.min(1.25, S.margin.b * 0.45)) * CM_PT - 14;
        const sl = { left: '', center: '', right: '' };
        if (txt) sl[F.align] += txt; if (num) sl[F.numAlign] += (sl[F.numAlign] ? '   ' : '') + num;
        const cols = { columns: [{ text: sl.left, alignment: 'left' }, { text: sl.center, alignment: 'center' }, { text: sl.right, alignment: 'right' }] };
        const items = F.on && F.line ? [{ canvas: [{ type: 'line', x1: 0, y1: 0, x2: contentW, y2: 0, lineWidth: 0.75 }], margin: [0, 0, 0, 3] }, cols] : [cols];
        return { stack: items, fontSize: 10, font: pf, margin: [ml, Math.max(4, top), mr, 0] };
      },
      content,
    };
    fonts.add(pf);
    return EZ.makePdf(dd, Array.from(fonts));
  };
})();
