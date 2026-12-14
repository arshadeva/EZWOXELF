/* EZWOXELF — Lembar Hitung (pengganti Excel) dengan tombol rumus 1-klik */
(function () {
  const { h, icon, rb, rgroup } = EZ; const F = EZ.Formula;
  EZ.Sheet = {};
  EZ.Sheet.newSheet = (name = 'Lembar1') => ({ name, cells: {}, rows: 100, cols: 26, colW: {} });
  EZ.Sheet.newDoc = (title = 'Lembar Hitung Baru') => ({ id: EZ.uid(), type: 'sheet', title, sheets: [EZ.Sheet.newSheet()], active: 0 });

  const FMTS = [['general', 'Umum'], ['num', 'Angka 1.000'], ['num2', 'Desimal 1.000,00'], ['rp', 'Rupiah Rp1.000'], ['pct', 'Persen %'], ['text', 'Teks']];
  function fmtVal(v, fmt) {
    if (F.isErr(v)) return v.err;
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    if (typeof v !== 'number') return v == null ? '' : String(v);
    if (!isFinite(v)) return '#NUM!';
    switch (fmt) {
      case 'num': return v.toLocaleString('id-ID', { maximumFractionDigits: 0 });
      case 'num2': return v.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      case 'rp': return (v < 0 ? '-Rp' : 'Rp') + Math.abs(v).toLocaleString('id-ID', { maximumFractionDigits: 0 });
      case 'pct': return (v * 100).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '%';
      default: return Number.isInteger(v) ? v.toLocaleString('id-ID', { useGrouping: Math.abs(v) >= 10000 }) : (+v.toPrecision(12)).toLocaleString('id-ID', { maximumFractionDigits: 10, useGrouping: Math.abs(v) >= 10000 });
    }
  }
  EZ.Sheet.fmtVal = fmtVal;
  // geser referensi relatif dalam rumus (untuk isi ke bawah / salin)
  function shiftFormula(f, dc, dr) {
    return f.replace(/("[^"]*")|(\$?)([A-Z]{1,3})(\$?)(\d+)(?![A-Z0-9(])/gi, (m, str, d1, col, d2, row) => {
      if (str) return str;
      const c = d1 ? F.colIndex(col) : F.colIndex(col) + dc, r = d2 ? +row : +row + dr;
      if (c < 0 || r < 1) return '#REF!';
      return d1 + F.colName(c) + d2 + r;
    });
  }
  EZ.Sheet.shiftFormula = shiftFormula;

  EZ.Sheet.open = function (data, ctx) {
    const E = { data };
    let sh = data.sheets[data.active || 0];
    let vals = {};
    let A = { c: 0, r: 0 }, B = { c: 0, r: 0 }; // anchor & focus seleksi
    let blockMode = false, editing = null, dirty = false;
    const undo = [], redo = [];
    const isTouch = matchMedia('(pointer:coarse)').matches;

    // ---------- elemen ----------
    const addrBox = h('input', { class: 'addr', readonly: true });
    const fbar = h('input', { class: 'fbar', placeholder: 'Ketik angka, teks, atau rumus (contoh: =A1*B1)' });
    const selInfo = h('span', { class: 'selinfo' });
    const bar = h('div', { class: 'sheet-bar' }, addrBox, h('span', { class: 'fx' }, 'fx'), fbar, h('span', { class: 'hide-m' }, selInfo));
    const table = h('table', { class: 'grid' });
    const zoomer = h('div', { class: 'grid-zoom' }, table);
    const wrap = h('div', { class: 'grid-wrap' }, zoomer);
    let zoom = 1; const zoomLbl = h('span', null, '100%');
    const setZoom = (z) => { zoom = Math.max(0.4, Math.min(3, z)); zoomer.style.zoom = zoom; zoomLbl.textContent = Math.round(zoom * 100) + '%'; };
    EZ.pinchZoom(wrap, { get: () => zoom, set: setZoom, min: 0.4, max: 3 });
    const zoomBox = h('div', { class: 'doc-zoom' }, h('button', { class: 'iconbtn', title: 'Perkecil', onclick: () => setZoom(zoom - 0.15) }, EZ.icon('zoomOut')), h('button', { class: 'zl', title: 'Normal', onclick: () => setZoom(1) }, EZ.icon('fit'), zoomLbl), h('button', { class: 'iconbtn', title: 'Perbesar', onclick: () => setZoom(zoom + 0.15) }, EZ.icon('zoomIn')));
    const tabsBar = h('div', { class: 'sheet-tabs' });
    let tds = []; // tds[r][c]

    const norm = () => ({ c1: Math.min(A.c, B.c), c2: Math.max(A.c, B.c), r1: Math.min(A.r, B.r), r2: Math.max(A.r, B.r) });
    const raw = (c, r) => { const x = sh.cells[F.addr(c, r)]; return x ? x.v : ''; };
    const style = (c, r) => (sh.cells[F.addr(c, r)] || {}).s || {};
    function setRaw(c, r, v) {
      const a = F.addr(c, r);
      if (v === '' || v == null) { if (sh.cells[a]) { delete sh.cells[a].v; if (!sh.cells[a].s || !Object.keys(sh.cells[a].s).length) delete sh.cells[a]; } }
      else { (sh.cells[a] = sh.cells[a] || {}).v = v; }
      ensureSize(c, r);
    }
    function setStyle(c, r, k, v) { const a = F.addr(c, r); const cell = (sh.cells[a] = sh.cells[a] || {}); cell.s = cell.s || {}; if (v == null || v === false || v === '') delete cell.s[k]; else cell.s[k] = v; }
    function ensureSize(c, r) { let grow = false; if (r >= sh.rows - 1) { sh.rows = r + 20; grow = true; } if (c >= sh.cols - 1) { sh.cols = c + 5; grow = true; } if (grow) needRebuild = true; }
    let needRebuild = false;

    // ---------- render ----------
    function build() {
      table.innerHTML = ''; tds = [];
      const cg = h('colgroup', null, h('col', { style: { width: '46px' } }));
      for (let c = 0; c < sh.cols; c++) cg.appendChild(h('col', { style: { width: (sh.colW[c] || 96) + 'px' } }));
      table.appendChild(cg);
      const thr = h('tr', null, h('th', { class: 'corner' }));
      for (let c = 0; c < sh.cols; c++) {
        const th = h('th', { 'data-c': c, style: { position: 'sticky' } }, F.colName(c));
        th.appendChild(h('span', { 'data-resize': c, style: { position: 'absolute', right: '-3px', top: 0, bottom: 0, width: '8px', cursor: 'col-resize' } }));
        thr.appendChild(th);
      }
      table.appendChild(h('thead', null, thr));
      const tb = h('tbody');
      for (let r = 0; r < sh.rows; r++) {
        const tr = h('tr', null, h('th', { 'data-r': r }, r + 1)); const row = [];
        for (let c = 0; c < sh.cols; c++) { const td = document.createElement('td'); td.dataset.c = c; td.dataset.r = r; tr.appendChild(td); row.push(td); }
        tb.appendChild(tr); tds.push(row);
      }
      table.appendChild(tb);
      needRebuild = false;
      recalc(); paintSel();
    }
    function recalc() {
      if (needRebuild) return build();
      vals = F.computeAll(sh.cells);
      for (let r = 0; r < sh.rows; r++) for (let c = 0; c < sh.cols; c++) paintCell(c, r);
    }
    function paintCell(c, r) {
      const td = tds[r] && tds[r][c]; if (!td) return;
      const a = F.addr(c, r); const v = vals[a]; const s = style(c, r);
      const txt = fmtVal(v === undefined ? '' : v, s.fmt);
      if (td.textContent !== txt) td.textContent = txt;
      const isNum = typeof v === 'number';
      td.className = (isNum ? 'num' : '') + (F.isErr(v) ? ' err' : '');
      td.style.fontWeight = s.b ? '700' : ''; td.style.fontStyle = s.i ? 'italic' : ''; td.style.textDecoration = s.u ? 'underline' : '';
      td.style.textAlign = s.al || ''; td.style.background = s.bg || ''; td.style.color = s.fc || '';
      td.style.borderBottom = s.bd ? '1px solid #334155' : ''; td.style.borderRight = s.bd ? '1px solid #334155' : '';
    }
    function paintSel() {
      table.querySelectorAll('td.sel,td.anchor').forEach((x) => x.classList.remove('sel', 'anchor'));
      table.querySelectorAll('th.hl').forEach((x) => x.classList.remove('hl'));
      const { c1, c2, r1, r2 } = norm();
      for (let r = r1; r <= Math.min(r2, sh.rows - 1); r++) for (let c = c1; c <= Math.min(c2, sh.cols - 1); c++) tds[r][c].classList.add('sel');
      if (tds[A.r] && tds[A.r][A.c]) tds[A.r][A.c].classList.add('anchor');
      for (let c = c1; c <= c2; c++) { const th = table.querySelector(`thead th[data-c="${c}"]`); if (th) th.classList.add('hl'); }
      for (let r = r1; r <= r2; r++) { const th = table.querySelector(`tbody th[data-r="${r}"]`); if (th) th.classList.add('hl'); }
      addrBox.value = c1 === c2 && r1 === r2 ? F.addr(A.c, A.r) : F.addr(c1, r1) + ':' + F.addr(c2, r2);
      if (document.activeElement !== fbar) fbar.value = raw(A.c, A.r);
      // info ringkas
      let sum = 0, n = 0, cnt = 0;
      for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) { const v = vals[F.addr(c, r)]; if (v !== '' && v != null) cnt++; if (typeof v === 'number') { sum += v; n++; } }
      selInfo.textContent = cnt > 1 ? `Jumlah: ${fmtVal(sum)}   Rata-rata: ${n ? fmtVal(sum / n) : '-'}   Data: ${cnt}` : '';
      fmtSel.value = style(A.c, A.r).fmt || 'general';
    }
    function scrollIntoCell(c, r) {
      const td = tds[r] && tds[r][c]; if (!td) return;
      const wr = wrap.getBoundingClientRect(), tr = td.getBoundingClientRect();
      if (tr.right > wr.right) wrap.scrollLeft += tr.right - wr.right + 20; else if (tr.left < wr.left + 46) wrap.scrollLeft -= wr.left + 46 - tr.left + 10;
      if (tr.bottom > wr.bottom) wrap.scrollTop += tr.bottom - wr.bottom + 20; else if (tr.top < wr.top + 26) wrap.scrollTop -= wr.top + 26 - tr.top + 10;
    }
    function select(c, r, extend) {
      c = Math.max(0, c); r = Math.max(0, r); ensureSize(c, r); if (needRebuild) build();
      if (extend) B = { c, r }; else { A = { c, r }; B = { c, r }; }
      paintSel(); scrollIntoCell(c, r);
    }

    // ---------- undo ----------
    const snap = () => JSON.stringify(data.sheets);
    let last = null;
    function pushUndo() { const s = snap(); if (s === last) return; if (last) undo.push(last); if (undo.length > 80) undo.shift(); redo.length = 0; last = s; }
    function restore(s) { data.sheets = JSON.parse(s); sh = data.sheets[Math.min(data.active, data.sheets.length - 1)]; build(); renderTabs(); changed(false); }
    function doUndo() { pushUndo(); if (!undo.length) return EZ.toast('Tidak ada yang bisa dibatalkan'); redo.push(last); last = undo.pop(); restore(last); }
    function doRedo() { if (!redo.length) return; undo.push(last); last = redo.pop(); restore(last); }
    const autosave = EZ.debounce(() => { if (EZ.License.canSave()) { EZ.store.put(E.serialize()); dirty = false; } }, 1200);
    function changed(withUndo = true) { dirty = true; autosave(); if (withUndo) pushUndo(); }
    E.serialize = () => { data.title = ctx.getTitle(); return data; };
    E.isDirty = () => dirty;
    E.flush = () => { if (EZ.License.canSave()) return EZ.store.put(E.serialize()); };

    // ---------- edit sel ----------
    function startEdit(initial) {
      if (editing) return;
      const td = tds[A.r][A.c];
      const inp = h('input', { class: 'cell-editor' });
      inp.value = initial != null ? initial : String(raw(A.c, A.r) ?? '');
      const pos = () => { Object.assign(inp.style, { left: td.offsetLeft + 'px', top: td.offsetTop + 'px', width: Math.max(td.offsetWidth, 140) + 'px', height: td.offsetHeight + 'px' }); };
      pos(); zoomer.appendChild(inp); editing = { inp, c: A.c, r: A.r };
      inp.focus(); if (initial == null) inp.select(); else inp.setSelectionRange(inp.value.length, inp.value.length);
      inp.addEventListener('input', () => (fbar.value = inp.value));
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); commitEdit(); select(A.c, A.r + 1); }
        else if (e.key === 'Tab') { e.preventDefault(); commitEdit(); select(A.c + (e.shiftKey ? -1 : 1), A.r); }
        else if (e.key === 'Escape') { cancelEdit(); }
      });
      inp.addEventListener('blur', () => setTimeout(() => { if (editing && editing.inp === inp && !pickingRef) commitEdit(); }, 120));
    }
    let pickingRef = false;
    function commitEdit(val) {
      const ed = editing; if (!ed && val === undefined) return;
      const v = val !== undefined ? val : ed.inp.value;
      const c = ed ? ed.c : A.c, r = ed ? ed.r : A.r;
      if (ed) { ed.inp.remove(); editing = null; }
      if (String(raw(c, r) ?? '') !== v) { pushUndo(); setRaw(c, r, v.trim() === '' ? '' : v); recalc(); changed(); }
      paintSel(); wrap.focus({ preventScroll: true });
    }
    function cancelEdit() { if (editing) { editing.inp.remove(); editing = null; } paintSel(); wrap.focus({ preventScroll: true }); }
    fbar.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (editing) { editing.inp.value = fbar.value; commitEdit(); } else commitEdit(fbar.value); select(A.c, A.r + 1); } });
    fbar.addEventListener('input', () => { if (editing) editing.inp.value = fbar.value; });

    // ---------- pointer / keyboard ----------
    let dragging = false, lastTapCell = null;
    const cellFrom = (el) => { const td = el && el.closest && el.closest('td'); return td && td.dataset.c != null ? { c: +td.dataset.c, r: +td.dataset.r } : null; };
    table.addEventListener('pointerdown', (e) => {
      const rs = e.target.closest('[data-resize]');
      if (rs) { e.preventDefault(); const c = +rs.dataset.resize; const x0 = e.clientX; const w0 = sh.colW[c] || 96; const col = table.querySelectorAll('col')[c + 1];
        const mv = (ev) => { sh.colW[c] = Math.max(30, w0 + ev.clientX - x0); col.style.width = sh.colW[c] + 'px'; };
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); changed(); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); return; }
      const th = e.target.closest('th');
      if (th) {
        if (th.dataset.c != null) { A = { c: +th.dataset.c, r: 0 }; B = { c: +th.dataset.c, r: sh.rows - 1 }; if (e.shiftKey || blockMode) A.c = Math.min(A.c, B.c); paintSel(); }
        else if (th.dataset.r != null) { A = { c: 0, r: +th.dataset.r }; B = { c: sh.cols - 1, r: +th.dataset.r }; paintSel(); }
        return;
      }
      const cell = cellFrom(e.target); if (!cell) return;
      if (editing && editing.inp.value.startsWith('=') && (editing.c !== cell.c || editing.r !== cell.r)) {
        // klik sel saat menulis rumus -> sisipkan alamat
        e.preventDefault(); pickingRef = true; editing.inp.value += F.addr(cell.c, cell.r); fbar.value = editing.inp.value; setTimeout(() => { editing && editing.inp.focus(); pickingRef = false; }, 50); return;
      }
      if (editing) commitEdit();
      if (e.pointerType === 'mouse' || blockMode) {
        if (e.shiftKey || (blockMode && e.pointerType !== 'mouse')) { if (blockMode && !e.shiftKey && lastTapCell === null) select(cell.c, cell.r); else select(cell.c, cell.r, true); }
        else select(cell.c, cell.r);
        dragging = true; lastTapCell = cell;
        if (e.pointerType === 'mouse' || blockMode) table.setPointerCapture(e.pointerId);
      } else {
        // sentuh: ketuk sel yang sama dua kali -> edit
        if (A.c === cell.c && A.r === cell.r && B.c === cell.c && B.r === cell.r) { startEdit(); return; }
        select(cell.c, cell.r);
      }
    });
    table.addEventListener('pointermove', (e) => {
      if (!dragging) return; const el = document.elementFromPoint(e.clientX, e.clientY); const cell = cellFrom(el);
      if (cell && (cell.c !== B.c || cell.r !== B.r)) { B = cell; paintSel(); }
    });
    table.addEventListener('pointerup', () => { dragging = false; });
    table.addEventListener('dblclick', (e) => { const cell = cellFrom(e.target); if (cell) { select(cell.c, cell.r); startEdit(); } });
    wrap.tabIndex = 0;
    wrap.addEventListener('keydown', (e) => {
      if (editing || e.target !== wrap) return;
      const k = e.key, ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && k.toLowerCase() === 'z') { e.preventDefault(); return doUndo(); }
      if (ctrl && k.toLowerCase() === 'y') { e.preventDefault(); return doRedo(); }
      if (ctrl && k.toLowerCase() === 's') { e.preventDefault(); return ctx.save(); }
      if (ctrl && k.toLowerCase() === 'b') { e.preventDefault(); return toggleStyle('b'); }
      const mv = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k];
      if (mv) { e.preventDefault(); const base = e.shiftKey ? B : A; select(base.c + mv[0], base.r + mv[1], e.shiftKey); return; }
      if (k === 'Enter' || k === 'F2') { e.preventDefault(); startEdit(); return; }
      if (k === 'Tab') { e.preventDefault(); select(A.c + (e.shiftKey ? -1 : 1), A.r); return; }
      if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); clearSel(); return; }
      if (k.length === 1 && !ctrl && !e.altKey) { e.preventDefault(); startEdit(k); }
    });
    // salin & tempel (tab-separated, kompatibel Excel)
    wrap.addEventListener('copy', (e) => { if (editing) return; e.preventDefault(); e.clipboardData.setData('text/plain', selText()); EZ.toast('Disalin'); });
    wrap.addEventListener('cut', (e) => { if (editing) return; e.preventDefault(); e.clipboardData.setData('text/plain', selText()); clearSel(); });
    wrap.addEventListener('paste', (e) => { if (editing) return; e.preventDefault(); pasteText(e.clipboardData.getData('text/plain')); });
    function selText() { const { c1, c2, r1, r2 } = norm(); const out = []; for (let r = r1; r <= r2; r++) { const row = []; for (let c = c1; c <= c2; c++) row.push(fmtVal(vals[F.addr(c, r)] ?? '', 'general')); out.push(row.join('\t')); } return out.join('\n'); }
    function pasteText(t) {
      if (!t) return; pushUndo();
      const rows = t.replace(/\r/g, '').replace(/\n$/, '').split('\n').map((l) => l.split('\t'));
      rows.forEach((row, i) => row.forEach((v, j) => setRaw(A.c + j, A.r + i, v)));
      B = { c: A.c + Math.max(...rows.map((r) => r.length)) - 1, r: A.r + rows.length - 1 };
      recalc(); paintSel(); changed(); EZ.toast('Ditempel ' + rows.length + ' baris');
    }
    function clearSel() { pushUndo(); const { c1, c2, r1, r2 } = norm(); for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) setRaw(c, r, ''); recalc(); paintSel(); changed(); }

    // ---------- gaya ----------
    function forSel(fn) { const { c1, c2, r1, r2 } = norm(); for (let r = r1; r <= Math.min(r2, sh.rows - 1); r++) for (let c = c1; c <= Math.min(c2, sh.cols - 1); c++) fn(c, r); }
    function toggleStyle(k) { pushUndo(); const on = !style(A.c, A.r)[k]; forSel((c, r) => setStyle(c, r, k, on)); recalc(); paintSel(); changed(); }
    function setSelStyle(k, v) { pushUndo(); forSel((c, r) => setStyle(c, r, k, v)); recalc(); paintSel(); changed(); }
    const fmtSel = h('select', { class: 'rsel', onchange: (e) => setSelStyle('fmt', e.target.value === 'general' ? null : e.target.value) }, FMTS.map(([v, l]) => h('option', { value: v }, l)));

    // ---------- RUMUS 1-KLIK ----------
    const OPS = {
      sum: { ic: 'plus', label: 'Jumlahkan', sym: '+', desc: 'menjumlahkan', fn: (rg) => `=SUM(${rg})` },
      mul: { ic: 'times', label: 'Kalikan', sym: '×', desc: 'mengalikan', fn: (rg) => `=PRODUCT(${rg})` },
      sub: { ic: 'minus', label: 'Kurangi', sym: '−', desc: 'mengurangi', fn: (rg, list) => '=' + list.join('-') },
      div: { ic: 'divide', label: 'Bagi', sym: '÷', desc: 'membagi', fn: (rg, list) => '=' + list.join('/') },
      avg: { ic: 'avg', label: 'Rata-rata', sym: 'x̄', desc: 'rata-rata', fn: (rg) => `=AVERAGE(${rg})` },
      max: { ic: 'max', label: 'Terbesar', sym: '▲', desc: 'nilai terbesar', fn: (rg) => `=MAX(${rg})` },
      min: { ic: 'min', label: 'Terkecil', sym: '▼', desc: 'nilai terkecil', fn: (rg) => `=MIN(${rg})` },
      cnt: { ic: 'hash', label: 'Hitung Data', sym: '#', desc: 'banyak data', fn: (rg) => `=COUNTA(${rg})` },
      pct: { ic: 'percent', label: 'Persen', sym: '%', desc: 'A × B%', fn: (rg, list) => (list.length >= 2 ? `=${list[0]}*${list[1]}/100` : `=${list[0]}/100`) },
    };
    async function quick(op) {
      if (editing) commitEdit();
      const { c1, c2, r1, r2 } = norm(); const O = OPS[op];
      if (c1 === c2 && r1 === r2) {
        EZ.alert('Blok dulu angkanya 👆', h('div', null, h('p', null, 'Cara pakai tombol ', h('b', null, O.label), ':'), h('ol', null, h('li', null, isTouch ? 'Tekan tombol "Mode Blok", lalu ketuk sel pertama & sel terakhir.' : 'Tahan klik & geser di atas sel-sel angka (blok).'), h('li', null, 'Tekan tombol ', h('b', null, O.label), '.'), h('li', null, 'Hasil otomatis muncul di kotak sebelahnya (kanan / bawah).'))));
        return;
      }
      const targets = [];
      if (r1 === r2) { const list = []; for (let c = c1; c <= c2; c++) list.push(F.addr(c, r1)); targets.push({ c: c2 + 1, r: r1, f: O.fn(F.addr(c1, r1) + ':' + F.addr(c2, r1), list) }); }
      else if (c1 === c2) { const list = []; for (let r = r1; r <= r2; r++) list.push(F.addr(c1, r)); targets.push({ c: c1, r: r2 + 1, f: O.fn(F.addr(c1, r1) + ':' + F.addr(c1, r2), list) }); }
      else {
        // banyak baris & kolom: hitung per baris, hasil di kolom kanan
        for (let r = r1; r <= r2; r++) { const list = []; for (let c = c1; c <= c2; c++) list.push(F.addr(c, r)); targets.push({ c: c2 + 1, r, f: O.fn(F.addr(c1, r) + ':' + F.addr(c2, r), list) }); }
      }
      const busy = targets.filter((t) => { const v = raw(t.c, t.r); return v !== '' && v != null; });
      if (busy.length && !(await EZ.confirm(`Kotak hasil (${busy.map((t) => F.addr(t.c, t.r)).slice(0, 4).join(', ')}) sudah berisi. Timpa dengan hasil ${O.label}?`, 'Timpa'))) return;
      pushUndo();
      for (const t of targets) setRaw(t.c, t.r, t.f);
      if (needRebuild) build(); else recalc();
      for (const t of targets) { const td = tds[t.r][t.c]; td.classList.remove('flash'); void td.offsetWidth; td.classList.add('flash'); }
      const t0 = targets[0], tl = targets[targets.length - 1];
      A = { c: t0.c, r: t0.r }; B = { c: tl.c, r: tl.r }; paintSel(); scrollIntoCell(t0.c, t0.r); changed();
      const v = vals[F.addr(t0.c, t0.r)];
      EZ.toast(targets.length === 1 ? `✅ ${O.label}: ${fmtVal(v)}  (di ${F.addr(t0.c, t0.r)}, rumus ${t0.f})` : `✅ ${O.label} per baris → kolom ${F.colName(t0.c)} (${targets.length} hasil)`, 'ok', 4000);
    }
    function autoTotal() {
      const { c1, c2, r1, r2 } = norm(); if (r1 === r2) return EZ.toast('Blok kolom-kolom angka dulu (lebih dari 1 baris)');
      pushUndo();
      for (let c = c1; c <= c2; c++) { const has = Array.from({ length: r2 - r1 + 1 }, (_, i) => vals[F.addr(c, r1 + i)]).some((v) => typeof v === 'number'); if (has) { setRaw(c, r2 + 1, `=SUM(${F.addr(c, r1)}:${F.addr(c, r2)})`); setStyle(c, r2 + 1, 'b', true); } }
      if (c1 > 0 && !raw(c1 - 1, r2 + 1)) { setRaw(c1 - 1, r2 + 1, 'TOTAL'); setStyle(c1 - 1, r2 + 1, 'b', true); }
      if (needRebuild) build(); else recalc(); select(c1, r2 + 1); B = { c: c2, r: r2 + 1 }; paintSel(); changed(); EZ.toast('✅ Total tiap kolom dibuat di baris ' + (r2 + 2), 'ok');
    }
    function fillDown() {
      const { c1, c2, r1, r2 } = norm(); if (r1 === r2) return EZ.toast('Blok dari sel berisi rumus ke bawah sampai baris tujuan');
      pushUndo();
      for (let c = c1; c <= c2; c++) { const src = raw(c, r1); const sty = style(c, r1); for (let r = r1 + 1; r <= r2; r++) { setRaw(c, r, typeof src === 'string' && src.startsWith('=') ? shiftFormula(src, 0, r - r1) : src); if (Object.keys(sty).length) for (const [k, v] of Object.entries(sty)) setStyle(c, r, k, v); } }
      recalc(); paintSel(); changed(); EZ.toast('✅ Diisi ke bawah', 'ok');
    }
    function fillRight() {
      const { c1, c2, r1, r2 } = norm(); if (c1 === c2) return EZ.toast('Blok dari sel berisi rumus ke kanan');
      pushUndo(); for (let r = r1; r <= r2; r++) { const src = raw(c1, r); for (let c = c1 + 1; c <= c2; c++) setRaw(c, r, typeof src === 'string' && src.startsWith('=') ? shiftFormula(src, c - c1, 0) : src); }
      recalc(); paintSel(); changed();
    }
    function autoNumber() {
      const { c1, r1, r2 } = norm(); const n = r2 > r1 ? r2 - r1 + 1 : 10; pushUndo();
      for (let i = 0; i < n; i++) setRaw(c1, r1 + i, String(i + 1));
      if (needRebuild) build(); else recalc(); B = { c: c1, r: r1 + n - 1 }; paintSel(); changed(); EZ.toast('✅ Nomor urut 1 sampai ' + n, 'ok');
    }
    const FN_HELP = [
      ['SUM', 'Jumlahkan', '=SUM(A1:A10)'], ['AVERAGE', 'Rata-rata', '=AVERAGE(A1:A10)'], ['PRODUCT', 'Kalikan semua', '=PRODUCT(A1:C1)'], ['MAX', 'Nilai terbesar', '=MAX(A1:A10)'], ['MIN', 'Nilai terkecil', '=MIN(A1:A10)'],
      ['COUNT', 'Banyak angka', '=COUNT(A1:A10)'], ['COUNTA', 'Banyak data terisi', '=COUNTA(A1:A10)'], ['IF', 'Jika (kondisi)', '=IF(A1>=75,"LULUS","REMEDIAL")'], ['ROUND', 'Bulatkan', '=ROUND(A1,0)'],
      ['SUMIF', 'Jumlah bersyarat', '=SUMIF(A1:A10,">100")'], ['COUNTIF', 'Hitung bersyarat', '=COUNTIF(A1:A10,"LULUS")'], ['AVERAGEIF', 'Rata-rata bersyarat', '=AVERAGEIF(A1:A10,">0")'], ['VLOOKUP', 'Cari data di tabel', '=VLOOKUP(A1,D1:F20,2,FALSE)'],
      ['RANK', 'Peringkat', '=RANK(B2,B2:B30)'], ['MEDIAN', 'Nilai tengah', '=MEDIAN(A1:A10)'], ['CONCAT', 'Gabung teks', '=CONCAT(A1," ",B1)'], ['UPPER', 'Huruf besar', '=UPPER(A1)'], ['TERBILANG', 'Angka → kata', '=TERBILANG(A1)'],
      ['TODAY', 'Tanggal hari ini', '=TODAY()'], ['IFERROR', 'Jika error', '=IFERROR(A1/B1,0)'], ['SQRT', 'Akar', '=SQRT(A1)'], ['POWER', 'Pangkat', '=POWER(A1,2)'], ['MOD', 'Sisa bagi', '=MOD(A1,2)'],
    ];
    function moreFormulas() {
      const box = h('div', { class: 'plist' });
      for (const [n, d, ex] of FN_HELP) box.appendChild(h('button', { class: 'pitem', style: { cursor: 'pointer', textAlign: 'left' }, onclick: () => { m.close(); const { c1, c2, r1, r2 } = norm(); const rg = F.addr(c1, r1) + (c1 !== c2 || r1 !== r2 ? ':' + F.addr(c2, r2) : ''); const tgt = r1 === r2 ? { c: c2 + 1, r: r1 } : { c: c1, r: r2 + 1 }; const f = /\(\)$/.test(ex) ? ex : `=${n}(${rg})`; if (c1 === c2 && r1 === r2) { select(A.c, A.r); startEdit(ex); } else { pushUndo(); setRaw(tgt.c, tgt.r, f); if (needRebuild) build(); else recalc(); select(tgt.c, tgt.r); changed(); EZ.toast('Rumus ' + f + ' di ' + F.addr(tgt.c, tgt.r), 'ok'); } } },
        h('b', { style: { width: '96px', flex: 'none', color: 'var(--green)' } }, n), h('div', { class: 'grow' }, h('div', null, d), h('div', { class: 'small mut', style: { fontFamily: 'Cousine,monospace' } }, ex))));
      const m = EZ.modal({ title: 'Semua Rumus (pilih → langsung jadi)', body: h('div', null, h('p', { class: 'small mut' }, 'Blok datanya dulu, lalu pilih rumus. Hasil muncul di kotak sebelahnya.'), box) });
    }
    function sortSel(asc) {
      const { c1, c2, r1, r2 } = norm(); const R1 = r1 === r2 ? 0 : r1; const lastRow = r1 === r2 ? usedRange().r2 : r2; const keyC = A.c;
      const cs = c1 === c2 ? { a: 0, b: usedRange().c2 } : { a: c1, b: c2 };
      pushUndo();
      const rows = []; for (let r = R1; r <= lastRow; r++) { const row = []; for (let c = cs.a; c <= cs.b; c++) row.push(sh.cells[F.addr(c, r)] ? EZ.clone(sh.cells[F.addr(c, r)]) : null); rows.push({ row, key: vals[F.addr(keyC, r)] }); }
      let head = null; if (rows.length > 1 && typeof rows[0].key === 'string' && rows.slice(1).some((x) => typeof x.key === 'number')) head = rows.shift();
      rows.sort((x, y) => { const a = x.key, b = y.key; if (a === '' || a == null) return 1; if (b === '' || b == null) return -1; const r = typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'id'); return asc ? r : -r; });
      if (head) rows.unshift(head);
      rows.forEach((x, i) => x.row.forEach((cell, j) => { const a = F.addr(cs.a + j, R1 + i); if (cell) sh.cells[a] = cell; else delete sh.cells[a]; }));
      recalc(); paintSel(); changed(); EZ.toast('Diurutkan ' + (asc ? 'A→Z / kecil→besar' : 'Z→A / besar→kecil'));
    }
    function usedRange() { let c2 = 0, r2 = 0; for (const a of Object.keys(sh.cells)) { if (sh.cells[a].v === undefined || sh.cells[a].v === '') continue; const p = F.parseAddr(a); if (p) { c2 = Math.max(c2, p.c); r2 = Math.max(r2, p.r); } } return { c2, r2 }; }
    E.usedRange = usedRange;
    function insertRow(below) { pushUndo(); const at = below ? norm().r2 + 1 : norm().r1; moveCells((p) => (p.r >= at ? { c: p.c, r: p.r + 1 } : p), 0, 1, at); sh.rows++; build(); changed(); }
    function insertCol(right) { pushUndo(); const at = right ? norm().c2 + 1 : norm().c1; moveCells((p) => (p.c >= at ? { c: p.c + 1, r: p.r } : p), 1, 0, at); sh.cols++; build(); changed(); }
    function delRow() { const { r1, r2 } = norm(); const n = r2 - r1 + 1; pushUndo(); for (const a of Object.keys(sh.cells)) { const p = F.parseAddr(a); if (p.r >= r1 && p.r <= r2) delete sh.cells[a]; } moveCells((p) => (p.r > r2 ? { c: p.c, r: p.r - n } : p), 0, -n, r2 + 1); build(); changed(); }
    function delCol() { const { c1, c2 } = norm(); const n = c2 - c1 + 1; pushUndo(); for (const a of Object.keys(sh.cells)) { const p = F.parseAddr(a); if (p.c >= c1 && p.c <= c2) delete sh.cells[a]; } moveCells((p) => (p.c > c2 ? { c: p.c - n, r: p.r } : p), -n, 0, c2 + 1); build(); changed(); }
    function moveCells(map, dc, dr, at) {
      const nc = {};
      for (const [a, cell] of Object.entries(sh.cells)) {
        const p = F.parseAddr(a); const q = map(p);
        if (typeof cell.v === 'string' && cell.v.startsWith('=')) cell.v = cell.v.replace(/("[^"]*")|(\$?)([A-Z]{1,3})(\$?)(\d+)(?![A-Z0-9(])/gi, (m, s, d1, col, d2, row) => { if (s) return s; let c = F.colIndex(col), r = +row - 1; if (dc && c >= at) c += dc; if (dr && r >= at) r += dr; return d1 + F.colName(Math.max(0, c)) + d2 + (Math.max(0, r) + 1); });
        nc[F.addr(q.c, q.r)] = cell;
      }
      sh.cells = nc;
    }

    // ---------- grafik ----------
    function chart() {
      const { c1, c2, r1, r2 } = norm(); if (c1 === c2 && r1 === r2) return EZ.toast('Blok data dulu (kolom label + kolom angka)');
      const labels = [], series = [];
      const firstColText = Array.from({ length: r2 - r1 + 1 }, (_, i) => vals[F.addr(c1, r1 + i)]).some((v) => typeof v === 'string' && v);
      const headRow = Array.from({ length: c2 - c1 + 1 }, (_, i) => vals[F.addr(c1 + i, r1)]).every((v) => typeof v !== 'number');
      const rs = headRow ? r1 + 1 : r1;
      const vc0 = firstColText ? c1 + 1 : c1;
      for (let r = rs; r <= r2; r++) labels.push(firstColText ? String(vals[F.addr(c1, r)] ?? '') : String(r + 1));
      for (let c = vc0; c <= c2; c++) series.push({ name: headRow ? String(vals[F.addr(c, r1)] ?? F.colName(c)) : F.colName(c), data: labels.map((_, i) => { const v = vals[F.addr(c, rs + i)]; return typeof v === 'number' ? v : 0; }) });
      if (!series.length) return EZ.toast('Tidak ada angka di data yang diblok');
      const cv = h('canvas', { width: 900, height: 520, style: { width: '100%', border: '1px solid var(--line)', borderRadius: '12px' } });
      let type = 'bar';
      const seg = h('div', { class: 'seg' }); [['bar', 'Batang'], ['line', 'Garis'], ['pie', 'Lingkaran']].forEach(([k, l]) => seg.appendChild(h('button', { class: k === type ? 'on' : '', onclick: (e) => { type = k; seg.querySelectorAll('button').forEach((b) => b.classList.remove('on')); e.target.classList.add('on'); draw(); } }, l)));
      const titleIn = h('input', { value: ctx.getTitle(), placeholder: 'Judul grafik', oninput: () => draw() });
      const COLORS = ['#2563eb', '#16a34a', '#ea580c', '#dc2626', '#7c3aed', '#0891b2', '#ca8a04', '#db2777'];
      function draw() {
        const g = cv.getContext('2d'); const W = cv.width, H = cv.height; g.clearRect(0, 0, W, H); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
        g.fillStyle = '#0f172a'; g.font = 'bold 24px Poppins, sans-serif'; g.textAlign = 'center'; g.fillText(titleIn.value, W / 2, 36);
        if (type === 'pie') {
          const d = series[0].data; const tot = d.reduce((a, b) => a + Math.max(0, b), 0) || 1; let a0 = -Math.PI / 2; const cx = 330, cy = 290, R = 190;
          d.forEach((v, i) => { const a1 = a0 + (Math.max(0, v) / tot) * Math.PI * 2; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a0, a1); g.closePath(); g.fillStyle = COLORS[i % COLORS.length]; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); a0 = a1; });
          g.textAlign = 'left'; g.font = '16px Poppins, sans-serif';
          labels.forEach((l, i) => { const y = 110 + i * 28; if (y > H - 20) return; g.fillStyle = COLORS[i % COLORS.length]; g.fillRect(580, y - 13, 18, 18); g.fillStyle = '#0f172a'; g.fillText(`${l} — ${fmtVal(d[i])} (${((Math.max(0, d[i]) / tot) * 100).toFixed(1)}%)`, 606, y + 2); });
          return;
        }
        const L = 90, T = 70, R = W - 30, Bm = H - 80; const all = series.flatMap((s) => s.data); const mx = Math.max(0, ...all), mn = Math.min(0, ...all); const span = mx - mn || 1;
        const y = (v) => Bm - ((v - mn) / span) * (Bm - T);
        g.strokeStyle = '#e2e8f0'; g.fillStyle = '#64748b'; g.font = '13px Poppins, sans-serif'; g.textAlign = 'right';
        for (let i = 0; i <= 5; i++) { const v = mn + (span * i) / 5; g.beginPath(); g.moveTo(L, y(v)); g.lineTo(R, y(v)); g.stroke(); g.fillText(fmtVal(Math.round(v * 100) / 100), L - 8, y(v) + 4); }
        const n = labels.length; const bw = (R - L) / n;
        g.textAlign = 'center'; labels.forEach((l, i) => g.fillText(l.length > 14 ? l.slice(0, 13) + '…' : l, L + bw * (i + 0.5), Bm + 22));
        series.forEach((s, si) => {
          g.fillStyle = g.strokeStyle = COLORS[si % COLORS.length];
          if (type === 'bar') { const w = (bw * 0.75) / series.length; s.data.forEach((v, i) => { const x = L + bw * i + bw * 0.125 + w * si; g.fillRect(x, Math.min(y(v), y(0)), w - 2, Math.abs(y(v) - y(0))); }); }
          else { g.lineWidth = 3; g.beginPath(); s.data.forEach((v, i) => { const x = L + bw * (i + 0.5); i ? g.lineTo(x, y(v)) : g.moveTo(x, y(v)); }); g.stroke(); s.data.forEach((v, i) => { g.beginPath(); g.arc(L + bw * (i + 0.5), y(v), 5, 0, 7); g.fill(); }); }
          g.fillRect(L + si * 160, H - 34, 16, 16); g.fillStyle = '#0f172a'; g.textAlign = 'left'; g.fillText(s.name, L + si * 160 + 22, H - 21); g.textAlign = 'center';
        });
      }
      EZ.modal({ title: 'Grafik Otomatis', wide: true, body: h('div', null, h('div', { class: 'row', style: { marginBottom: '10px', flexWrap: 'wrap' } }, seg, titleIn), cv),
        buttons: [{ text: 'Tutup' }, { text: 'Simpan Gambar (PNG)', cls: 'pri', icon: 'download', onClick: async () => { const b = await new Promise((r) => cv.toBlob(r)); EZ.saveFile(EZ.safeName(titleIn.value || 'grafik') + '.png', b, 'image/png'); return false; } }] });
      draw();
    }

    // ---------- lembar (sheet tabs) ----------
    function renderTabs() {
      tabsBar.innerHTML = '';
      data.sheets.forEach((s, i) => tabsBar.appendChild(h('button', { class: 'stab' + (s === sh ? ' on' : ''), onclick: () => { if (s === sh) return renameSheet(i); data.active = i; sh = s; A = B = { c: 0, r: 0 }; build(); renderTabs(); }, title: 'Ketuk lagi untuk ganti nama' }, s.name)));
      tabsBar.appendChild(h('button', { class: 'stab', onclick: () => { pushUndo(); data.sheets.push(EZ.Sheet.newSheet('Lembar' + (data.sheets.length + 1))); data.active = data.sheets.length - 1; sh = data.sheets[data.active]; build(); renderTabs(); changed(); } }, '+ Lembar'));
      if (data.sheets.length > 1) tabsBar.appendChild(h('button', { class: 'stab', style: { color: 'var(--danger)' }, onclick: async () => { if (!(await EZ.confirm('Hapus lembar "' + sh.name + '"?', 'Hapus', true))) return; pushUndo(); data.sheets.splice(data.sheets.indexOf(sh), 1); data.active = 0; sh = data.sheets[0]; build(); renderTabs(); changed(); } }, 'Hapus Lembar'));
    }
    async function renameSheet(i) { const v = await EZ.form('Ganti nama lembar', [{ key: 'n', label: 'Nama', value: data.sheets[i].name }]); if (v && v.n) { data.sheets[i].name = v.n.slice(0, 30); renderTabs(); changed(); } }

    // ---------- ribbon ----------
    const blockBtn = rb('Mode Blok', 'block', () => { blockMode = !blockMode; lastTapCell = null; blockBtn.classList.toggle('on', blockMode); wrap.style.touchAction = blockMode ? 'none' : ''; EZ.toast(blockMode ? 'Mode Blok AKTIF: ketuk/geser sel untuk memblok' : 'Mode Blok mati'); }, { title: 'Untuk HP: aktifkan lalu ketuk/geser untuk memblok sel' });
    const q = (op) => rb(OPS[op].label, OPS[op].ic, () => quick(op), { cls: 'q', title: 'Blok angka → tekan → hasil muncul di kotak sebelahnya' });
    const fcIn = h('input', { type: 'color', value: '#000000', title: 'Warna huruf', onchange: (e) => setSelStyle('fc', e.target.value) });
    const bgIn = h('input', { type: 'color', value: '#fef08a', title: 'Warna isi sel', onchange: (e) => setSelStyle('bg', e.target.value) });
    const fmtTile = EZ.selTile(fmtSel, 'hash');
    const R = EZ.ribbon([
      { name: 'Hitung', icon: 'fx', build: () => [
        rgroup('Blok', blockBtn),
        rgroup('Blok angka → tekan → hasil langsung muncul', q('sum'), q('mul'), q('sub'), q('div'), q('avg'), q('max'), q('min'), q('cnt'), q('pct')),
        rgroup('Otomatis', rb('Total Kolom', 'sparkle', autoTotal, { title: 'Jumlah setiap kolom di baris bawahnya' }), rb('Isi ke Bawah', 'down', fillDown, { title: 'Salin rumus/isi sel paling atas ke bawah' }), rb('Isi ke Kanan', 'next', fillRight), rb('No. Urut', 'ol', autoNumber), rb('Rumus Lain', 'fx', moreFormulas)),
      ] },
      { name: 'Tabel', icon: 'table', build: () => [
        rgroup('Urungkan', rb('Batal', 'undo', doUndo), rb('Ulangi', 'redo', doRedo)),
        rgroup('Huruf', rb('Tebal', 'bold', () => toggleStyle('b')), rb('Miring', 'italic', () => toggleStyle('i')), rb('Garis Bawah', 'underline', () => toggleStyle('u')), EZ.colorTile(fcIn, 'Warna Huruf', 'color'), EZ.colorTile(bgIn, 'Warna Sel', 'palette')),
        rgroup('Rata', rb('Kiri', 'alL', () => setSelStyle('al', 'left')), rb('Tengah', 'alC', () => setSelStyle('al', 'center')), rb('Kanan', 'alR', () => setSelStyle('al', 'right'))),
        rgroup('Bingkai', rb('Garis Tepi', 'table', () => toggleStyle('bd'), { title: 'Garis tepi sel' }), rb('Judul Tabel', 'star', () => { pushUndo(); const { c1, c2, r1 } = norm(); for (let c = c1; c <= c2; c++) { setStyle(c, r1, 'b', true); setStyle(c, r1, 'bg', '#166534'); setStyle(c, r1, 'fc', '#ffffff'); setStyle(c, r1, 'al', 'center'); } forSel((c, r) => setStyle(c, r, 'bd', true)); recalc(); paintSel(); changed(); }, { title: 'Baris pertama yang diblok jadi judul tabel berwarna + garis' }), rb('Hapus Format', 'erase', () => { pushUndo(); forSel((c, r) => { const x = sh.cells[F.addr(c, r)]; if (x) delete x.s; }); recalc(); paintSel(); changed(); })),
        rgroup('Angka', fmtTile, rb('Rupiah', 'tag', () => setSelStyle('fmt', 'rp')), rb('Ribuan', 'hash', () => setSelStyle('fmt', 'num')), rb('Persen', 'percent', () => setSelStyle('fmt', 'pct'))),
        rgroup('Baris & Kolom', rb('+ Baris', 'rowAdd', () => insertRow(true)), rb('+ Kolom', 'colAdd', () => insertCol(true)), rb('− Baris', 'minus', delRow), rb('− Kolom', 'minus', delCol), rb('Kosongkan', 'trash', clearSel)),
      ] },
      { name: 'Data', icon: 'chart', build: () => [
        rgroup('Data', rb('Grafik', 'chart', chart), rb('Urut A→Z', 'sort', () => sortSel(true)), rb('Urut Z→A', 'sort', () => sortSel(false))),
      ] },
      { name: 'Simpan', icon: 'save', build: () => [
        rgroup('Simpan', rb('Simpan', 'save', () => ctx.save()), rb('Excel', 'sheet', exportXlsx, { title: 'Simpan sebagai Excel (.xlsx)' }), rb('CSV', 'file', exportCsv), rb('PDF', 'pdf', exportPdf)),
        rgroup('Buka', rb('Buka Excel/CSV', 'upload', () => importFile())),
      ] },
    ], 'Hitung', () => blockBtn.classList.toggle('on', blockMode));
    const refreshRibbon = R.refresh;

    // ---------- impor / ekspor ----------
    function toWorkbook() {
      const X = window.XLSX; const wb = X.utils.book_new();
      for (const s of data.sheets) {
        const v = F.computeAll(s.cells); const ws = {}; let mc = 0, mr = 0;
        for (const [a, cell] of Object.entries(s.cells)) {
          if (cell.v === undefined || cell.v === '') continue; const p = F.parseAddr(a); mc = Math.max(mc, p.c); mr = Math.max(mr, p.r);
          const val = v[a]; const o = {};
          if (typeof cell.v === 'string' && cell.v.startsWith('=')) o.f = cell.v.slice(1);
          if (typeof val === 'number') { o.t = 'n'; o.v = val; } else if (typeof val === 'boolean') { o.t = 'b'; o.v = val; } else if (F.isErr(val)) { o.t = 'e'; o.v = 0x0f; } else { o.t = 's'; o.v = String(val ?? ''); }
          const f = cell.s && cell.s.fmt; if (f) o.z = { num: '#,##0', num2: '#,##0.00', rp: '"Rp"#,##0', pct: '0.00%', text: '@' }[f];
          ws[a] = o;
        }
        ws['!ref'] = 'A1:' + F.addr(Math.max(mc, 0), Math.max(mr, 0));
        ws['!cols'] = Array.from({ length: mc + 1 }, (_, i) => ({ wpx: s.colW[i] || 96 }));
        X.utils.book_append_sheet(wb, ws, s.name.slice(0, 31) || 'Lembar');
      }
      return wb;
    }
    function exportXlsx() { if (!EZ.License.canSave()) return EZ.License.needPro('menyimpan ke Excel'); const out = window.XLSX.write(toWorkbook(), { type: 'array', bookType: 'xlsx' }); EZ.saveFile(EZ.safeName(ctx.getTitle()) + '.xlsx', new Uint8Array(out), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); }
    function exportCsv() { if (!EZ.License.canSave()) return EZ.License.needPro('menyimpan CSV'); const { c2, r2 } = usedRange(); const lines = []; for (let r = 0; r <= r2; r++) { const row = []; for (let c = 0; c <= c2; c++) { let v = vals[F.addr(c, r)]; v = F.isErr(v) ? v.err : v ?? ''; v = String(v); row.push(/[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v); } lines.push(row.join(',')); } EZ.saveFile(EZ.safeName(ctx.getTitle()) + '.csv', '﻿' + lines.join('\r\n'), 'text/csv'); }
    async function exportPdf() {
      if (!EZ.License.canSave()) return EZ.License.needPro('menyimpan ke PDF');
      const { c2, r2 } = usedRange(); const body = [];
      for (let r = 0; r <= r2; r++) { const row = []; for (let c = 0; c <= c2; c++) { const s = style(c, r); const v = vals[F.addr(c, r)]; row.push({ text: fmtVal(v ?? '', s.fmt), bold: !!s.b, italics: !!s.i, fillColor: s.bg, color: s.fc, alignment: s.al || (typeof v === 'number' ? 'right' : 'left') }); } body.push(row); }
      const wide = c2 > 5;
      const dd = { pageSize: 'A4', pageOrientation: wide ? 'landscape' : 'portrait', pageMargins: [28, 40, 28, 40], defaultStyle: { font: 'Carlito', fontSize: c2 > 10 ? 8 : 10 },
        content: [{ text: ctx.getTitle(), fontSize: 14, bold: true, margin: [0, 0, 0, 10] }, { table: { headerRows: 0, widths: Array.from({ length: c2 + 1 }, (_, i) => (sh.colW[i] || 96) * 0.75 > 0 ? '*' : 'auto'), body }, layout: { hLineWidth: () => 0.5, vLineWidth: () => 0.5, hLineColor: () => '#94a3b8', vLineColor: () => '#94a3b8' } }],
        footer: (c, t) => ({ text: c + ' / ' + t, alignment: 'center', fontSize: 8, margin: [0, 10, 0, 0] }) };
      const done = EZ.loading('Membuat PDF...');
      try { const b = await EZ.makePdf(dd, ['Carlito']); done(); EZ.saveFile(EZ.safeName(ctx.getTitle()) + '.pdf', b, 'application/pdf'); } catch (e) { done(); EZ.toast('Gagal: ' + e.message, 'err'); }
    }
    async function importFile(file) {
      if (!file) file = await EZ.pickFile('.xlsx,.xls,.csv,.ods'); if (!file) return;
      try {
        const X = window.XLSX; const wb = X.read(await EZ.readFile(file), { type: 'array', cellFormula: true });
        const sheets = wb.SheetNames.map((n) => {
          const ws = wb.Sheets[n]; const s = EZ.Sheet.newSheet(n); const rg = ws['!ref'] ? X.utils.decode_range(ws['!ref']) : { e: { c: 0, r: 0 } };
          for (const [a, c] of Object.entries(ws)) { if (a[0] === '!') continue; const v = c.f ? '=' + c.f : c.t === 'd' ? c.w : c.t === 'n' ? c.v : c.w ?? String(c.v ?? ''); if (v !== '' && v != null) s.cells[a] = { v: typeof v === 'number' ? String(v) : v }; }
          s.rows = Math.max(100, rg.e.r + 20); s.cols = Math.max(26, rg.e.c + 5);
          (ws['!cols'] || []).forEach((col, i) => { if (col && col.wpx) s.colW[i] = col.wpx; else if (col && col.wch) s.colW[i] = col.wch * 7 + 10; });
          return s;
        });
        pushUndo(); data.sheets = sheets; data.active = 0; sh = sheets[0]; build(); renderTabs(); ctx.setTitle(file.name.replace(/\.[^.]+$/, '')); changed(); EZ.toast('File dibuka ✅', 'ok');
      } catch (e) { EZ.toast('Gagal membuka: ' + e.message, 'err'); }
    }
    E.importFile = importFile;

    E.el = h('div', { class: 'editor' }, R.el, bar, h('div', { class: 'grid-area' }, wrap, zoomBox), tabsBar);
    E.init = () => { build(); renderTabs(); last = snap(); select(0, 0); wrap.focus({ preventScroll: true }); if (isTouch) EZ.toast('Tips: ketuk 2x untuk mengetik. Pakai "Mode Blok" untuk memblok sel.', '', 4500); };
    E.destroy = () => {};
    refreshRibbon();
    return E;
  };
})();
