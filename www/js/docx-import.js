/* EZWOXELF — pembaca file Word (.docx) yang mempertahankan tampilan asli:
   rata teks, spasi, inden, tab, huruf, ukuran, warna, tabel, gambar (ukuran asli),
   pemisah halaman, penomoran/poin, ukuran kertas & margin, nomor halaman. */
(function () {
  const DI = (EZ.DocxImport = {});
  const TW_PT = 1 / 20, EMU_PX = 1 / 9525;

  // ---------- ZIP ----------
  async function inflateRaw(u8) {
    const ds = new DecompressionStream('deflate-raw');
    const out = new Response(new Blob([u8]).stream().pipeThrough(ds));
    return new Uint8Array(await out.arrayBuffer());
  }
  async function unzip(buf) {
    const u8 = new Uint8Array(buf), dv = new DataView(buf);
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('Bukan file .docx yang valid');
    const n = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true);
    const files = {}; const dec = new TextDecoder();
    for (let k = 0; k < n; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
      const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const name = dec.decode(u8.subarray(p + 46, p + 46 + nl));
      files[name] = { method, csize, off };
      p += 46 + nl + xl + cl;
    }
    return {
      has: (name) => !!files[name],
      async bytes(name) {
        const f = files[name]; if (!f) return null;
        const lnl = dv.getUint16(f.off + 26, true), lxl = dv.getUint16(f.off + 28, true);
        const data = u8.subarray(f.off + 30 + lnl + lxl, f.off + 30 + lnl + lxl + f.csize);
        return f.method === 0 ? data.slice() : inflateRaw(data);
      },
      async text(name) { const b = await this.bytes(name); return b ? dec.decode(b) : null; },
    };
  }

  // ---------- XML ----------
  const xml = (t) => (t ? new DOMParser().parseFromString(t, 'application/xml') : null);
  const kids = (el, name) => (el ? Array.from(el.children).filter((c) => !name || c.localName === name) : []);
  const kid = (el, name) => (el ? Array.from(el.children).find((c) => c.localName === name) || null : null);
  const at = (el, name) => { if (!el) return null; for (const a of el.attributes) if (a.localName === name) return a.value; return null; };
  const onOff = (el) => { if (!el) return undefined; const v = at(el, 'val'); return !(v === '0' || v === 'false' || v === 'none'); };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const desc = (el, name) => (el ? Array.from(el.getElementsByTagName('*')).filter((c) => c.localName === name) : []);

  // ---------- properti ----------
  function parsePPr(pPr) {
    const o = {}; if (!pPr) return o;
    const jc = at(kid(pPr, 'jc'), 'val'); if (jc) o.align = { center: 'center', right: 'right', end: 'right', both: 'justify', distribute: 'justify', left: 'left', start: 'left' }[jc] || 'left';
    const ind = kid(pPr, 'ind');
    if (ind) {
      const l = at(ind, 'left') ?? at(ind, 'start'), r = at(ind, 'right') ?? at(ind, 'end'), f = at(ind, 'firstLine'), hg = at(ind, 'hanging');
      if (l != null) o.indL = +l * TW_PT; if (r != null) o.indR = +r * TW_PT;
      if (hg != null) o.first = -hg * TW_PT; else if (f != null) o.first = +f * TW_PT;
    }
    const sp = kid(pPr, 'spacing');
    if (sp) {
      if (at(sp, 'before') != null && at(sp, 'beforeAutospacing') !== '1') o.before = +at(sp, 'before') * TW_PT;
      if (at(sp, 'after') != null && at(sp, 'afterAutospacing') !== '1') o.after = +at(sp, 'after') * TW_PT;
      if (at(sp, 'line') != null) { o.line = +at(sp, 'line'); o.lineRule = at(sp, 'lineRule') || 'auto'; }
    }
    if (kid(pPr, 'pageBreakBefore')) o.pageBreakBefore = onOff(kid(pPr, 'pageBreakBefore'));
    if (kid(pPr, 'contextualSpacing')) o.ctxSpacing = onOff(kid(pPr, 'contextualSpacing'));
    const ol = at(kid(pPr, 'outlineLvl'), 'val'); if (ol != null) o.outline = +ol;
    const np = kid(pPr, 'numPr');
    if (np) { const id = at(kid(np, 'numId'), 'val'); if (id != null) o.numId = id; const lv = at(kid(np, 'ilvl'), 'val'); if (lv != null) o.ilvl = +lv; }
    const tabs = kid(pPr, 'tabs');
    if (tabs) o.tabs = kids(tabs, 'tab').map((t) => ({ val: at(t, 'val'), pos: +(at(t, 'pos') || 0) * TW_PT, leader: at(t, 'leader') }));
    const shd = at(kid(pPr, 'shd'), 'fill'); if (shd && shd !== 'auto') o.shade = '#' + shd;
    return o;
  }
  const HL = { yellow: '#ffff00', green: '#00ff00', cyan: '#00ffff', magenta: '#ff00ff', blue: '#0000ff', red: '#ff0000', darkBlue: '#000080', darkCyan: '#008080', darkGreen: '#008000', darkMagenta: '#800080', darkRed: '#800000', darkYellow: '#808000', darkGray: '#808080', lightGray: '#c0c0c0', black: '#000000', white: '#ffffff' };
  function parseRPr(rPr, theme) {
    const o = {}; if (!rPr) return o;
    for (const [k, n] of [['b', 'b'], ['i', 'i'], ['strike', 'strike'], ['caps', 'caps'], ['smallCaps', 'smallCaps'], ['vanish', 'hidden']]) { const e = kid(rPr, k); if (e) o[n] = onOff(e); }
    const u = kid(rPr, 'u'); if (u) o.u = at(u, 'val') !== 'none';
    const sz = at(kid(rPr, 'sz'), 'val'); if (sz) o.sz = +sz / 2;
    const c = at(kid(rPr, 'color'), 'val'); if (c && c !== 'auto') o.color = '#' + c;
    const hl = at(kid(rPr, 'highlight'), 'val'); if (hl && HL[hl]) o.bg = HL[hl];
    const shd = at(kid(rPr, 'shd'), 'fill'); if (shd && shd !== 'auto' && !o.bg) o.bg = '#' + shd;
    const va = at(kid(rPr, 'vertAlign'), 'val'); if (va === 'superscript' || va === 'subscript') o.va = va === 'superscript' ? 'super' : 'sub';
    const f = kid(rPr, 'rFonts');
    if (f) {
      let name = at(f, 'ascii') || at(f, 'hAnsi');
      const th = at(f, 'asciiTheme') || at(f, 'hAnsiTheme');
      if (!name && th) name = /major/i.test(th) ? theme.major : theme.minor;
      if (name) o.font = name;
    }
    return o;
  }

  // ---------- gaya (styles.xml) ----------
  function loadStyles(doc, theme) {
    const S = { byId: {}, defP: {}, defR: {}, defaultPara: null, defaultTable: null };
    if (!doc) return S;
    const dd = desc(doc, 'docDefaults')[0];
    if (dd) { S.defR = parseRPr(kid(kid(dd, 'rPrDefault'), 'rPr'), theme); S.defP = parsePPr(kid(kid(dd, 'pPrDefault'), 'pPr')); }
    for (const st of desc(doc, 'style')) {
      const id = at(st, 'styleId'); const type = at(st, 'type');
      const tblPr = kid(st, 'tblPr');
      S.byId[id] = { id, type, name: (at(kid(st, 'name'), 'val') || '').toLowerCase(), basedOn: at(kid(st, 'basedOn'), 'val'), p: parsePPr(kid(st, 'pPr')), r: parseRPr(kid(st, 'rPr'), theme), borders: tblPr ? tblBorders(tblPr) : null };
      if (at(st, 'default') === '1' && type === 'paragraph') S.defaultPara = id;
      if (at(st, 'default') === '1' && type === 'table') S.defaultTable = id;
    }
    return S;
  }
  function chain(S, id, seen = new Set()) {
    const s = S.byId[id]; if (!s || seen.has(id)) return [];
    seen.add(id); return chain(S, s.basedOn, seen).concat([s]);
  }
  const merge = (...os) => Object.assign({}, ...os.filter(Boolean));

  // ---------- penomoran ----------
  function loadNumbering(doc) {
    const N = { abs: {}, num: {} };
    if (!doc) return N;
    for (const a of desc(doc, 'abstractNum')) {
      const lv = {};
      for (const l of kids(a, 'lvl')) lv[+at(l, 'ilvl')] = { fmt: at(kid(l, 'numFmt'), 'val') || 'decimal', text: at(kid(l, 'lvlText'), 'val') ?? '', start: +(at(kid(l, 'start'), 'val') || 1), p: parsePPr(kid(l, 'pPr')), r: parseRPr(kid(l, 'rPr'), {}), suff: at(kid(l, 'suff'), 'val') || 'tab' };
      N.abs[at(a, 'abstractNumId')] = lv;
    }
    for (const n of kids(doc.documentElement, 'num')) {
      const ov = {};
      for (const o of kids(n, 'lvlOverride')) { const so = at(kid(o, 'startOverride'), 'val'); if (so != null) ov[+at(o, 'ilvl')] = +so; }
      N.num[at(n, 'numId')] = { abs: at(kid(n, 'abstractNumId'), 'val'), ov };
    }
    return N;
  }
  const ROM = (n) => EZ.roman(n);
  const LET = (n) => { let s = ''; while (n > 0) { n--; s = String.fromCharCode(97 + (n % 26)) + s; n = Math.floor(n / 26); } return s; };
  function fmtNum(n, fmt) {
    switch (fmt) {
      case 'lowerLetter': return LET(n); case 'upperLetter': return LET(n).toUpperCase();
      case 'lowerRoman': return ROM(n); case 'upperRoman': return ROM(n).toUpperCase();
      case 'decimalZero': return (n < 10 ? '0' : '') + n; case 'none': return '';
      default: return String(n);
    }
  }
  const BULLETS = { '': '•', '': '▪', '': '➢', '': '❖', '': '✓', '': '◦', o: '◦', '': '■', '': '➔', '': '▸', '': '●', '': '◆' };

  // ---------- tabel ----------
  function tblBorders(tblPr) {
    const b = kid(tblPr, 'tblBorders'); if (!b) return null;
    const vis = (n) => { const e = kid(b, n); if (!e) return null; const v = at(e, 'val'); return !(v === 'none' || v === 'nil'); };
    const r = {}; for (const n of ['top', 'bottom', 'left', 'right', 'insideH', 'insideV']) r[n] = vis(n);
    return r;
  }

  // ---------- utama ----------
  DI.parse = async function (buf) {
    const z = await unzip(buf);
    const rels = {};
    const rx = xml(await z.text('word/_rels/document.xml.rels'));
    if (rx) for (const r of desc(rx, 'Relationship')) rels[r.getAttribute('Id')] = { target: r.getAttribute('Target'), mode: r.getAttribute('TargetMode') };
    const theme = { minor: 'Calibri', major: 'Calibri Light' };
    const tx = xml(await z.text('word/theme/theme1.xml'));
    if (tx) { const mi = desc(tx, 'minorFont')[0], ma = desc(tx, 'majorFont')[0]; if (mi) theme.minor = at(kid(mi, 'latin'), 'typeface') || theme.minor; if (ma) theme.major = at(kid(ma, 'latin'), 'typeface') || theme.major; }
    const ST = loadStyles(xml(await z.text('word/styles.xml')), theme);
    const NUM = loadNumbering(xml(await z.text('word/numbering.xml')));
    const doc = xml(await z.text('word/document.xml'));
    if (!doc) throw new Error('Isi dokumen tidak ditemukan');
    const body = desc(doc, 'body')[0];

    const baseR = merge({ font: theme.minor, sz: 10 }, ST.defR);
    const baseP = merge({ line: 240, lineRule: 'auto', before: 0, after: 0 }, ST.defP);
    const normal = ST.defaultPara ? chain(ST, ST.defaultPara) : [];
    const defFont = (normal.reduce((a, s) => merge(a, s.r), baseR)).font;
    const defSize = (normal.reduce((a, s) => merge(a, s.r), baseR)).sz;

    const imgCache = {};
    async function imgSrc(rid) {
      const r = rels[rid]; if (!r || r.mode === 'External') return null;
      const path = 'word/' + r.target.replace(/^\/?word\//, '').replace(/^\.\//, '');
      if (imgCache[path] !== undefined) return imgCache[path];
      const ext = path.split('.').pop().toLowerCase();
      const mime = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', bmp: 'image/bmp', webp: 'image/webp', svg: 'image/svg+xml' }[ext];
      const b = mime ? await z.bytes(path) : null;
      return (imgCache[path] = b ? 'data:' + mime + ';base64,' + EZ.bytesToB64(b) : null);
    }

    const counters = {};
    function numLabel(numId, ilvl) {
      const n = NUM.num[numId]; if (!n || numId === '0') return null;
      const A = NUM.abs[n.abs]; if (!A || !A[ilvl]) return null;
      const key = n.abs;
      const c = (counters[key] = counters[key] || {});
      const L = A[ilvl];
      if (c.__num !== numId && n.ov[ilvl] != null) { c[ilvl] = n.ov[ilvl] - 1; }
      c.__num = numId;
      c[ilvl] = (c[ilvl] == null ? (n.ov[ilvl] ?? L.start) - 1 : c[ilvl]) + 1;
      for (let d = ilvl + 1; d < 9; d++) delete c[d];
      let text;
      if (L.fmt === 'bullet') { const ch = L.text || '•'; text = BULLETS[ch] || (ch.charCodeAt(0) >= 0xf000 ? '•' : ch); }
      else text = L.text.replace(/%(\d)/g, (m, d) => { const lv = +d - 1; const LL = A[lv] || L; const v = c[lv] ?? LL.start; return fmtNum(v, lv === ilvl ? L.fmt : LL.fmt); });
      return { text, p: L.p, r: L.r, suff: L.suff, bullet: L.fmt === 'bullet' };
    }

    const pages = [{ hard: false, html: '' }];
    const sections = [];
    let footRefs = null;
    const out = (html) => { pages[pages.length - 1].html += html; };
    const newPage = (extra) => { pages.push(Object.assign({ hard: true, html: '' }, extra)); };
    let headingsFound = false;

    function cssRun(r) {
      const st = [];
      if (r.font && r.font !== defFont) st.push(`font-family:${fontCss(r.font)}`);
      if (r.sz && Math.abs(r.sz - defSize) > 0.01) st.push(`font-size:${r.sz}pt`);
      if (r.b) st.push('font-weight:bold'); if (r.i) st.push('font-style:italic');
      const deco = [r.u ? 'underline' : '', r.strike ? 'line-through' : ''].filter(Boolean).join(' '); if (deco) st.push('text-decoration:' + deco);
      if (r.color && r.color.toLowerCase() !== '#000000') st.push('color:' + r.color);
      if (r.bg) st.push('background:' + r.bg);
      if (r.caps) st.push('text-transform:uppercase'); else if (r.smallCaps) st.push('font-variant:small-caps');
      if (r.va) st.push(`vertical-align:${r.va};font-size:${(r.sz || defSize) * 0.65}pt`);
      return st.join(';');
    }
    function fontCss(name) {
      const f = EZ.fontByName(name);
      return f ? f.css.replace(/"/g, "'") : `'${name.replace(/'/g, '')}',${(EZ.fontByName(defFont) || EZ.FONTS[0]).css.replace(/"/g, "'")}`;
    }
    const span = (text, r) => { if (!text) return ''; const c = cssRun(r); const t = esc(text); return c ? `<span style="${c}">${t}</span>` : t; };

    // isi satu paragraf -> potongan html (dipisah oleh pemisah halaman)
    async function runsHtml(p, pStyleR, ctx) {
      const parts = []; let cur = ''; const extra = [];
      async function walk(node, rCtx) {
        for (const ch of Array.from(node.children)) {
          const ln = ch.localName;
          if (ln === 'r') {
            const cs = at(kid(kid(ch, 'rPr'), 'rStyle'), 'val');
            const r = merge(rCtx, ...chain(ST, cs).map((s) => s.r), parseRPr(kid(ch, 'rPr'), theme));
            if (r.hidden) continue;
            for (const e of Array.from(ch.children)) {
              const n = e.localName;
              if (n === 't') cur += span(e.textContent, r);
              else if (n === 'tab') { cur += `<span class="ez-tab" contenteditable="false" style="${cssRun(r)}">​</span>`; ctx.tabs++; }
              else if (n === 'br') { const ty = at(e, 'type'); if (ty === 'page') { parts.push(cur); cur = ''; parts.push(null); } else cur += '<br>'; }
              else if (n === 'cr') cur += '<br>';
              else if (n === 'sym') { const c = parseInt(at(e, 'char') || '0', 16); cur += span(BULLETS[String.fromCharCode(c)] || String.fromCharCode(c >= 0xf000 ? c - 0xf000 : c), r); }
              else if (n === 'noBreakHyphen') cur += span('-', r);
              else if (n === 'drawing' || n === 'pict' || n === 'object') {
                for (const tb of desc(e, 'txbxContent')) extra.push(tb);
                const blip = desc(e, 'blip')[0]; const vimg = desc(e, 'imagedata')[0];
                const rid = blip ? at(blip, 'embed') : vimg ? at(vimg, 'id') : null;
                if (rid && !desc(e, 'txbxContent').length) {
                  const src = await imgSrc(rid);
                  const ext = desc(e, 'extent')[0];
                  let w = ext ? +at(ext, 'cx') * EMU_PX : 0, hh = ext ? +at(ext, 'cy') * EMU_PX : 0;
                  if (!w && vimg) { const shp = vimg.parentElement; const m = /width:([\d.]+)pt.*height:([\d.]+)pt/.exec(shp.getAttribute('style') || ''); if (m) { w = +m[1] / 0.75; hh = +m[2] / 0.75; } }
                  if (src) cur += `<img src="${src}" style="width:${Math.round(w) || 200}px;height:auto" data-h="${Math.round(hh)}">`;
                }
              } else if (n === 'lastRenderedPageBreak' || n === 'rPr' || n === 'instrText' || n === 'fldChar') { /* abaikan */ }
            }
          } else if (ln === 'hyperlink' || ln === 'smartTag' || ln === 'sdt' || ln === 'sdtContent' || ln === 'ins' || ln === 'fldSimple' || ln === 'customXml') await walk(ch, rCtx);
        }
      }
      await walk(p, pStyleR);
      parts.push(cur);
      return { parts, extra };
    }

    let prevStyle = null;
    async function paragraph(p, inCell) {
      const pPrEl = kid(p, 'pPr');
      const sid = at(kid(pPrEl, 'pStyle'), 'val') || ST.defaultPara;
      const sc = chain(ST, sid);
      let pp = merge(baseP, ...sc.map((s) => s.p));
      const direct = parsePPr(pPrEl);
      // nomor/poin
      const numId = direct.numId ?? pp.numId, ilvl = direct.ilvl ?? pp.ilvl ?? 0;
      const lab = numId != null ? numLabel(numId, ilvl) : null;
      if (lab) pp = merge(pp, lab.p);
      pp = merge(pp, direct);
      const rBase = merge(baseR, ...sc.map((s) => s.r));
      const markR = merge(rBase, parseRPr(kid(pPrEl, 'rPr'), theme));
      // judul
      const sname = sc.length ? sc[sc.length - 1].name : '';
      let lvl = 0; const m = /^heading (\d)/.exec(sname); if (m) lvl = +m[1]; else if (pp.outline != null && pp.outline < 9) lvl = pp.outline + 1;
      if (inCell) lvl = 0;
      const tag = lvl ? 'h' + Math.min(3, lvl) : 'p';
      if (lvl) headingsFound = true;
      const ctx = { tabs: 0 };
      const { parts, extra } = await runsHtml(p, rBase, ctx);
      // css paragraf
      const st = [];
      st.push('text-align:' + (pp.align || 'left'));
      const indL = pp.indL || 0, first = pp.first || 0;
      if (indL) st.push(`padding-left:${indL}pt`); if (pp.indR) st.push(`padding-right:${pp.indR}pt`);
      st.push(`text-indent:${first}pt`);
      let before = pp.before || 0, after = pp.after || 0;
      if (pp.ctxSpacing && prevStyle === sid) before = 0;
      st.push(`margin:${before}pt 0 ${after}pt`);
      if (pp.lineRule === 'exact' || pp.lineRule === 'atLeast') st.push(`line-height:${pp.line * TW_PT}pt`);
      else st.push(`line-height:${+((pp.line || 240) / 240 * EZ.Doc.WL).toFixed(3)}`);
      if (markR.sz && Math.abs(markR.sz - defSize) > 0.01) st.push(`font-size:${markR.sz}pt`);
      if (markR.font && markR.font !== defFont) st.push(`font-family:${fontCss(markR.font)}`);
      if (lvl) st.push('text-transform:none', 'font-weight:normal');
      if (pp.shade) st.push('background:' + pp.shade);
      prevStyle = sid;
      const attrs = [`style="${st.join(';')}"`];
      if (lvl) attrs.push('data-nonum=""');
      if (ctx.tabs || lab) attrs.push(`data-tabs='${JSON.stringify(pp.tabs || []).replace(/'/g, '&#39;')}'`);
      let label = '';
      if (lab) {
        const lr = merge(rBase, lab.r); delete lr.u;
        label = span(lab.text, lr) + (lab.suff === 'space' ? ' ' : lab.suff === 'nothing' ? '' : `<span class="ez-tab" contenteditable="false">​</span>`);
      }
      if (pp.pageBreakBefore && !inCell) { if (pages[pages.length - 1].html) newPage(); }
      let html = '';
      parts.forEach((part, i) => {
        if (part === null) { if (inCell) return; if (html) out(html); html = ''; newPage(); return; }
        const isFirst = i === 0;
        const content = (isFirst ? label : '') + part;
        const empty = !content.replace(/<span[^>]*>​<\/span>|<br>/g, '').replace(/<[^>]+>/g, '').trim() && !/<img/.test(content);
        if (!isFirst && empty && parts.length > 1 && i === parts.length - 1) return; // sisa kosong setelah page break
        html += `<${tag} ${attrs.join(' ')}>${content || '<br>'}${/<br>$/.test(content) ? '<br>' : ''}</${tag}>`;
      });
      for (const tb of extra) for (const c of kids(tb)) html += await block(c, inCell, true);
      return html;
    }

    async function table(t) {
      const tblPr = kid(t, 'tblPr');
      const tsid = at(kid(tblPr, 'tblStyle'), 'val') || ST.defaultTable;
      let borders = null; for (const s of chain(ST, tsid)) if (s.borders) borders = s.borders;
      const direct = tblPr ? tblBorders(tblPr) : null; if (direct) borders = Object.assign({}, borders, direct);
      const noBorder = !borders || !Object.values(borders).some(Boolean);
      const grid = kids(kid(t, 'tblGrid'), 'gridCol').map((g) => +(at(g, 'w') || 0));
      const total = grid.reduce((a, b) => a + b, 0) || 1;
      const tw = kid(tblPr, 'tblW'); let wcss = '';
      if (tw && at(tw, 'type') === 'pct') wcss = `width:${Math.min(100, +at(tw, 'w') / 50)}%`;
      else wcss = `width:${Math.round(total * TW_PT / 0.75)}px;max-width:100%`;
      const jc = at(kid(tblPr, 'jc'), 'val');
      const rows = kids(t, 'tr');
      // rowspan dari vMerge
      const cellsGrid = rows.map((tr) => { let gi = 0; return kids(tr, 'tc').map((tc) => { const pr = kid(tc, 'tcPr'); const span = +(at(kid(pr, 'gridSpan'), 'val') || 1); const vm = kid(pr, 'vMerge'); const o = { tc, gi, span, vm: vm ? at(vm, 'val') || 'continue' : null, rowspan: 1 }; gi += span; return o; }); });
      cellsGrid.forEach((row, ri) => row.forEach((c) => {
        if (c.vm === 'restart') { let k = ri + 1; while (k < cellsGrid.length) { const below = cellsGrid[k].find((x) => x.gi === c.gi); if (below && below.vm === 'continue') { c.rowspan++; below.skip = true; k++; } else break; } }
      }));
      let html = `<table class="ez-table${noBorder ? ' t-none' : ''}" style="${wcss}${jc === 'center' ? ';margin-left:auto;margin-right:auto' : ''}"><tbody>`;
      for (const row of cellsGrid) {
        html += '<tr>';
        for (const c of row) {
          if (c.skip || c.vm === 'continue') continue;
          const pr = kid(c.tc, 'tcPr');
          const fill = at(kid(pr, 'shd'), 'fill');
          const va = at(kid(pr, 'vAlign'), 'val');
          const w = grid.slice(c.gi, c.gi + c.span).reduce((a, b) => a + b, 0);
          const st = [`width:${(w / total * 100).toFixed(2)}%`];
          if (fill && fill !== 'auto' && fill.toUpperCase() !== 'FFFFFF') st.push('background:#' + fill);
          if (va === 'center') st.push('vertical-align:middle'); else if (va === 'bottom') st.push('vertical-align:bottom');
          let inner = ''; for (const b of kids(c.tc)) inner += await block(b, true);
          html += `<td${c.span > 1 ? ` colspan="${c.span}"` : ''}${c.rowspan > 1 ? ` rowspan="${c.rowspan}"` : ''} style="${st.join(';')}">${inner || '<p><br></p>'}</td>`;
        }
        html += '</tr>';
      }
      return html + '</tbody></table>';
    }

    async function block(el, inCell, nested) {
      const ln = el.localName;
      if (ln === 'p') {
        const h = await paragraph(el, inCell);
        const sp = kid(kid(el, 'pPr'), 'sectPr');
        if (sp && !inCell && !nested) { if (h) out(h); sectionEnd(sp); return ''; }
        return h;
      }
      if (ln === 'tbl') return table(el);
      if (ln === 'sdt') { let h = ''; for (const c of kids(kid(el, 'sdtContent'))) h += await block(c, inCell, nested); return h; }
      if (ln === 'customXml') { let h = ''; for (const c of kids(el)) h += await block(c, inCell, nested); return h; }
      return '';
    }
    function sectionInfo(sp) {
      const pg = kid(sp, 'pgSz'), mar = kid(sp, 'pgMar'), num = kid(sp, 'pgNumType');
      return {
        w: pg ? +at(pg, 'w') : 11906, h: pg ? +at(pg, 'h') : 16838, orient: at(pg, 'orient'),
        mar: mar ? { t: +at(mar, 'top'), b: +at(mar, 'bottom'), l: +(at(mar, 'left') ?? at(mar, 'start')), r: +(at(mar, 'right') ?? at(mar, 'end')) } : null,
        fmt: num ? at(num, 'fmt') : null, start: num && at(num, 'start') != null ? +at(num, 'start') : null,
        titlePg: !!kid(sp, 'titlePg') && onOff(kid(sp, 'titlePg')), type: at(kid(sp, 'type'), 'val') || 'nextPage',
        footers: kids(sp, 'footerReference').map((f) => ({ type: at(f, 'type'), id: at(f, 'id') })),
        headers: kids(sp, 'headerReference').map((f) => ({ type: at(f, 'type'), id: at(f, 'id') })),
      };
    }
    function sectionEnd(sp) {
      const info = sectionInfo(sp); info.pageIdx = sections.length ? sections[sections.length - 1].endPage + 1 : 0;
      info.endPage = pages.length - 1; sections.push(info);
      if (info.type !== 'continuous') newPage({ secStart: true });
      else newPage({ secStart: true });
    }

    for (const el of kids(body)) {
      if (el.localName === 'sectPr') { const info = sectionInfo(el); info.pageIdx = sections.length ? sections[sections.length - 1].endPage + 1 : 0; info.endPage = pages.length - 1; sections.push(info); continue; }
      const h = await block(el, false); if (h) out(h);
    }
    // buang halaman kosong di akhir
    while (pages.length > 1 && !pages[pages.length - 1].html.trim()) pages.pop();
    pages.forEach((p) => { if (!p.html.trim()) p.html = '<p><br></p>'; });

    // pengaturan halaman dari bagian terakhir (isi utama)
    const main = sections[sections.length - 1] || { w: 11906, h: 16838, mar: null, footers: [], headers: [] };
    const cm = (tw) => Math.round((tw / 567) * 100) / 100;
    const W = Math.min(main.w, main.h), Hh = Math.max(main.w, main.h);
    const SZ = { A4: [11906, 16838], F4: [12189, 18709], Letter: [12240, 15840], Legal: [12240, 20160], A5: [8391, 11906] };
    let size = 'A4', best = 1e9; for (const [k, [w, hh]] of Object.entries(SZ)) { const d = Math.abs(w - W) + Math.abs(hh - Hh); if (d < best) { best = d; size = k; } }
    const settings = {
      size, orient: main.w > main.h ? 'landscape' : 'portrait',
      margin: main.mar ? { t: cm(Math.abs(main.mar.t)), b: cm(Math.abs(main.mar.b)), l: cm(main.mar.l), r: cm(main.mar.r) } : { t: 2.54, b: 2.54, l: 2.54, r: 2.54 },
      font: (EZ.fontByName(defFont) || {}).name || defFont, fontSize: defSize, lineHeight: 1, indent: false, justify: false, h1NewPage: false, numbering: 'angka',
    };
    // footer / header
    async function hfInfo(ref) {
      const r = ref && rels[ref.id]; if (!r) return null;
      const d = xml(await z.text('word/' + r.target.replace(/^\/?word\//, ''))); if (!d) return null;
      const hasPage = desc(d, 'instrText').some((x) => /\bPAGE\b/.test(x.textContent)) || desc(d, 'fldSimple').some((x) => /\bPAGE\b/.test(at(x, 'instr') || ''));
      let text = ''; let align = 'left'; let numAlign = 'center';
      for (const p of desc(d, 'p')) {
        const al = parsePPr(kid(p, 'pPr')).align || 'left';
        // teks di luar hasil field PAGE
        let inField = 0, isPage = false; let t = '';
        for (const e of desc(p, '*')) {
          if (e.localName === 'fldChar') { const ty = at(e, 'fldCharType'); if (ty === 'begin') { inField++; isPage = false; } else if (ty === 'end') { inField = Math.max(0, inField - 1); isPage = false; } }
          else if (e.localName === 'instrText' && /\bPAGE\b/.test(e.textContent)) { isPage = true; numAlign = al; }
          else if (e.localName === 'fldSimple' && /\bPAGE\b/.test(at(e, 'instr') || '')) numAlign = al;
          else if (e.localName === 't' && !(inField && isPage) && !(e.closest && e.parentElement && e.parentElement.parentElement && e.parentElement.parentElement.localName === 'fldSimple')) t += e.textContent;
        }
        if (t.trim()) { text += (text ? ' ' : '') + t.trim(); align = al; }
      }
      return { hasPage, text, align, numAlign };
    }
    const pick = (list) => list.find((f) => f.type === 'default') || list[0];
    const fi = await hfInfo(pick(main.footers || []));
    const hi = await hfInfo(pick(main.headers || []));
    const footer = { on: !!(fi && fi.text), text: fi ? fi.text : '', align: fi ? fi.align : 'center', pageNum: !!(fi && fi.hasPage) || !!(hi && hi.hasPage), numAlign: fi && fi.hasPage ? fi.numAlign : hi && hi.hasPage ? hi.numAlign : 'center', hideFirst: !!main.titlePg, roman: 0, start: main.start || 1, line: false };
    if (sections.length > 1 && /roman/i.test(sections[0].fmt || '')) footer.romanUntilPage = sections[1].pageIdx;
    const header = { on: !!(hi && hi.text), text: hi ? hi.text : '', align: hi ? hi.align : 'center', line: false };
    return { pages, settings, footer, header, headingsFound };
  };

  // ---------- tata letak tab (dijalankan setelah isi tampil) ----------
  DI.layoutTabs = function (root) {
    const paras = root.querySelectorAll('[data-tabs]');
    for (const p of paras) {
      let stops = []; try { stops = JSON.parse(p.getAttribute('data-tabs')) || []; } catch (e) { /* */ }
      stops = stops.filter((s) => s.val !== 'clear').sort((a, b) => a.pos - b.pos);
      const tabs = p.querySelectorAll('.ez-tab'); if (!tabs.length) continue;
      const pr = p.getBoundingClientRect(); const scale = pr.width / (p.offsetWidth || 1) || 1;
      const ptOf = (px) => (px / scale) * 0.75;
      const fs = parseFloat(getComputedStyle(p).fontSize) || 16;
      tabs.forEach((t) => { t.style.width = '0px'; });
      tabs.forEach((t, i) => {
        const x = ptOf(t.getBoundingClientRect().left - pr.left);
        const indL = parseFloat(getComputedStyle(p).paddingLeft) * 0.75 || 0;
        let stop = stops.find((s) => s.pos > x + 0.5);
        if (!stop) { const d = 36; const nx = Math.max(indL > x + 0.5 ? indL : 0, (Math.floor(x / d) + 1) * d); stop = { pos: nx, val: 'left' }; }
        const pcs = getComputedStyle(p); const right = ptOf(pr.width) - (parseFloat(pcs.paddingRight) || 0) * 0.75 - 1;
        let w = Math.min(stop.pos, right) - x;
        if (stop.val === 'right' || stop.val === 'end' || stop.val === 'center' || stop.val === 'decimal') {
          const r = document.createRange(); r.setStartAfter(t);
          const next = tabs[i + 1]; if (next) r.setEndBefore(next); else r.setEnd(p, p.childNodes.length);
          const rects = Array.from(r.getClientRects()); const segW = rects.length ? ptOf(rects[rects.length - 1].right - rects[0].left) : 0;
          w -= stop.val === 'center' ? segW / 2 : segW;
        }
        w = Math.max(w, 1.5);
        t.style.width = (w / 0.75).toFixed(1) + 'px';
        t.classList.toggle('ld-dot', stop.leader === 'dot' || stop.leader === 'middleDot');
        t.classList.toggle('ld-line', stop.leader === 'underscore' || stop.leader === 'hyphen');
      });
      void fs;
    }
  };
})();
