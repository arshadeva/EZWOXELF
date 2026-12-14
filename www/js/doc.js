/* EZWOXELF — Editor Dokumen (pengganti Word): halaman otomatis, judul bernomor otomatis, daftar isi otomatis, header/footer otomatis */
(function () {
  const { h, icon, rb, rgroup } = EZ;
  const CM = 37.7952755906; // px per cm
  const SIZES = { A4: [21, 29.7], F4: [21.5, 33], Letter: [21.59, 27.94], Legal: [21.59, 35.56], A5: [14.8, 21] };
  const TEXT_BLOCKS = /^(P|H1|H2|H3|DIV|BLOCKQUOTE)$/;

  EZ.Doc = {};
  EZ.Doc.defaults = () => ({
    size: 'A4', orient: 'portrait', margin: { t: 3, b: 3, l: 3, r: 3 }, font: 'Times New Roman', fontSize: 12, lineHeight: 1.5, indent: false, justify: true,
    numbering: 'angka', h1NewPage: false,
    header: { on: false, text: '', align: 'center', line: false },
    footer: { on: true, text: '', align: 'left', line: false, pageNum: true, numAlign: 'center', fmt: 'n', roman: 0, hideFirst: false, start: 1 },
  });
  EZ.Doc.newDoc = (title = 'Dokumen Baru') => ({ id: EZ.uid(), type: 'doc', title, settings: EZ.Doc.defaults(), pages: [{ hard: false, html: '<p><br></p>' }] });
  // "Spasi 1" di Word = tinggi baris alami font (± 1,15 × ukuran huruf)
  EZ.Doc.WL = 1.15;
  EZ.Doc.STANDARD = { font: 'Times New Roman', fontSize: 12, lineHeight: 1.5, margin: { t: 4, b: 3, l: 4, r: 3 }, indent: true, justify: true, size: 'A4' };

  // ---------- sanitasi HTML (tempel / impor) ----------
  const ALLOWED = new Set(['P', 'H1', 'H2', 'H3', 'B', 'STRONG', 'I', 'EM', 'U', 'S', 'SPAN', 'BR', 'UL', 'OL', 'LI', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH', 'IMG', 'SUB', 'SUP', 'HR', 'FONT']);
  EZ.Doc.sanitize = function (html) {
    const src = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html').body;
    const out = document.createElement('div');
    function walk(node, parent) {
      for (const n of Array.from(node.childNodes)) {
        if (n.nodeType === 3) { parent.appendChild(document.createTextNode(n.data.replace(/\s+/g, ' '))); continue; }
        if (n.nodeType !== 1) continue;
        let tag = n.tagName;
        if (/^(SCRIPT|STYLE|META|LINK|TITLE|svg|OBJECT|IFRAME)$/i.test(tag)) continue;
        if (/^H[4-6]$/.test(tag)) tag = 'H3';
        if (tag === 'DIV' || tag === 'ARTICLE' || tag === 'SECTION' || tag === 'BLOCKQUOTE') tag = 'P';
        if (tag === 'A') { walk(n, parent); continue; }
        if (!ALLOWED.has(tag)) { walk(n, parent); continue; }
        if (tag === 'FONT') tag = 'SPAN';
        const el = document.createElement(tag);
        if (tag === 'IMG') { const s = n.getAttribute('src') || ''; if (!/^data:image\//.test(s)) continue; el.src = s; if (n.style.width) el.style.width = n.style.width; }
        if (tag === 'TD' || tag === 'TH') { for (const a of ['colspan', 'rowspan']) if (n.getAttribute(a)) el.setAttribute(a, n.getAttribute(a)); }
        if (tag === 'TABLE') el.className = 'ez-table';
        const st = n.style;
        if (st) {
          if (st.fontWeight && (st.fontWeight === 'bold' || +st.fontWeight >= 600)) el.style.fontWeight = 'bold';
          if (st.fontStyle === 'italic') el.style.fontStyle = 'italic';
          if (/underline/.test(st.textDecoration)) el.style.textDecoration = 'underline';
          if (st.color) el.style.color = st.color;
          if (st.textAlign && /^(P|H1|H2|H3|TD|TH)$/.test(tag)) el.style.textAlign = st.textAlign;
        }
        walk(n, el);
        parent.appendChild(el);
      }
    }
    walk(src, out);
    // bungkus teks/inline di tingkat atas ke dalam <p>
    const res = document.createElement('div'); let cur = null;
    for (const n of Array.from(out.childNodes)) {
      const block = n.nodeType === 1 && /^(P|H1|H2|H3|UL|OL|TABLE|HR)$/.test(n.tagName);
      if (block) { cur = null; res.appendChild(n); }
      else { if (n.nodeType === 3 && !n.data.trim() && !cur) continue; if (!cur) { cur = document.createElement('p'); res.appendChild(cur); } cur.appendChild(n); }
    }
    for (const p of res.querySelectorAll('p')) if (!p.textContent.trim() && !p.querySelector('img,br')) p.appendChild(document.createElement('br'));
    return res.innerHTML;
  };

  // ======================================================================
  EZ.Doc.open = function (data, ctx) {
    data.settings = Object.assign(EZ.Doc.defaults(), data.settings || {});
    data.settings.header = Object.assign(EZ.Doc.defaults().header, data.settings.header || {});
    data.settings.footer = Object.assign(EZ.Doc.defaults().footer, data.settings.footer || {});
    const S = data.settings;
    const E = { data, pages: [], zoom: 1 };
    let savedRange = null, composing = false, dirty = false;
    const undo = [], redo = [];

    // ---------- kerangka ----------
    const pagesBox = h('div', { class: 'doc-pages' });
    const area = h('div', { class: 'doc-area' }, pagesBox);
    const status = h('div', { class: 'doc-status' }, '');
    const zoomLbl = h('span', null, '100%');
    const zoomBox = h('div', { class: 'doc-zoom' },
      h('button', { class: 'iconbtn', title: 'Perkecil', onclick: () => setZoom(E.zoom - 0.1) }, icon('zoomOut')),
      h('button', { class: 'zl', title: 'Pas layar', onclick: () => fitZoom() }, icon('fit'), zoomLbl),
      h('button', { class: 'iconbtn', title: 'Perbesar', onclick: () => setZoom(E.zoom + 0.1) }, icon('zoomIn')));

    function pageDims() { let [w, hh] = SIZES[S.size] || SIZES.A4; if (S.orient === 'landscape') [w, hh] = [hh, w]; return { w, h: hh }; }
    function applyStyles() {
      const d = pageDims(); const f = EZ.fontByName(S.font) || EZ.FONTS[0];
      pagesBox.style.fontFamily = f.css; pagesBox.style.fontSize = S.fontSize + 'pt'; pagesBox.style.lineHeight = S.lineHeight * EZ.Doc.WL;
      pagesBox.classList.toggle('num-bab', S.numbering === 'bab');
      let css = pagesBox.querySelector('style'); if (!css) { css = h('style'); pagesBox.prepend(css); }
      css.textContent = `.doc-pages .page-body p{text-align:${S.justify ? 'justify' : 'left'};text-indent:${S.indent ? '1.25cm' : '0'}}
        .doc-pages .page-body li,.doc-pages .page-body td p,.doc-pages .page-body th p{text-indent:0}`;
      for (const p of E.pages) sizePage(p, d);
    }
    function sizePage(p, d = pageDims()) {
      const m = S.margin;
      Object.assign(p.el.style, { width: d.w + 'cm', height: d.h + 'cm' });
      Object.assign(p.body.style, { top: m.t + 'cm', left: m.l + 'cm', right: m.r + 'cm', height: (d.h - m.t - m.b) + 'cm' });
      Object.assign(p.hdr.style, { top: Math.min(1.25, m.t * 0.45) + 'cm', left: m.l + 'cm', right: m.r + 'cm' });
      Object.assign(p.ftr.style, { bottom: Math.min(1.25, m.b * 0.45) + 'cm', left: m.l + 'cm', right: m.r + 'cm' });
    }

    function makePage(hard, html) {
      const body = h('div', { class: 'page-body', contenteditable: 'true', spellcheck: 'false' });
      body.innerHTML = html || '<p><br></p>';
      const p = { el: null, body, hdr: h('div', { class: 'page-hdr' }), ftr: h('div', { class: 'page-ftr' }), tag: h('div', { class: 'page-tag' }), hard: !!hard, auto: false };
      p.el = h('div', { class: 'page' + (hard ? ' hard' : '') }, p.hdr, body, p.ftr, p.tag);
      if (EZ.License.isDemo()) p.el.appendChild(h('div', { class: 'watermark' }, 'DEMO'));
      sizePage(p);
      bindBody(p);
      return p;
    }
    function insertPage(idx, hard, html) {
      const p = makePage(hard, html);
      const ref = E.pages[idx] ? E.pages[idx].el : null;
      pagesBox.insertBefore(p.el, ref);
      E.pages.splice(idx, 0, p);
      return p;
    }
    function removePage(i) { E.pages[i].el.remove(); E.pages.splice(i, 1); }
    const setHard = (p, v) => { p.hard = v; p.el.classList.toggle('hard', v); if (!v) p.auto = false; };

    // ---------- seleksi ----------
    const sel = () => window.getSelection();
    const pageOf = (node) => E.pages.findIndex((p) => p.body.contains(node));
    function curRange() {
      const s = sel(); if (s.rangeCount) { const r = s.getRangeAt(0); if (pageOf(r.startContainer) >= 0) return r; }
      return savedRange;
    }
    function restoreSel() {
      const r = savedRange; if (!r || pageOf(r.startContainer) < 0) return false;
      const b = E.pages[pageOf(r.startContainer)].body; b.focus({ preventScroll: true });
      const s = sel(); s.removeAllRanges(); s.addRange(r); return true;
    }
    document.addEventListener('selectionchange', onSelChange);
    function onSelChange() {
      const s = sel(); if (!s.rangeCount) return;
      const r = s.getRangeAt(0); if (pageOf(r.startContainer) < 0) return;
      savedRange = r.cloneRange();
      updateToolbarState();
    }
    function blockOf(node) {
      const i = pageOf(node); if (i < 0) return null; const body = E.pages[i].body;
      while (node && node.parentNode !== body) node = node.parentNode;
      return node && node.nodeType === 1 ? node : null;
    }
    function selectedBlocks() {
      const r = curRange(); if (!r) return [];
      const a = blockOf(r.startContainer), b = blockOf(r.endContainer); if (!a) return [];
      const out = [a]; let n = a; while (n !== b && n.nextElementSibling) { n = n.nextElementSibling; out.push(n); }
      return out;
    }
    function placeCaret(node, atEnd) {
      const r = document.createRange(); r.selectNodeContents(node); r.collapse(!atEnd);
      const i = pageOf(node); if (i >= 0) E.pages[i].body.focus({ preventScroll: true });
      const s = sel(); s.removeAllRanges(); s.addRange(r); savedRange = r.cloneRange();
    }

    // ---------- paginasi otomatis ----------
    const overflow = (b) => b.scrollHeight > b.clientHeight + 1;
    function contentBottom(b) { const l = b.lastElementChild; if (!l) return 0; const cs = getComputedStyle(l); return l.offsetTop + l.offsetHeight + parseFloat(cs.marginBottom || 0); }
    const lineH = () => S.fontSize * 1.333 * S.lineHeight * EZ.Doc.WL;
    function ensureNextSoft(i) {
      const nx = E.pages[i + 1];
      if (nx && !nx.hard) return nx;
      const p = insertPage(i + 1, false, ''); p.body.innerHTML = ''; return p;
    }
    function mergeInto(a, b) { // gabung lanjutan b ke a
      if (a.tagName === 'TABLE') {
        const tb = a.tBodies[0] || a; for (const r of Array.from(b.rows)) { if (r.hasAttribute('data-rep')) continue; tb.appendChild(r); }
      } else if (a.tagName === 'UL' || a.tagName === 'OL') { while (b.firstChild) a.appendChild(b.firstChild); }
      else {
        const lastBr = a.lastChild; if (lastBr && lastBr.nodeName === 'BR' && !a.textContent.trim()) lastBr.remove();
        while (b.firstChild) a.appendChild(b.firstChild);
      }
      b.remove();
    }
    function fixConts(body, isFirstPage) {
      for (const el of Array.from(body.children)) {
        if (!el.hasAttribute('data-cont')) continue;
        const prev = el.previousElementSibling;
        if (prev && prev.tagName === el.tagName) mergeInto(prev, el);
        else if (prev || isFirstPage) el.removeAttribute('data-cont');
      }
    }
    // potong blok yang melewati batas halaman; kembalikan bagian sisanya (atau null)
    function splitBlock(el, limitY) {
      const tag = el.tagName;
      if (tag === 'TABLE') {
        const rows = Array.from(el.rows); if (rows.length < 2) return null;
        let k = rows.findIndex((r) => r.getBoundingClientRect().bottom > limitY + 0.5);
        const hdr = rows[0].querySelector('th') ? rows[0] : null;
        if (k <= (hdr ? 1 : 0)) return null;
        const t = el.cloneNode(false); t.setAttribute('data-cont', '1'); const tb = document.createElement('tbody'); t.appendChild(tb);
        if (hdr) { const c = hdr.cloneNode(true); c.setAttribute('data-rep', '1'); tb.appendChild(c); }
        for (const r of rows.slice(k)) tb.appendChild(r);
        return t;
      }
      if (tag === 'UL' || tag === 'OL') {
        const lis = Array.from(el.children); let k = lis.findIndex((li) => li.getBoundingClientRect().bottom > limitY + 0.5);
        if (k <= 0) return null;
        const t = el.cloneNode(false); t.setAttribute('data-cont', '1');
        if (tag === 'OL') t.setAttribute('start', (parseInt(el.getAttribute('start') || '1', 10)) + k);
        for (const li of lis.slice(k)) t.appendChild(li);
        return t;
      }
      if (!TEXT_BLOCKS.test(tag) || el.querySelector('img,table')) return null;
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const r = document.createRange();
      let first = true, node;
      while ((node = w.nextNode())) {
        const t = node.data; let i = 0;
        while (i < t.length) {
          let j = t.indexOf(' ', i + 1); if (j < 0) j = t.length;
          r.setStart(node, i); r.setEnd(node, j);
          const rects = r.getClientRects(); const last = rects[rects.length - 1];
          if (last && last.bottom > limitY + 0.5 && last.height > 0) {
            if (first) return null;
            const tail = document.createRange(); tail.setStart(node, i); tail.setEnd(el, el.childNodes.length);
            const frag = tail.extractContents();
            const t2 = el.cloneNode(false); t2.removeAttribute('data-num'); t2.removeAttribute('data-hid'); t2.setAttribute('data-cont', '1'); t2.appendChild(frag);
            const fw = document.createTreeWalker(t2, NodeFilter.SHOW_TEXT); const ft = fw.nextNode(); if (ft) ft.data = ft.data.replace(/^\s+/, '');
            if (!el.lastChild) el.appendChild(document.createElement('br'));
            return t2;
          }
          if (last && last.height > 0) first = false;
          i = j;
        }
      }
      return null;
    }
    function pushOverflow(i) {
      const p = E.pages[i], body = p.body;
      let guard = 0;
      while (overflow(body) && guard++ < 50) {
        const kids = Array.from(body.children); if (!kids.length) return;
        const lim = body.clientHeight;
        let k = kids.findIndex((el) => el.offsetTop + el.offsetHeight > lim + 0.5); if (k < 0) k = kids.length - 1;
        const nx = ensureNextSoft(i).body;
        const frag = document.createDocumentFragment(); for (let j = k + 1; j < kids.length; j++) frag.appendChild(kids[j]);
        const el = kids[k];
        let tail = null;
        if (el.offsetTop < lim - 2) tail = splitBlock(el, body.getBoundingClientRect().bottom);
        if (tail) frag.insertBefore(tail, frag.firstChild);
        else if (k > 0) frag.insertBefore(el, frag.firstChild);
        else { nx.insertBefore(frag, nx.firstChild); fixConts(nx); break; } // satu blok terlalu besar
        nx.insertBefore(frag, nx.firstChild); fixConts(nx);
      }
    }
    function canPull(first, free) {
      if (TEXT_BLOCKS.test(first.tagName) && !first.querySelector('img,table')) return free >= lineH() * 1.05;
      if (first.tagName === 'TABLE') { const r = first.rows[first.rows[0] && first.rows[0].hasAttribute('data-rep') ? 1 : 0]; return r && r.offsetHeight + 4 <= free; }
      if (first.tagName === 'UL' || first.tagName === 'OL') { const li = first.firstElementChild; return li && li.offsetHeight + 2 <= free; }
      return first.offsetHeight <= free;
    }
    function needsReflow() {
      for (let i = 0; i < E.pages.length; i++) {
        const b = E.pages[i].body;
        if (overflow(b)) return true;
        if (!b.firstElementChild) return true;
        const nx = E.pages[i + 1];
        if (nx && !nx.hard) { const f = nx.body.firstElementChild; if (!f) return true; if (canPull(f, b.clientHeight - contentBottom(b))) return true; }
        if (S.h1NewPage) { for (const hh of b.querySelectorAll(':scope > h1:not([data-cont])')) if (hh.previousElementSibling) return true; if (E.pages[i].auto && (!b.firstElementChild || b.firstElementChild.tagName !== 'H1')) return true; }
      }
      return false;
    }
    function reflow(force) {
      if (!force && !needsReflow()) return false;
      // tandai posisi kursor
      let marker = null; const s = sel();
      if (s.rangeCount && pageOf(s.getRangeAt(0).startContainer) >= 0 && document.activeElement && document.activeElement.classList.contains('page-body')) {
        marker = document.createElement('span'); marker.setAttribute('data-caret', '');
        const r = s.getRangeAt(0).cloneRange(); r.collapse(true); r.insertNode(marker);
      }
      const scrollTop = area.scrollTop;
      // BAB di halaman baru
      for (let i = 0; i < E.pages.length; i++) {
        const p = E.pages[i];
        if (p.auto && (!p.body.firstElementChild || p.body.firstElementChild.tagName !== 'H1')) setHard(p, false);
        if (!S.h1NewPage) { if (p.auto) setHard(p, false); continue; }
        const h1s = Array.from(p.body.querySelectorAll(':scope > h1:not([data-cont])')).filter((x) => x.previousElementSibling);
        if (h1s.length) {
          const np = insertPage(i + 1, true, ''); np.auto = true; np.body.innerHTML = '';
          let n = h1s[0]; const frag = document.createDocumentFragment();
          while (n) { const nx = n.nextSibling; frag.appendChild(n); n = nx; }
          np.body.appendChild(frag);
        }
        if (h1s.length === 0 && p.body.firstElementChild && p.body.firstElementChild.tagName === 'H1' && i > 0 && !p.hard) { setHard(p, true); p.auto = true; }
      }
      for (let i = 0; i < E.pages.length; i++) {
        const p = E.pages[i], b = p.body;
        fixConts(b, i === 0);
        // tarik konten dari halaman berikut (jika masih ada ruang)
        let guard = 0;
        while (guard++ < 400) {
          const nx = E.pages[i + 1]; if (!nx || nx.hard) break;
          const f = nx.body.firstElementChild;
          if (!f) { if (nx.body.contains(marker)) { b.appendChild(marker); } removePage(i + 1); continue; }
          if (!canPull(f, b.clientHeight - contentBottom(b))) break;
          b.appendChild(f); fixConts(b, i === 0);
          if (overflow(b)) break;
        }
        pushOverflow(i);
      }
      // bersihkan halaman kosong / pastikan tiap halaman punya paragraf
      for (let i = E.pages.length - 1; i >= 0; i--) {
        const p = E.pages[i];
        if (!p.body.firstElementChild) {
          if (i > 0 && !p.hard) { removePage(i); continue; }
          p.body.innerHTML = '<p><br></p>';
        }
      }
      // kembalikan kursor
      if (marker && marker.isConnected) {
        const i = pageOf(marker);
        if (i >= 0) {
          const b = E.pages[i].body; b.focus({ preventScroll: true });
          const r = document.createRange(); r.setStartBefore(marker); r.collapse(true);
          const parent = marker.parentNode; marker.remove(); parent && parent.normalize();
          // posisi setelah normalize: cari ulang secara aman
          try { const s2 = sel(); s2.removeAllRanges(); s2.addRange(r); savedRange = r.cloneRange(); } catch (e) { /* */ }
          area.scrollTop = scrollTop; scrollCaretIntoView();
        } else marker.remove();
      } else if (marker) marker.remove();
      afterLayout();
      return true;
    }
    function scrollCaretIntoView() {
      const s = sel(); if (!s.rangeCount) return;
      let rect = s.getRangeAt(0).getBoundingClientRect();
      if (!rect || (!rect.top && !rect.bottom)) { const n = s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentNode); if (n) rect = n.getBoundingClientRect(); }
      const ar = area.getBoundingClientRect();
      if (rect.bottom > ar.bottom - 40) area.scrollTop += rect.bottom - ar.bottom + 80;
      else if (rect.top < ar.top + 10) area.scrollTop -= ar.top - rect.top + 40;
    }

    // ---------- nomor judul, keterangan, daftar isi, header/footer ----------
    let romanCache = 0;
    function romanCount() { const r = Number(S.footer.roman); return r === -1 ? romanCache : Math.max(0, r | 0); }
    E.romanCount = romanCount;
    function pageLabel(i) {
      const f = S.footer;
      if (i < romanCount()) return EZ.roman(i + 1);
      return String(i - romanCount() + (Number(f.start) || 1));
    }
    E.pageLabel = pageLabel;
    function numLabel(lbl, fmt, total) { return fmt === 'hal' ? 'Halaman ' + lbl : fmt === 'dash' ? '- ' + lbl + ' -' : fmt === 'of' ? lbl + ' dari ' + total : lbl; }
    E.numLabel = numLabel;
    const ROMAN_UP = (n) => EZ.roman(n).toUpperCase();
    function renumber() {
      let c1 = 0, c2 = 0, c3 = 0, tb = 0, gb = 0; let hid = 0;
      romanCache = 0;
      if (S.numbering !== 'none') { const k = E.pages.findIndex((p) => p.body.querySelector('h1:not([data-nonum]):not([data-cont])')); romanCache = k > 0 ? k : 0; }
      for (const p of E.pages) for (const el of p.body.querySelectorAll('h1,h2,h3,.ez-caption')) {
        if (el.hasAttribute('data-cont')) continue;
        if (el.classList.contains('ez-caption')) {
          const kind = el.getAttribute('data-cap') === 'gambar' ? 'Gambar' : 'Tabel';
          const n = kind === 'Tabel' ? ++tb : ++gb;
          el.setAttribute('data-num', S.numbering !== 'none' && c1 ? `${kind} ${c1}.${n}` : `${kind} ${n}`);
          continue;
        }
        el.setAttribute('data-hid', 'h' + (++hid));
        if (S.numbering === 'none' || el.hasAttribute('data-nonum')) { el.removeAttribute('data-num'); continue; }
        if (el.tagName === 'H1') { c1++; c2 = 0; c3 = 0; tb = 0; gb = 0; el.setAttribute('data-num', S.numbering === 'bab' ? 'BAB ' + ROMAN_UP(c1) : c1 + '.'); }
        else if (el.tagName === 'H2') { c2++; c3 = 0; el.setAttribute('data-num', c1 ? `${c1}.${c2}` : `${c2}.`); }
        else { c3++; el.setAttribute('data-num', c1 ? `${c1}.${c2}.${c3}` : `${c2}.${c3}`); }
      }
    }
    function headings() {
      const out = [];
      E.pages.forEach((p, i) => { for (const el of p.body.querySelectorAll('h1,h2,h3')) { if (el.hasAttribute('data-cont') || el.hasAttribute('data-notoc')) continue; const txt = el.textContent.trim(); if (!txt) continue; out.push({ el, level: +el.tagName[1], num: el.getAttribute('data-num') || '', text: txt, page: i }); } });
      return out;
    }
    E.headings = headings;
    function tocRows() { const out = []; for (const p of E.pages) out.push(...p.body.querySelectorAll('.ez-toc-row')); return out; }
    function buildTocRow(hd) {
      const label = (hd.num ? hd.num + ' ' : '') + hd.text;
      return h('div', { class: 'ez-toc-row l' + hd.level, contenteditable: 'false', 'data-tocrow': '1', 'data-target': hd.el.getAttribute('data-hid') },
        h('span', { class: 'tt' }, label), h('span', { class: 'dots' }), h('span', { class: 'pn' }, pageLabel(hd.page)));
    }
    function updateToc(rebuild) {
      const head = pagesBox.querySelector('.ez-toc-head'); if (!head) return;
      const hs = headings(); const rows = tocRows();
      if (rebuild || rows.length !== hs.length) {
        rows.forEach((r) => r.remove());
        const frag = document.createDocumentFragment(); hs.forEach((hd) => frag.appendChild(buildTocRow(hd)));
        head.after(frag);
        reflow(true); return;
      }
      hs.forEach((hd, k) => {
        const r = rows[k]; const label = (hd.num ? hd.num + ' ' : '') + hd.text;
        r.className = 'ez-toc-row l' + hd.level; r.setAttribute('data-target', hd.el.getAttribute('data-hid'));
        if (r.children[0].textContent !== label) r.children[0].textContent = label;
        const pl = pageLabel(hd.page); if (r.children[2].textContent !== pl) r.children[2].textContent = pl;
      });
    }
    function renderHF() {
      const total = E.pages.length; const F = S.footer, H = S.header;
      E.pages.forEach((p, i) => {
        p.tag.textContent = pageLabel(i);
        const showNum = F.pageNum && !(F.hideFirst && i === 0);
        const num = showNum ? numLabel(pageLabel(i), F.fmt, total) : '';
        // header
        p.hdr.className = 'page-hdr' + (H.on && H.line ? ' line' : '');
        p.hdr.innerHTML = '';
        if (H.on && !(F.hideFirst && i === 0)) p.hdr.appendChild(h('div', { style: { textAlign: H.align } }, H.text));
        // footer: teks + nomor halaman
        p.ftr.className = 'page-ftr' + (F.on && F.line ? ' line' : '');
        p.ftr.innerHTML = '';
        const txt = F.on && !(F.hideFirst && i === 0) ? F.text : '';
        if (txt && num && F.align === F.numAlign) p.ftr.appendChild(h('div', { style: { textAlign: F.align } }, txt + '   ' + num));
        else {
          if (txt) p.ftr.appendChild(h('div', { style: { textAlign: F.align } }, txt));
          if (num) p.ftr.appendChild(h('div', { style: { textAlign: F.numAlign, position: txt ? 'absolute' : 'static', inset: 0 } }, num));
        }
      });
    }
    function afterLayout() {
      renumber(); updateToc(false); renderHF();
      status.textContent = `Halaman: ${E.pages.length}  •  ${S.font} ${S.fontSize}pt`;
    }

    // ---------- undo / redo ----------
    function snapshot() { return JSON.stringify({ s: S, p: E.pages.map((p) => ({ hard: p.hard, auto: p.auto, html: cleanHtml(p.body) })) }); }
    function cleanHtml(body) {
      const c = body.cloneNode(true);
      c.querySelectorAll('[data-caret]').forEach((x) => x.remove());
      c.querySelectorAll('.sel,.cur').forEach((x) => x.classList.remove('sel', 'cur'));
      return c.innerHTML;
    }
    let lastSnap = null;
    const pushUndo = () => { const s = snapshot(); if (s === lastSnap) return; if (lastSnap) undo.push(lastSnap); if (undo.length > 60) undo.shift(); redo.length = 0; lastSnap = s; };
    const pushUndoLater = EZ.debounce(pushUndo, 500);
    function loadState(st) {
      Object.assign(S, st.s);
      pagesBox.querySelectorAll('.page').forEach((x) => x.remove()); E.pages = [];
      st.p.forEach((pp, i) => { const p = insertPage(i, pp.hard, pp.html); p.auto = !!pp.auto; });
      if (!E.pages.length) insertPage(0, false, '<p><br></p>');
      applyStyles(); reflow(true); markDirty(false);
    }
    function doUndo() { pushUndo(); if (!undo.length) return EZ.toast('Tidak ada yang bisa dibatalkan'); redo.push(lastSnap); lastSnap = undo.pop(); loadState(JSON.parse(lastSnap)); }
    function doRedo() { if (!redo.length) return EZ.toast('Tidak ada yang bisa diulang'); undo.push(lastSnap); lastSnap = redo.pop(); loadState(JSON.parse(lastSnap)); }

    // ---------- simpan ----------
    E.serialize = () => { data.pages = E.pages.map((p) => ({ hard: p.hard, auto: p.auto, html: cleanHtml(p.body) })); data.title = ctx.getTitle(); return data; };
    const autosave = EZ.debounce(() => { if (EZ.License.canSave()) { EZ.store.put(E.serialize()); dirty = false; } }, 1500);
    function markDirty(withUndo = true) { dirty = true; autosave(); if (withUndo) pushUndoLater(); }
    E.isDirty = () => dirty;

    // ---------- event pada setiap halaman ----------
    const reflowSoon = EZ.debounce(() => { if (!composing) { reflow(); afterLayoutLight(); } }, 220);
    const afterLayoutLight = EZ.debounce(() => { renumber(); updateToc(false); }, 400);
    function bindBody(p) {
      const b = p.body;
      b.addEventListener('input', () => { markDirty(); reflowSoon(); });
      b.addEventListener('compositionstart', () => { composing = true; });
      b.addEventListener('compositionend', () => { composing = false; reflowSoon(); });
      b.addEventListener('keydown', (e) => onKey(e, p));
      b.addEventListener('paste', onPaste);
      b.addEventListener('click', (e) => {
        const img = e.target.closest('img'); if (img) { imageTools(img); return; }
        const row = e.target.closest('.ez-toc-row'); if (row) { const t = pagesBox.querySelector(`[data-hid="${row.getAttribute('data-target')}"]`); if (t) { t.scrollIntoView({ behavior: 'smooth', block: 'center' }); placeCaret(t, true); } }
      });
      b.addEventListener('focus', () => updateToolbarState());
    }
    pagesBox.addEventListener('mousedown', (e) => {
      if (e.target.classList.contains('page')) { const p = E.pages.find((x) => x.el === e.target); if (p) { e.preventDefault(); const l = p.body.lastElementChild; if (l) placeCaret(l, true); } }
    });
    function atBodyStart(r, body) {
      if (!r.collapsed) return false;
      const t = document.createRange(); t.setStart(body, 0); t.setEnd(r.startContainer, r.startOffset);
      return t.toString() === '' && !t.cloneContents().querySelector('img,table,br+*');
    }
    function onKey(e, p) {
      const i = E.pages.indexOf(p);
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') { e.preventDefault(); doUndo(); return; }
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) { e.preventDefault(); doRedo(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); ctx.save(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); pageBreakHere(); return; }
      if (e.key === 'Tab') {
        const cell = (sel().anchorNode && (sel().anchorNode.nodeType === 1 ? sel().anchorNode : sel().anchorNode.parentNode)).closest('td,th');
        e.preventDefault();
        if (cell) { const cells = Array.from(cell.closest('table').querySelectorAll('td,th')); const n = cells[cells.indexOf(cell) + (e.shiftKey ? -1 : 1)]; if (n) placeCaret(n, true); else if (!e.shiftKey) { tableOp('rowAdd'); } }
        else document.execCommand('insertHTML', false, '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;');
        return;
      }
      const r = sel().rangeCount ? sel().getRangeAt(0) : null; if (!r) return;
      if (e.key === 'Backspace' && i > 0 && atBodyStart(r, p.body)) {
        e.preventDefault(); pushUndo();
        if (p.hard) { setHard(p, false); markDirty(); reflow(true); EZ.toast('Pemisah halaman dihapus'); return; }
        const prev = E.pages[i - 1].body; const first = p.body.firstElementChild, last = prev.lastElementChild;
        const m = document.createElement('span'); m.setAttribute('data-caret', '');
        if (first && !first.textContent.trim() && !first.querySelector('img,table') && TEXT_BLOCKS.test(first.tagName)) { first.remove(); if (last) last.appendChild(m); else prev.appendChild(m); }
        else if (last && first && TEXT_BLOCKS.test(last.tagName) && TEXT_BLOCKS.test(first.tagName) && !last.querySelector('table')) {
          if (last.lastChild && last.lastChild.nodeName === 'BR') last.lastChild.remove();
          last.appendChild(m); while (first.firstChild) last.appendChild(first.firstChild); first.remove();
        } else if (first) { first.prepend(m); prev.appendChild(first); }
        prev.focus({ preventScroll: true });
        const rr = document.createRange(); rr.setStartBefore(m); rr.collapse(true); sel().removeAllRanges(); sel().addRange(rr);
        markDirty(); reflow(true); return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const down = e.key === 'ArrowDown'; const tgt = E.pages[i + (down ? 1 : -1)]; if (!tgt) return;
        const rect = r.getClientRects()[0] || (r.startContainer.nodeType === 1 ? r.startContainer.getBoundingClientRect() : r.startContainer.parentNode.getBoundingClientRect());
        const br = p.body.getBoundingClientRect(); const lh = lineH() * E.zoom;
        const lastEl = p.body.lastElementChild, firstEl = p.body.firstElementChild;
        if (down && lastEl && rect.bottom + lh * 0.9 > lastEl.getBoundingClientRect().bottom) { e.preventDefault(); placeCaret(tgt.body.firstElementChild || tgt.body, false); tgt.el.scrollIntoView({ block: 'nearest' }); }
        else if (!down && firstEl && rect.top - lh * 0.9 < firstEl.getBoundingClientRect().top && rect.top >= br.top - 2) { e.preventDefault(); placeCaret(tgt.body.lastElementChild || tgt.body, true); }
      }
    }
    function onPaste(e) {
      e.preventDefault();
      const cd = e.clipboardData; const html = cd.getData('text/html'); const txt = cd.getData('text/plain');
      const img = Array.from(cd.items || []).find((it) => it.type.startsWith('image/'));
      if (img && !html) { const f = img.getAsFile(); if (f) { insertImageFile(f); return; } }
      pushUndo();
      if (html) document.execCommand('insertHTML', false, EZ.Doc.sanitize(html));
      else if (txt) {
        const parts = txt.replace(/\r/g, '').split(/\n/);
        if (parts.length === 1) document.execCommand('insertText', false, txt);
        else document.execCommand('insertHTML', false, parts.map((l) => '<p>' + (EZ.esc(l) || '<br>') + '</p>').join(''));
      }
      markDirty(); setTimeout(() => reflow(true), 30);
    }

    // ---------- perintah format ----------
    function exec(cmd, val) { restoreSel(); document.execCommand('styleWithCSS', false, true); document.execCommand(cmd, false, val); markDirty(); reflowSoon(); updateToolbarState(); }
    function setBlock(tag, attrs = {}) {
      restoreSel(); pushUndo();
      const blocks = selectedBlocks(); if (!blocks.length) return EZ.toast('Klik dulu di teks yang mau diubah');
      let lastNew = null;
      for (const b of blocks) {
        if (!TEXT_BLOCKS.test(b.tagName) || b.classList.contains('ez-toc-head') || b.classList.contains('ez-toc-row')) continue;
        const n = document.createElement(tag);
        for (const a of b.getAttributeNames()) if (!['data-num', 'data-hid', 'data-nonum', 'data-notoc', 'class', 'data-cap'].includes(a)) n.setAttribute(a, b.getAttribute(a));
        for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
        if (tag !== 'P') { n.style.fontSize = ''; n.style.textAlign = n.style.textAlign || ''; }
        while (b.firstChild) n.appendChild(b.firstChild);
        if (!n.firstChild) n.appendChild(document.createElement('br'));
        // hapus ukuran/huruf tebal inline di dalam judul agar gaya judul konsisten
        if (tag !== 'P') n.querySelectorAll('span[style]').forEach((s) => { s.style.fontSize = ''; s.style.fontWeight = ''; });
        b.replaceWith(n); lastNew = n;
      }
      if (lastNew) placeCaret(lastNew, true);
      markDirty(); reflow(true); afterLayout();
    }
    function applyFontSize(pt) {
      restoreSel();
      const r = curRange();
      if (!r || r.collapsed) {
        // tanpa blok: ubah ukuran paragraf saat ini
        const bl = selectedBlocks(); bl.forEach((b) => { b.style.fontSize = pt + 'pt'; b.querySelectorAll('[style*="font-size"]').forEach((x) => (x.style.fontSize = '')); });
      } else {
        document.execCommand('styleWithCSS', false, false); document.execCommand('fontSize', false, '7');
        for (const p of E.pages) p.body.querySelectorAll('font[size="7"]').forEach((f) => { const s = document.createElement('span'); s.style.fontSize = pt + 'pt'; while (f.firstChild) s.appendChild(f.firstChild); f.replaceWith(s); s.querySelectorAll('[style*="font-size"]').forEach((x) => (x.style.fontSize = '')); });
      }
      markDirty(); reflow(true);
    }
    function applyFont(name) {
      const f = EZ.fontByName(name); restoreSel(); const r = curRange();
      if (!r || r.collapsed) { selectedBlocks().forEach((b) => (b.style.fontFamily = f.css)); }
      else { document.execCommand('styleWithCSS', false, true); document.execCommand('fontName', false, f.css); }
      markDirty(); reflow(true);
    }
    function lineSpacing(v) { restoreSel(); pushUndo(); const bl = selectedBlocks(); bl.forEach((b) => (b.style.lineHeight = String(+v * EZ.Doc.WL))); markDirty(); reflow(true); }
    function insertBlocks(html, after) {
      restoreSel(); pushUndo();
      const b = selectedBlocks().pop();
      const tmp = document.createElement('div'); tmp.innerHTML = html;
      const nodes = Array.from(tmp.childNodes);
      if (b) {
        const empty = TEXT_BLOCKS.test(b.tagName) && !b.textContent.trim() && !b.querySelector('img');
        // kursor di awal paragraf yang berisi → sisipkan SEBELUM paragraf itu
        let atStart = false; const r = curRange();
        if (!empty && r && r.collapsed && b.contains(r.startContainer)) { const pre = document.createRange(); pre.setStart(b, 0); pre.setEnd(r.startContainer, r.startOffset); atStart = !pre.toString().replace(/\u200b/g, '').length; }
        if (atStart) { for (const n of nodes) b.before(n); }
        else { let ref = b; for (const n of nodes) { ref.after(n); ref = n; } }
        if (empty && after !== 'keep') b.remove();
      } else { const body = E.pages[E.pages.length - 1].body; nodes.forEach((n) => body.appendChild(n)); }
      const last = nodes[nodes.length - 1];
      if (last && last.nodeType === 1 && !TEXT_BLOCKS.test(last.tagName) && !(last.nextElementSibling)) { const p = document.createElement('p'); p.innerHTML = '<br>'; last.after(p); }
      markDirty(); reflow(true); afterLayout();
      return nodes;
    }

    // ---------- halaman ----------
    function curPageIndex() { const r = curRange(); const i = r ? pageOf(r.startContainer) : -1; return i >= 0 ? i : E.pages.length - 1; }
    function pageBreakHere() {
      restoreSel(); pushUndo();
      const r = curRange(); if (!r) return EZ.toast('Klik dulu di posisi yang mau dipotong');
      const i = pageOf(r.startContainer); const body = E.pages[i].body;
      // pisahkan blok di posisi kursor
      const blk = blockOf(r.startContainer);
      const tail = document.createRange(); tail.setStart(r.startContainer, r.startOffset); tail.setEnd(body, body.childNodes.length);
      const frag = tail.extractContents();
      if (blk && !blk.textContent.trim() && !blk.querySelector('img,table')) blk.remove();
      const np = insertPage(i + 1, true, ''); np.body.innerHTML = '';
      np.body.appendChild(frag);
      const f = np.body.firstElementChild; if (f && !f.textContent.trim() && !f.querySelector('img,table')) { f.innerHTML = '<br>'; }
      if (!np.body.firstElementChild) np.body.innerHTML = '<p><br></p>';
      if (!body.firstElementChild) body.innerHTML = '<p><br></p>';
      placeCaret(np.body.firstElementChild, false);
      markDirty(); reflow(true); EZ.toast('Halaman baru dibuat');
    }
    function addBlankPage() {
      pushUndo(); const i = curPageIndex();
      // tambahkan setelah halaman ini (lewati halaman lanjutan yang masih satu bagian)
      let j = i + 1; while (E.pages[j] && !E.pages[j].hard) j++;
      const np = insertPage(j, true, '<p><br></p>');
      if (E.pages[j + 1] && !E.pages[j + 1].hard) setHard(E.pages[j + 1], true);
      placeCaret(np.body.firstElementChild, false); np.el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      markDirty(); afterLayout(); EZ.toast('Halaman kosong ditambahkan');
    }
    const isEmptyBody = (b) => !b.textContent.replace(/​/g, '').trim() && !b.querySelector('img,table,hr,.ez-toc-head');
    function deleteEmptyPages() {
      pushUndo(); let n = 0;
      for (let i = E.pages.length - 1; i >= 0 && E.pages.length > 1; i--) {
        if (isEmptyBody(E.pages[i].body)) {
          const wasHard = E.pages[i].hard; removePage(i); n++;
          if (wasHard && E.pages[i] && i > 0 && !E.pages[i].hard) setHard(E.pages[i], true);
        }
      }
      markDirty(); reflow(true); afterLayout();
      EZ.toast(n ? n + ' halaman kosong dihapus' : 'Tidak ada halaman kosong', n ? 'ok' : '');
    }
    async function deleteThisPage() {
      const i = curPageIndex();
      if (E.pages.length === 1) { if (await EZ.confirm('Kosongkan seluruh isi halaman ini?', 'Kosongkan', true)) { pushUndo(); E.pages[0].body.innerHTML = '<p><br></p>'; markDirty(); afterLayout(); } return; }
      if (!(await EZ.confirm('Hapus halaman ' + (i + 1) + ' beserta isinya?', 'Hapus', true))) return;
      pushUndo(); const wasHard = E.pages[i].hard; removePage(i);
      if (E.pages[i] && wasHard && !E.pages[i].hard && i > 0) setHard(E.pages[i], true);
      markDirty(); reflow(true); afterLayout(); EZ.toast('Halaman dihapus');
    }

    // ---------- sisipan ----------
    function insertToc() {
      if (pagesBox.querySelector('.ez-toc-head')) { updateToc(true); EZ.toast('Daftar isi diperbarui ✅', 'ok'); return; }
      if (!headings().length) EZ.toast('Daftar isi dibuat. Tambahkan Judul/Sub Judul, daftar isi terisi otomatis.', '', 4000);
      insertBlocks('<div class="ez-toc-head" contenteditable="false">DAFTAR ISI</div>');
      updateToc(true); EZ.toast('Daftar isi otomatis dibuat ✅', 'ok');
    }
    const TABLE_PRESETS = {
      kosong: null,
      jurnal: { head: ['No', 'Hari / Tanggal', 'Uraian Kegiatan', 'Paraf Pembimbing'], rows: 6, num: true },
      hadir: { head: ['No', 'Nama', 'Kelas', 'Tanda Tangan'], rows: 10, num: true },
      biodata: { kv: ['Nama Lengkap', 'Tempat, Tanggal Lahir', 'Jenis Kelamin', 'Alamat', 'No. HP', 'Email', 'Sekolah / Kampus'] },
      anggaran: { head: ['No', 'Uraian', 'Jumlah', 'Harga Satuan (Rp)', 'Total (Rp)'], rows: 5, num: true, total: true },
      nilai: { head: ['No', 'Nama Siswa', 'Tugas', 'UTS', 'UAS', 'Nilai Akhir'], rows: 8, num: true },
      jadwal: { head: ['Waktu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'], rows: 6 },
    };
    function tableHtml(rows, cols, header, style, preset) {
      const P = TABLE_PRESETS[preset];
      let html = `<table class="ez-table t-${style}"><tbody>`;
      if (P && P.kv) { for (const k of P.kv) html += `<tr><td style="width:35%">${k}</td><td>: </td></tr>`; return html + '</tbody></table>'; }
      if (P) { header = true; cols = P.head.length; rows = P.rows; }
      if (header) html += '<tr>' + Array.from({ length: cols }, (_, c) => `<th>${P ? P.head[c] : 'Judul ' + (c + 1)}</th>`).join('') + '</tr>';
      for (let r = 0; r < rows; r++) html += '<tr>' + Array.from({ length: cols }, (_, c) => `<td>${P && P.num && c === 0 ? r + 1 : '<br>'}</td>`).join('') + '</tr>';
      if (P && P.total) html += `<tr><td colspan="${cols - 1}" style="text-align:right"><b>TOTAL</b></td><td><br></td></tr>`;
      return html + '</tbody></table>';
    }
    function insertTable() {
      restoreSel(); const keep = savedRange;
      let rows = 4, cols = 3, header = true, style = 'gray', preset = 'kosong';
      const box = h('div');
      const presets = h('div', { class: 'cats', style: { flexWrap: 'wrap' } });
      const names = { kosong: 'Tabel Kosong', jurnal: 'Jurnal Kegiatan', hadir: 'Daftar Hadir', biodata: 'Biodata', anggaran: 'Anggaran + Total', nilai: 'Daftar Nilai', jadwal: 'Jadwal' };
      for (const [k, v] of Object.entries(names)) presets.appendChild(h('button', { class: 'cat' + (k === preset ? ' on' : ''), onclick: (e) => { preset = k; presets.querySelectorAll('.cat').forEach((x) => x.classList.remove('on')); e.target.classList.add('on'); custom.style.display = k === 'kosong' ? '' : 'none'; } }, v));
      const rI = h('input', { type: 'number', min: 1, max: 100, value: rows }), cI = h('input', { type: 'number', min: 1, max: 12, value: cols });
      const hI = h('input', { type: 'checkbox' }); hI.checked = true;
      const custom = h('div', null, h('div', { class: 'row' }, h('div', { class: 'field grow' }, h('label', null, 'Jumlah Baris'), rI), h('div', { class: 'field grow' }, h('label', null, 'Jumlah Kolom'), cI)), h('label', { class: 'check' }, hI, 'Baris pertama sebagai judul kolom'));
      const styles = h('div', { class: 'seg' });
      const stNames = { gray: 'Abu', blue: 'Biru', green: 'Hijau', zebra: 'Belang', plain: 'Polos', none: 'Tanpa Garis' };
      for (const [k, v] of Object.entries(stNames)) styles.appendChild(h('button', { class: k === style ? 'on' : '', onclick: (e) => { style = k; styles.querySelectorAll('button').forEach((x) => x.classList.remove('on')); e.target.classList.add('on'); } }, v));
      box.append(h('div', { class: 'field' }, h('label', null, 'Pilih jenis tabel (langsung jadi)'), presets), custom, h('div', { class: 'field' }, h('label', null, 'Gaya'), styles));
      EZ.modal({ title: 'Sisipkan Tabel', body: box, buttons: [{ text: 'Batal' }, { text: 'Sisipkan', cls: 'pri', onClick: () => {
        rows = Math.max(1, Math.min(200, +rI.value || 1)); cols = Math.max(1, Math.min(12, +cI.value || 1)); header = hI.checked;
        savedRange = keep; const nodes = insertBlocks(tableHtml(rows, cols, header, style, preset), 'keep');
        const t = nodes.find((n) => n.tagName === 'TABLE'); if (t) { const c = t.querySelector('td'); if (c) placeCaret(c, true); }
      } }] });
    }
    function curCell() { const r = curRange(); if (!r) return null; const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode; return n.closest && n.closest('td,th'); }
    function tableOp(op) {
      restoreSel(); const cell = curCell(); if (!cell) return EZ.toast('Klik dulu di dalam tabel');
      pushUndo();
      const tr = cell.parentNode, table = cell.closest('table'); const ci = Array.from(tr.children).indexOf(cell);
      if (op === 'rowAdd') { const n = tr.cloneNode(true); n.querySelectorAll('td,th').forEach((c) => { const td = document.createElement('td'); td.innerHTML = '<br>'; c.replaceWith(td); }); tr.after(n); placeCaret(n.children[Math.min(ci, n.children.length - 1)], true); }
      if (op === 'colAdd') { for (const row of table.rows) { const ref = row.children[Math.min(ci, row.children.length - 1)]; const c = document.createElement(ref && ref.tagName === 'TH' ? 'th' : 'td'); c.innerHTML = '<br>'; ref ? ref.after(c) : row.appendChild(c); } }
      if (op === 'rowDel') { if (table.rows.length <= 1) return tableOp('del'); const nx = tr.nextElementSibling || tr.previousElementSibling; tr.remove(); if (nx) placeCaret(nx.children[0], true); }
      if (op === 'colDel') { if (tr.children.length <= 1) return tableOp('del'); for (const row of table.rows) { const c = row.children[ci]; if (c) c.remove(); } }
      if (op === 'del') { const p = document.createElement('p'); p.innerHTML = '<br>'; table.replaceWith(p); placeCaret(p, true); }
      markDirty(); reflow(true);
    }
    function compressImage(file) {
      return new Promise(async (res) => {
        const url = await EZ.readFile(file, 'dataurl'); const img = new Image();
        img.onload = () => {
          const max = 1400; let { width: w, height: hh } = img; if (w <= max && hh <= max && file.size < 400000) return res(url);
          const k = Math.min(1, max / Math.max(w, hh)); w = Math.round(w * k); hh = Math.round(hh * k);
          const c = document.createElement('canvas'); c.width = w; c.height = hh; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, hh); g.drawImage(img, 0, 0, w, hh);
          res(c.toDataURL('image/jpeg', 0.86));
        };
        img.onerror = () => res(url); img.src = url;
      });
    }
    async function insertImageFile(file) {
      const keep = savedRange;
      if (!file) file = await EZ.pickFile('image/*'); if (!file) return;
      const url = await compressImage(file); savedRange = keep;
      insertBlocks(`<p class="ez-img"><img src="${url}" style="width:70%"></p>`, 'keep');
      setTimeout(() => reflow(true), 300);
    }
    function imageTools(img) {
      pagesBox.querySelectorAll('img.sel').forEach((x) => x.classList.remove('sel')); img.classList.add('sel');
      const p = img.closest('p') || img.parentNode;
      const sizes = h('div', { class: 'seg' }); for (const s of [25, 40, 50, 70, 100]) sizes.appendChild(h('button', { onclick: () => { img.style.width = s + '%'; markDirty(); reflow(true); } }, s + '%'));
      const al = h('div', { class: 'seg' }); for (const [k, v] of [['left', 'Kiri'], ['center', 'Tengah'], ['right', 'Kanan']]) al.appendChild(h('button', { onclick: () => { p.style.textAlign = k; markDirty(); } }, v));
      EZ.modal({ title: 'Atur Gambar', body: h('div', null, h('div', { class: 'field' }, h('label', null, 'Ukuran'), sizes), h('div', { class: 'field' }, h('label', null, 'Posisi'), al)), onClose: () => img.classList.remove('sel'),
        buttons: [{ text: 'Hapus Gambar', cls: 'danger', icon: 'trash', onClick: () => { pushUndo(); (p.classList.contains('ez-img') ? p : img).remove(); markDirty(); reflow(true); } }, { text: 'Selesai', cls: 'pri' }] });
    }
    function insertCaption(kind) { insertBlocks(`<p class="ez-caption" data-cap="${kind}">${kind === 'tabel' ? 'Judul tabel' : 'Judul gambar'}</p>`, 'keep'); afterLayout(); }
    function insertSign() {
      insertBlocks(`<table class="ez-sign"><tbody><tr><td>Mengetahui,<br>Pembimbing<br><br><br><br><br><u><b>(Nama Pembimbing)</b></u><br>NIP. ..................</td><td>Kota, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br>Penyusun<br><br><br><br><br><u><b>(Nama Penyusun)</b></u><br>NIS/NIM. ..................</td></tr></tbody></table>`, 'keep');
    }

    // ---------- pengaturan ----------
    function setNumbering(v) { S.numbering = v; pushUndo(); applyStyles(); afterLayout(); markDirty(); refreshRibbon(); }
    async function footerDialog() {
      const F = S.footer;
      const v = await EZ.form('Footer & Nomor Halaman', [
        { key: 'on', type: 'check', label: 'Tampilkan teks footer di setiap halaman', value: F.on || !!F.text },
        { key: 'text', label: 'Teks footer (muncul otomatis di setiap halaman)', value: F.text, placeholder: 'contoh: Laporan PKL — SMK Negeri 1' },
        { key: 'align', type: 'select', label: 'Posisi teks', value: F.align, options: [['left', 'Kiri'], ['center', 'Tengah'], ['right', 'Kanan']] },
        { key: 'pageNum', type: 'check', label: 'Tampilkan nomor halaman otomatis', value: F.pageNum },
        { key: 'numAlign', type: 'select', label: 'Posisi nomor halaman', value: F.numAlign, options: [['left', 'Kiri'], ['center', 'Tengah'], ['right', 'Kanan']] },
        { key: 'fmt', type: 'select', label: 'Bentuk nomor', value: F.fmt, options: [['n', '1, 2, 3'], ['hal', 'Halaman 1'], ['dash', '- 1 -'], ['of', '1 dari 10']] },
        { key: 'roman', type: 'select', label: 'Halaman awal bernomor romawi (i, ii, iii)', value: F.roman, options: [['-1', 'Otomatis: romawi sampai sebelum BAB I (laporan)'], ['0', 'Tidak pakai romawi'], ['1', '1 halaman'], ['2', '2 halaman'], ['3', '3 halaman'], ['4', '4 halaman'], ['5', '5 halaman'], ['6', '6 halaman']], hint: 'Sampul, kata pengantar & daftar isi biasanya romawi.' },
        { key: 'start', type: 'number', label: 'Nomor halaman (angka) dimulai dari', value: F.start, min: 0 },
        { key: 'hideFirst', type: 'check', label: 'Sembunyikan header/footer & nomor di halaman pertama (sampul)', value: F.hideFirst },
        { key: 'line', type: 'check', label: 'Beri garis di atas footer', value: F.line },
      ], 'Terapkan');
      if (!v) return; pushUndo(); Object.assign(F, v); F.on = v.on && !!v.text; F.roman = Number(v.roman); F.start = Number(v.start) || 1; markDirty(); afterLayout(); EZ.toast('Footer diterapkan ke semua halaman ✅', 'ok');
    }
    async function headerDialog() {
      const H = S.header;
      const v = await EZ.form('Header (kepala halaman)', [
        { key: 'on', type: 'check', label: 'Tampilkan header di setiap halaman', value: H.on || !H.text },
        { key: 'text', label: 'Teks header', value: H.text, placeholder: 'contoh: Laporan Praktik Kerja Lapangan' },
        { key: 'align', type: 'select', label: 'Posisi', value: H.align, options: [['left', 'Kiri'], ['center', 'Tengah'], ['right', 'Kanan']] },
        { key: 'line', type: 'check', label: 'Beri garis di bawah header', value: H.line },
      ], 'Terapkan');
      if (!v) return; pushUndo(); Object.assign(H, v); H.on = v.on && !!v.text; markDirty(); afterLayout(); EZ.toast('Header diterapkan ke semua halaman ✅', 'ok');
    }
    async function pageSetup() {
      const v = await EZ.form('Ukuran Kertas & Margin', [
        { key: 'size', type: 'select', label: 'Ukuran kertas', value: S.size, options: [['A4', 'A4 (21 × 29,7 cm) — paling umum'], ['F4', 'F4 / Folio (21,5 × 33 cm)'], ['Letter', 'Letter'], ['Legal', 'Legal'], ['A5', 'A5']] },
        { key: 'orient', type: 'select', label: 'Arah kertas', value: S.orient, options: [['portrait', 'Tegak (Portrait)'], ['landscape', 'Mendatar (Landscape)']] },
        { key: 't', type: 'number', step: 0.1, label: 'Margin atas (cm)', value: S.margin.t }, { key: 'b', type: 'number', step: 0.1, label: 'Margin bawah (cm)', value: S.margin.b },
        { key: 'l', type: 'number', step: 0.1, label: 'Margin kiri (cm)', value: S.margin.l }, { key: 'r', type: 'number', step: 0.1, label: 'Margin kanan (cm)', value: S.margin.r },
      ], 'Terapkan');
      if (!v) return; pushUndo(); S.size = v.size; S.orient = v.orient; S.margin = { t: v.t, b: v.b, l: v.l, r: v.r }; applyStyles(); reflow(true); markDirty(); fitZoom(); EZ.toast('Ukuran halaman diterapkan', 'ok');
    }
    function standardStyle() {
      pushUndo(); Object.assign(S, EZ.clone(EZ.Doc.STANDARD));
      applyStyles(); reflow(true); markDirty(); refreshRibbon(); fitZoom();
      EZ.alert('Gaya Laporan Standar diterapkan ✅', h('div', null, h('p', null, 'Pengaturan yang umum dipakai sekolah & kampus di Indonesia:'), h('ul', null, h('li', null, 'Font Times New Roman 12 pt'), h('li', null, 'Spasi 1,5'), h('li', null, 'Kertas A4, margin kiri 4 cm, atas 4 cm, kanan 3 cm, bawah 3 cm'), h('li', null, 'Paragraf rata kanan-kiri & menjorok ke dalam'))));
    }

    // ---------- ribbon ----------
    const fontSel = h('select', { class: 'rsel', title: 'Jenis huruf', onchange: (e) => applyFont(e.target.value) }, EZ.FONTS.map((f) => h('option', { value: f.name, style: { fontFamily: f.css } }, f.name + ' — ' + f.tip)));
    const sizeSel = h('select', { class: 'rsel', style: { maxWidth: '120px' }, title: 'Ukuran huruf (rekomendasi)', onchange: (e) => applyFontSize(+e.target.value) }, EZ.SIZES.map(([s, l]) => h('option', { value: s }, l)));
    const spSel = h('select', { class: 'rsel', style: { maxWidth: '110px' }, title: 'Spasi baris', onchange: (e) => lineSpacing(e.target.value) }, [['1', 'Spasi 1'], ['1.15', 'Spasi 1,15'], ['1.5', 'Spasi 1,5 (laporan)'], ['2', 'Spasi 2']].map(([v, l]) => h('option', { value: v }, l)));
    const docFontSel = h('select', { class: 'rsel', onchange: (e) => { pushUndo(); S.font = e.target.value; applyStyles(); reflow(true); markDirty(); } }, EZ.FONTS.map((f) => h('option', { value: f.name }, f.name)));
    const docSizeSel = h('select', { class: 'rsel', style: { maxWidth: '120px' }, onchange: (e) => { pushUndo(); S.fontSize = +e.target.value; applyStyles(); reflow(true); markDirty(); } }, EZ.SIZES.slice(0, 9).map(([s, l]) => h('option', { value: s }, l)));
    const docLhSel = h('select', { class: 'rsel', style: { maxWidth: '120px' }, onchange: (e) => { pushUndo(); S.lineHeight = +e.target.value; applyStyles(); reflow(true); markDirty(); } }, [['1', 'Spasi 1'], ['1.15', 'Spasi 1,15'], ['1.5', 'Spasi 1,5'], ['2', 'Spasi 2']].map(([v, l]) => h('option', { value: v }, l)));
    const colorIn = h('input', { type: 'color', value: '#000000', title: 'Warna huruf', onchange: (e) => exec('foreColor', e.target.value) });
    const hlIn = h('input', { type: 'color', value: '#fff176', title: 'Stabilo', onchange: (e) => exec('hiliteColor', e.target.value) });
    const btnB = rb('Tebal', 'bold', () => exec('bold'), { title: 'Tebal (Ctrl+B)' }), btnI = rb('Miring', 'italic', () => exec('italic')), btnU = rb('Garis Bawah', 'underline', () => exec('underline'));
    fontSel.value = S.font; sizeSel.value = S.fontSize; spSel.value = String(S.lineHeight);
    const fontTile = EZ.selTile(fontSel, 'font'), sizeTile = EZ.selTile(sizeSel, 'size', (t) => 'Ukuran ' + t), spTile = EZ.selTile(spSel, 'spacing', (t) => t.replace(' (laporan)', ''));
    const docFontTile = EZ.selTile(docFontSel, 'font'), docSizeTile = EZ.selTile(docSizeSel, 'size', (t) => 'Ukuran ' + t), docLhTile = EZ.selTile(docLhSel, 'spacing');
    const colorTile = EZ.colorTile(colorIn, 'Warna', 'color'), hlTile = EZ.colorTile(hlIn, 'Stabilo', 'hl');
    const toggle = (k, msg) => () => { pushUndo(); S[k] = !S[k]; applyStyles(); reflow(true); markDirty(); R.refresh(); if (msg) EZ.toast(msg(S[k])); };
    const R = EZ.ribbon([
      { name: 'Tulis', icon: 'pen', build: () => [
        rgroup('Urungkan', rb('Batal', 'undo', doUndo), rb('Ulangi', 'redo', doRedo)),
        rgroup('Judul (nomor otomatis)', rb('Judul / BAB', 'h1', () => setBlock('H1'), { title: 'Jadikan Judul utama (BAB) — nomor otomatis' }), rb('Sub Judul', 'h2', () => setBlock('H2'), { title: 'Jadikan Sub Judul — nomor otomatis 1.1' }), rb('Sub-sub Judul', 'h3', () => setBlock('H3'), { title: 'Jadikan Sub-sub Judul — nomor otomatis 1.1.1' }), rb('Teks Biasa', 'para', () => setBlock('P')), rb('Judul Tanpa No.', 'heading', () => setBlock('H1', { 'data-nonum': '' }), { title: 'Judul tanpa nomor (Kata Pengantar, Daftar Pustaka, dll)' })),
        rgroup('Gaya Huruf', btnB, btnI, btnU),
        rgroup('Rata', rb('Kiri', 'alL', () => exec('justifyLeft'), { title: 'Rata kiri' }), rb('Tengah', 'alC', () => exec('justifyCenter'), { title: 'Rata tengah' }), rb('Kanan', 'alR', () => exec('justifyRight'), { title: 'Rata kanan' }), rb('Penuh', 'alJ', () => exec('justifyFull'), { title: 'Rata kanan-kiri' })),
        rgroup('Daftar', rb('Poin', 'ul', () => exec('insertUnorderedList'), { title: 'Poin-poin' }), rb('Nomor', 'ol', () => exec('insertOrderedList'), { title: 'Daftar bernomor' })),
        rgroup('Cepat', rb('Daftar Isi', 'toc', insertToc, { title: 'Buat/perbarui daftar isi otomatis' }), rb('Tabel', 'table', insertTable), rb('Hal. Baru', 'pageAdd', addBlankPage)),
      ] },
      { name: 'Huruf', icon: 'font', build: () => [
        rgroup('Huruf', fontTile, sizeTile, colorTile, hlTile),
        rgroup('Gaya', btnB, btnI, btnU, rb('Hapus Format', 'erase', () => exec('removeFormat'))),
        rgroup('Spasi', spTile),
      ] },
      { name: 'Sisipkan', icon: 'plus', build: () => [
        rgroup('Isi', rb('Tabel', 'table', insertTable), rb('Gambar', 'image', () => insertImageFile()), rb('Daftar Isi', 'toc', insertToc), rb('Tanda Tangan', 'pen', insertSign, { title: 'Kolom tanda tangan pembimbing & penyusun' }), rb('Garis', 'hr', () => insertBlocks('<hr>', 'keep'))),
        rgroup('Keterangan', rb('Ket. Tabel', 'caption', () => insertCaption('tabel'), { title: 'Keterangan tabel bernomor otomatis' }), rb('Ket. Gambar', 'caption', () => insertCaption('gambar'), { title: 'Keterangan gambar bernomor otomatis' })),
        rgroup('Atur Tabel', rb('+ Baris', 'rowAdd', () => tableOp('rowAdd')), rb('+ Kolom', 'colAdd', () => tableOp('colAdd')), rb('− Baris', 'minus', () => tableOp('rowDel')), rb('− Kolom', 'minus', () => tableOp('colDel')), rb('Hapus Tabel', 'trash', () => tableOp('del'))),
      ] },
      { name: 'Halaman', icon: 'page', build: () => [
        rgroup('Halaman', rb('Tambah Hal.', 'pageAdd', addBlankPage, { title: 'Tambah 1 halaman kosong setelah halaman ini' }), rb('Pindah ke Hal. Baru', 'pagebreak', pageBreakHere, { title: 'Teks setelah kursor pindah ke halaman baru (Ctrl+Enter)' }), rb('Hapus Hal. Kosong', 'pageDel', deleteEmptyPages, { title: 'Hapus semua halaman yang kosong' }), rb('Hapus Hal. Ini', 'trash', deleteThisPage)),
        rgroup('Header & Footer', rb('Footer', 'footer', footerDialog, { title: 'Footer muncul otomatis di setiap halaman' }), rb('Nomor Hal.', 'hash', footerDialog), rb('Header', 'header', headerDialog)),
        rgroup('Kertas', rb('Ukuran & Margin', 'margin', pageSetup), rb('Gaya Laporan', 'sparkle', standardStyle, { title: 'TNR 12, spasi 1,5, margin 4-4-3-3' })),
      ] },
      { name: 'Format', icon: 'layout', build: () => [
        rgroup('Nomor Judul', rb('BAB I, II', 'h1', () => setNumbering('bab'), { cls: S.numbering === 'bab' ? 'on' : '' }), rb('1. / 1.1', 'ol', () => setNumbering('angka'), { cls: S.numbering === 'angka' ? 'on' : '' }), rb('Tanpa Nomor', 'heading', () => setNumbering('none'), { cls: S.numbering === 'none' ? 'on' : '' }),
          rb('BAB Hal. Baru', 'pagebreak', toggle('h1NewPage', (v) => (v ? 'Setiap BAB/Judul mulai di halaman baru' : 'BAB tidak lagi dipaksa ke halaman baru')), { cls: S.h1NewPage ? 'on' : '', title: 'Setiap Judul (BAB) otomatis mulai di halaman baru' })),
        rgroup('Seluruh Dokumen', docFontTile, docSizeTile, docLhTile, rb('Menjorok', 'para', toggle('indent'), { cls: S.indent ? 'on' : '', title: 'Baris pertama paragraf menjorok 1,25 cm' }), rb('Rata Penuh', 'alJ', toggle('justify'), { cls: S.justify ? 'on' : '', title: 'Paragraf rata kanan-kiri' })),
        rgroup('Satu Klik', rb('Gaya Laporan', 'sparkle', standardStyle)),
      ] },
      { name: 'Simpan', icon: 'save', build: () => [
        rgroup('Simpan', rb('Simpan', 'save', () => ctx.save()), rb('Word', 'doc', () => EZ.DocExport.docx(E), { title: 'Simpan sebagai Word (.docx)' }), rb('PDF', 'pdf', () => EZ.DocExport.pdf(E), { title: 'Simpan sebagai PDF' }), EZ.isNative ? null : rb('Cetak', 'print', () => EZ.DocExport.print(E))),
        rgroup('Buka', rb('Buka Word', 'upload', () => importDocx())),
      ] },
    ], 'Tulis', () => { docFontSel.value = S.font; docSizeSel.value = S.fontSize; docLhSel.value = String(S.lineHeight); });
    const refreshRibbon = R.refresh;
    function updateToolbarState() {
      try { btnB.classList.toggle('on', document.queryCommandState('bold')); btnI.classList.toggle('on', document.queryCommandState('italic')); btnU.classList.toggle('on', document.queryCommandState('underline')); } catch (e) { /* */ }
      const r = curRange(); if (!r) return;
      const n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode; if (!n || !n.isConnected) return;
      const cs = getComputedStyle(n); const f = EZ.fontFromStack(cs.fontFamily); if (f) fontSel.value = f.name;
      const pt = Math.round(parseFloat(cs.fontSize) * 0.75); if (EZ.SIZES.some(([s]) => s === pt)) sizeSel.value = pt;
    }
    const ribbon = R.el;

    async function importDocx(file) {
      if (!file) file = await EZ.pickFile('.docx'); if (!file) return;
      const done = EZ.loading('Membuka file Word...');
      try {
        const buf = await EZ.readFile(file);
        let r = null;
        if (window.DecompressionStream) { try { r = await EZ.DocxImport.parse(buf); } catch (e) { console.error(e); r = null; } }
        pushUndo();
        pagesBox.querySelectorAll('.page').forEach((x) => x.remove()); E.pages = [];
        if (r) {
          Object.assign(S, r.settings);
          Object.assign(S.footer, r.footer); Object.assign(S.header, r.header);
          const objs = r.pages.map((pg, i) => { const p = insertPage(i, i > 0 && pg.hard, pg.html); return p; });
          applyStyles();
          if (document.fonts && document.fonts.ready) await document.fonts.ready;
          await new Promise((res) => requestAnimationFrame(res));
          EZ.DocxImport.layoutTabs(pagesBox);
          // gambar: tunggu dimuat agar tinggi benar
          await Promise.all(Array.from(pagesBox.querySelectorAll('img')).map((im) => (im.complete ? 0 : new Promise((res) => { im.onload = im.onerror = res; }))));
          reflow(true);
          const rp = r.footer.romanUntilPage != null ? objs[r.footer.romanUntilPage] : null;
          S.footer.roman = rp ? Math.max(0, E.pages.indexOf(rp)) : 0;
          delete S.footer.romanUntilPage;
        } else {
          const res = await window.mammoth.convertToHtml({ arrayBuffer: buf }, { convertImage: window.mammoth.images.imgElement((im) => im.read('base64').then((b) => ({ src: 'data:' + im.contentType + ';base64,' + b }))) });
          insertPage(0, false, EZ.Doc.sanitize(res.value) || '<p><br></p>');
        }
        ctx.setTitle(file.name.replace(/\.docx$/i, ''));
        applyStyles(); reflow(true); afterLayout(); R.refresh(); fitZoom(); markDirty();
        EZ.toast('File Word dibuka', 'ok');
      } catch (e) { console.error(e); EZ.toast('Gagal membuka file: ' + e.message, 'err'); }
      done();
    }
    E.importDocx = importDocx;
    E.importHtml = (html) => { pagesBox.querySelectorAll('.page').forEach((x) => x.remove()); E.pages = []; insertPage(0, false, EZ.Doc.sanitize(html) || '<p><br></p>'); reflow(true); markDirty(); };

    // ---------- zoom ----------
    function setZoom(z) { E.zoom = Math.max(0.3, Math.min(3, Math.round(z * 1000) / 1000)); pagesBox.style.zoom = E.zoom; zoomLbl.textContent = Math.round(E.zoom * 100) + '%'; }
    EZ.pinchZoom(area, { get: () => E.zoom, set: setZoom, min: 0.3, max: 3 });
    function fitZoom() { const w = area.clientWidth - 24; const pw = pageDims().w * CM + 24 + (window.innerWidth > 820 ? 100 : 0); setZoom(Math.min(1.1, w / pw)); }
    window.addEventListener('resize', EZ.debounce(fitZoom, 200));

    // ---------- bangun ----------
    E.el = h('div', { class: 'editor' }, ribbon, h('div', { class: 'grid-area' }, area, status, zoomBox));
    E.area = area; E.pagesBox = pagesBox; E.settings = S; E.reflow = reflow; E.afterLayout = afterLayout;
    E.destroy = () => { document.removeEventListener('selectionchange', onSelChange); };
    E.flush = () => { if (EZ.License.canSave()) return EZ.store.put(E.serialize()); };
    refreshRibbon();
    (data.pages && data.pages.length ? data.pages : [{ hard: false, html: '<p><br></p>' }]).forEach((pp, i) => { const p = insertPage(i, pp.hard, pp.html); p.auto = !!pp.auto; });
    applyStyles();
    document.execCommand('defaultParagraphSeparator', false, 'p');
    E.init = () => {
      fitZoom();
      // tunggu font dimuat agar ukuran teks akurat
      (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { reflow(true); updateToc(false); lastSnap = snapshot(); dirty = false; });
      reflow(true); afterLayout();
      lastSnap = snapshot();
    };
    return E;
  };
})();
