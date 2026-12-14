/* EZWOXELF — Presentasi (pengganti PowerPoint): latar 1 klik, transisi & animasi keren, tombol navigasi */
(function () {
  const { h, icon, rb, rgroup } = EZ;
  const SW = 960, SH = 540;
  EZ.Slides = {};

  // ---------- tema, latar, transisi ----------
  const G = (a, ...c) => ({ type: 'grad', a, c });
  const GRADS = [G(135, '#667eea', '#764ba2'), G(135, '#f093fb', '#f5576c'), G(135, '#4facfe', '#00f2fe'), G(135, '#43e97b', '#38f9d7'), G(135, '#fa709a', '#fee140'), G(135, '#30cfd0', '#330867'), G(135, '#a8edea', '#fed6e3'), G(135, '#ff9a9e', '#fecfef'),
    G(135, '#0f2027', '#203a43', '#2c5364'), G(135, '#141e30', '#243b55'), G(135, '#ff512f', '#dd2476'), G(135, '#11998e', '#38ef7d'), G(135, '#fc4a1a', '#f7b733'), G(135, '#8e2de2', '#4a00e0'), G(160, '#000428', '#004e92'), G(135, '#f12711', '#f5af19'),
    G(135, '#e0eafc', '#cfdef3'), G(135, '#fdfcfb', '#e2d1c3'), G(180, '#2193b0', '#6dd5ed'), G(135, '#ee0979', '#ff6a00'), G(135, '#1e3c72', '#2a5298'), G(135, '#c33764', '#1d2671'), G(135, '#00b09b', '#96c93d'), G(135, '#232526', '#414345'),
    G(135, '#0f766e', '#14b8a6'), G(135, '#b91c1c', '#f97316'), G(135, '#1e1b4b', '#7c3aed', '#db2777'), G(90, '#fbc2eb', '#a6c1ee'), G(135, '#134e5e', '#71b280'), G(135, '#3a1c71', '#d76d77', '#ffaf7b')];
  const SOLIDS = ['#ffffff', '#f8fafc', '#fef9c3', '#fee2e2', '#dcfce7', '#dbeafe', '#ede9fe', '#ffedd5', '#0f172a', '#1e293b', '#111827', '#0f766e', '#1d4ed8', '#7c3aed', '#be123c', '#b45309', '#15803d', '#000000', '#334155', '#7f1d1d', '#1e3a8a', '#064e3b', '#4c1d95', '#831843'];
  const THEMES = [
    { n: 'Putih Bersih', bg: { type: 'color', v: '#ffffff' }, t: '#0f172a', b: '#334155', a: '#2563eb', f: 'Poppins' },
    { n: 'Biru Profesional', bg: G(135, '#1e3c72', '#2a5298'), t: '#ffffff', b: '#e0e7ff', a: '#fbbf24', f: 'Montserrat' },
    { n: 'Hijau Segar', bg: G(135, '#11998e', '#38ef7d'), t: '#ffffff', b: '#f0fdf4', a: '#fef08a', f: 'Poppins' },
    { n: 'Malam Elegan', bg: G(135, '#0f2027', '#203a43', '#2c5364'), t: '#ffffff', b: '#cbd5e1', a: '#38bdf8', f: 'Montserrat' },
    { n: 'Senja', bg: G(135, '#fa709a', '#fee140'), t: '#ffffff', b: '#fff7ed', a: '#7c2d12', f: 'Poppins' },
    { n: 'Ungu Modern', bg: G(135, '#8e2de2', '#4a00e0'), t: '#ffffff', b: '#ede9fe', a: '#f0abfc', f: 'Poppins' },
    { n: 'Krem Klasik', bg: G(135, '#fdfcfb', '#e2d1c3'), t: '#3f2d20', b: '#57534e', a: '#b45309', f: 'Lora' },
    { n: 'Merah Berani', bg: G(135, '#b91c1c', '#f97316'), t: '#ffffff', b: '#fff7ed', a: '#fde047', f: 'Montserrat' },
    { n: 'Teal EZW', bg: G(135, '#0f766e', '#14b8a6'), t: '#ffffff', b: '#f0fdfa', a: '#fde68a', f: 'Poppins' },
    { n: 'Gelap Minimal', bg: { type: 'color', v: '#111827' }, t: '#f9fafb', b: '#d1d5db', a: '#22d3ee', f: 'Poppins' },
    { n: 'Pastel', bg: G(90, '#fbc2eb', '#a6c1ee'), t: '#1e1b4b', b: '#312e81', a: '#be185d', f: 'Poppins' },
    { n: 'Laut Dalam', bg: G(160, '#000428', '#004e92'), t: '#ffffff', b: '#bae6fd', a: '#facc15', f: 'Montserrat' },
  ];
  const TRANS = [
    ['none', 'Tanpa'], ['fade', 'Pudar'], ['slideL', 'Geser Kiri'], ['slideU', 'Geser Atas'], ['zoomIn', 'Zoom Masuk'], ['zoomOut', 'Zoom Keluar'], ['flip', 'Balik 3D'], ['cube', 'Kubus 3D'], ['door', 'Pintu Terbuka'],
    ['circle', 'Lingkaran Muncul'], ['diamond', 'Berlian'], ['wipe', 'Usap'], ['split', 'Terbelah'], ['curtain', 'Tirai'], ['shutter', 'Rana'], ['blur', 'Kabur → Fokus'], ['spiral', 'Spiral'], ['drop', 'Jatuh Memantul'],
    ['swing', 'Ayun'], ['glitch', 'Glitch ⚡'], ['elastic', 'Elastis'], ['newspaper', 'Koran Berputar'], ['portal', 'Portal 🌀'], ['flipX', 'Balik Atas'], ['cards', 'Kartu Terbang'], ['zoomBlur', 'Zoom Kilat'], ['pixel', 'Kristal'],
  ];
  const ANIMS = [['none', 'Tanpa'], ['fadeUp', 'Muncul Naik'], ['pop', 'Pop'], ['slideL', 'Dari Kiri'], ['slideR', 'Dari Kanan'], ['zoom', 'Zoom'], ['bounce', 'Memantul'], ['rotateIn', 'Berputar'], ['blurIn', 'Kabur→Jelas'], ['type', 'Mengetik'], ['flipIn', 'Balik'], ['drop', 'Jatuh'], ['glow', 'Bersinar']];
  const CSS = `
  @keyframes tIn-fade{from{opacity:0}} @keyframes tOut-fade{to{opacity:0}}
  @keyframes tIn-slideL{from{transform:translateX(100%)}} @keyframes tOut-slideL{to{transform:translateX(-100%)}}
  @keyframes tIn-slideU{from{transform:translateY(100%)}} @keyframes tOut-slideU{to{transform:translateY(-100%)}}
  @keyframes tIn-zoomIn{from{transform:scale(.3);opacity:0}} @keyframes tOut-zoomIn{to{transform:scale(1.6);opacity:0}}
  @keyframes tIn-zoomOut{from{transform:scale(1.8);opacity:0}} @keyframes tOut-zoomOut{to{transform:scale(.4);opacity:0}}
  @keyframes tIn-flip{from{transform:rotateY(-90deg)}50%{transform:rotateY(-90deg)}} @keyframes tOut-flip{50%,to{transform:rotateY(90deg)}}
  @keyframes tIn-cube{from{transform:translateX(50%) rotateY(-90deg) translateX(50%);}} @keyframes tOut-cube{to{transform:translateX(-50%) rotateY(90deg) translateX(-50%)}}
  @keyframes tIn-door{from{transform:perspective(1200px) rotateY(-100deg);opacity:.2}} @keyframes tOut-door{to{opacity:.4;filter:brightness(.4)}}
  @keyframes tIn-circle{from{clip-path:circle(0% at 50% 50%)}to{clip-path:circle(75% at 50% 50%)}} @keyframes tOut-circle{to{filter:brightness(.6)}}
  @keyframes tIn-diamond{from{clip-path:polygon(50% 50%,50% 50%,50% 50%,50% 50%)}to{clip-path:polygon(50% -60%,160% 50%,50% 160%,-60% 50%)}} @keyframes tOut-diamond{to{opacity:.5}}
  @keyframes tIn-wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}} @keyframes tOut-wipe{to{opacity:.6}}
  @keyframes tIn-split{from{clip-path:inset(0 50% 0 50%)}to{clip-path:inset(0 0 0 0)}} @keyframes tOut-split{to{opacity:.5}}
  @keyframes tIn-curtain{from{clip-path:inset(50% 0 50% 0)}to{clip-path:inset(0 0 0 0)}} @keyframes tOut-curtain{to{transform:scale(.9);opacity:.5}}
  @keyframes tIn-shutter{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}} @keyframes tOut-shutter{to{opacity:.6}}
  @keyframes tIn-blur{from{filter:blur(30px);opacity:0;transform:scale(1.1)}} @keyframes tOut-blur{to{filter:blur(30px);opacity:0}}
  @keyframes tIn-spiral{from{transform:rotate(-540deg) scale(0);opacity:0}} @keyframes tOut-spiral{to{transform:rotate(540deg) scale(0);opacity:0}}
  @keyframes tIn-drop{0%{transform:translateY(-110%)}60%{transform:translateY(6%)}80%{transform:translateY(-3%)}100%{transform:none}} @keyframes tOut-drop{to{transform:translateY(30%);opacity:0}}
  @keyframes tIn-swing{from{transform:perspective(1200px) rotateX(-90deg);transform-origin:top}to{transform-origin:top}} @keyframes tOut-swing{to{transform:perspective(1200px) rotateX(70deg);opacity:0;transform-origin:bottom}}
  @keyframes tIn-glitch{0%{opacity:0;transform:translate(0)}10%{opacity:1;transform:translate(-20px,8px) skewX(20deg);filter:hue-rotate(90deg) saturate(3)}20%{transform:translate(18px,-6px) skewX(-15deg);filter:hue-rotate(-90deg)}30%{transform:translate(-10px,0);clip-path:inset(20% 0 30% 0)}45%{transform:translate(8px,4px);clip-path:inset(60% 0 5% 0)}60%{transform:translate(-4px,-2px);clip-path:inset(0 0 0 0);filter:none}100%{transform:none}} @keyframes tOut-glitch{30%{transform:translate(15px) skewX(-20deg);filter:hue-rotate(180deg)}to{opacity:0}}
  @keyframes tIn-elastic{0%{transform:scale(0)}50%{transform:scale(1.15)}70%{transform:scale(.92)}85%{transform:scale(1.04)}100%{transform:scale(1)}} @keyframes tOut-elastic{to{transform:scale(0);opacity:0}}
  @keyframes tIn-newspaper{from{transform:rotate(720deg) scale(0)}} @keyframes tOut-newspaper{to{opacity:0}}
  @keyframes tIn-portal{from{clip-path:circle(0% at 50% 50%);transform:rotate(-90deg) scale(1.4);filter:hue-rotate(120deg)}to{clip-path:circle(80% at 50% 50%)}} @keyframes tOut-portal{to{transform:scale(.5) rotate(90deg);opacity:0}}
  @keyframes tIn-flipX{from{transform:rotateX(90deg)}50%{transform:rotateX(90deg)}} @keyframes tOut-flipX{50%,to{transform:rotateX(-90deg)}}
  @keyframes tIn-cards{from{transform:translate(60%,40%) rotate(25deg) scale(.6);opacity:0}} @keyframes tOut-cards{to{transform:translate(-80%,-30%) rotate(-25deg) scale(.7);opacity:0}}
  @keyframes tIn-zoomBlur{from{transform:scale(3);filter:blur(20px);opacity:0}} @keyframes tOut-zoomBlur{to{transform:scale(.2);filter:blur(10px);opacity:0}}
  @keyframes tIn-pixel{0%{filter:blur(12px) contrast(3) saturate(3);opacity:0;transform:scale(1.05)}50%{filter:blur(4px) contrast(2);opacity:1}100%{filter:none}} @keyframes tOut-pixel{to{filter:blur(12px) contrast(3);opacity:0}}
  @keyframes a-fadeUp{from{opacity:0;transform:translateY(40px)}} @keyframes a-pop{0%{transform:scale(0)}70%{transform:scale(1.12)}100%{transform:scale(1)}}
  @keyframes a-slideL{from{opacity:0;transform:translateX(-300px)}} @keyframes a-slideR{from{opacity:0;transform:translateX(300px)}} @keyframes a-zoom{from{opacity:0;transform:scale(.2)}}
  @keyframes a-bounce{0%{transform:translateY(-400px);opacity:0}55%{transform:translateY(20px);opacity:1}75%{transform:translateY(-10px)}100%{transform:none}} @keyframes a-rotateIn{from{opacity:0;transform:rotate(-200deg) scale(.3)}}
  @keyframes a-blurIn{from{opacity:0;filter:blur(20px)}} @keyframes a-type{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}} @keyframes a-flipIn{from{transform:perspective(600px) rotateY(90deg);opacity:0}}
  @keyframes a-drop{0%{transform:translateY(-200px) rotate(-10deg);opacity:0}70%{transform:translateY(10px) rotate(3deg);opacity:1}100%{transform:none}} @keyframes a-glow{0%{opacity:0;filter:drop-shadow(0 0 0 #fff)}50%{opacity:1;filter:drop-shadow(0 0 25px #fff) brightness(1.6)}100%{filter:none}}
  .tr .demo i.play{animation-duration:.9s;animation-fill-mode:both}`;
  if (!document.getElementById('ez-slide-css')) document.head.appendChild(h('style', { id: 'ez-slide-css' }, CSS));

  const bgCss = (bg) => !bg ? '#fff' : bg.type === 'grad' ? `linear-gradient(${bg.a}deg, ${bg.c.join(', ')})` : bg.type === 'img' ? `center/cover no-repeat url("${bg.v}")` : bg.v;
  EZ.Slides.bgCss = bgCss;
  const tid = () => 'e' + EZ.uid();
  function layout(kind, th) {
    th = th || THEMES[0];
    const T = (x, y, w, hh, html, fs, extra = {}) => ({ id: tid(), t: 'text', x, y, w, h: hh, html, fs, color: th.t, font: th.f, align: 'left', bold: false, ...extra });
    const els = {
      title: [T(80, 170, 800, 110, 'Judul Presentasi', 54, { align: 'center', bold: true }), T(130, 290, 700, 60, 'Nama Penyaji • Sekolah / Instansi', 24, { align: 'center', color: th.b })],
      content: [T(60, 40, 840, 80, 'Judul Slide', 40, { bold: true }), { id: tid(), t: 'shape', shape: 'rect', x: 60, y: 118, w: 110, h: 6, bgc: th.a }, T(60, 145, 840, 340, '<ul><li>Poin pertama yang penting</li><li>Poin kedua yang mendukung</li><li>Poin ketiga sebagai kesimpulan</li></ul>', 28, { color: th.b })],
      two: [T(60, 40, 840, 80, 'Perbandingan', 40, { bold: true }), T(60, 140, 400, 340, '<b>Kiri</b><ul><li>Penjelasan A</li><li>Penjelasan B</li></ul>', 24, { color: th.b }), T(500, 140, 400, 340, '<b>Kanan</b><ul><li>Penjelasan C</li><li>Penjelasan D</li></ul>', 24, { color: th.b })],
      image: [T(60, 40, 840, 80, 'Judul Gambar', 40, { bold: true }), { id: tid(), t: 'shape', shape: 'round', x: 180, y: 140, w: 600, h: 340, bgc: 'rgba(148,163,184,.35)', html: 'Pilih elemen ini lalu tekan "Gambar" untuk menambah foto', fs: 20, color: th.b }],
      section: [T(80, 200, 800, 140, 'Bagian Baru', 64, { align: 'center', bold: true }), { id: tid(), t: 'shape', shape: 'rect', x: 405, y: 345, w: 150, h: 6, bgc: th.a }],
      quote: [T(100, 150, 760, 200, '“Kalimat kutipan inspiratif yang singkat dan bermakna.”', 40, { align: 'center', bold: true }), T(100, 370, 760, 50, '— Nama Tokoh', 24, { align: 'center', color: th.b })],
      closing: [T(80, 160, 800, 120, 'Terima Kasih', 72, { align: 'center', bold: true }), T(130, 290, 700, 60, 'Ada pertanyaan?', 28, { align: 'center', color: th.b }), { id: tid(), t: 'btn', x: 370, y: 400, w: 220, h: 56, label: '⟲ Ke Awal', action: 'first', bgc: th.a, color: '#111', fs: 20 }],
      blank: [],
    }[kind] || [];
    return { id: 's' + EZ.uid(), bg: EZ.clone(th.bg), tr: 'fade', els, notes: '' };
  }
  EZ.Slides.layout = layout;
  EZ.Slides.THEMES = THEMES;
  EZ.Slides.newDoc = (title = 'Presentasi Baru', themeIdx = 1) => { const th = THEMES[themeIdx]; return { id: EZ.uid(), type: 'slides', title, theme: themeIdx, slides: [layout('title', th), layout('content', th), layout('closing', th)] }; };

  // ---------- gambar slide ----------
  function renderEl(e, opt = {}) {
    const d = h('div', { class: 'el ' + (e.t === 'btn' ? 'btnel' : e.t), 'data-id': e.id });
    Object.assign(d.style, { left: e.x + 'px', top: e.y + 'px', width: e.w + 'px', height: e.h + 'px', opacity: e.op ?? 1, transform: e.rot ? `rotate(${e.rot}deg)` : '' });
    const fontCss = (EZ.fontByName(e.font) || { css: e.font || 'Poppins' }).css;
    if (e.t === 'text') {
      const tx = h('div', { class: 'tx', html: e.html || '' });
      Object.assign(tx.style, { fontSize: e.fs + 'px', color: e.color, fontFamily: fontCss, textAlign: e.align, fontWeight: e.bold ? '700' : '400', fontStyle: e.italic ? 'italic' : '' });
      if (e.shadow) tx.style.textShadow = '0 3px 12px rgba(0,0,0,.35)';
      d.appendChild(tx);
    } else if (e.t === 'img') {
      d.appendChild(h('img', { src: e.src, draggable: 'false', style: { objectFit: e.fit || 'cover', borderRadius: (e.radius || 0) + 'px' } }));
    } else if (e.t === 'shape') {
      const s = h('div', { class: 'shp' });
      const clip = { tri: 'polygon(50% 0,100% 100%,0 100%)', star: 'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)', arrow: 'polygon(0 30%,65% 30%,65% 0,100% 50%,65% 100%,65% 70%,0 70%)', hex: 'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)' }[e.shape];
      Object.assign(s.style, { background: e.bgc || '#2563eb', borderRadius: e.shape === 'circle' ? '50%' : e.shape === 'round' ? '24px' : '0', clipPath: clip || '', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: e.color || '#fff', fontSize: (e.fs || 20) + 'px', fontFamily: fontCss, padding: '10px', boxSizing: 'border-box' });
      if (e.html) s.innerHTML = e.html;
      d.appendChild(s);
    } else if (e.t === 'btn') {
      d.appendChild(h('div', { class: 'navbtn', style: { background: e.bgc || '#f59e0b', color: e.color || '#111', fontSize: (e.fs || 20) + 'px', fontFamily: fontCss } }, e.label || 'Selanjutnya ▶'));
    }
    if (opt.editing) d.appendChild(h('div', { class: 'hd' }));
    return d;
  }
  function renderSlide(s, opt = {}) {
    const el = h('div', { class: 'slide' }); el.style.background = bgCss(s.bg);
    for (const e of s.els) el.appendChild(renderEl(e, opt));
    return el;
  }
  EZ.Slides.renderSlide = renderSlide;

  // ---------- teks HTML -> paragraf (untuk PPTX/PDF) ----------
  function htmlParas(html) {
    const root = document.createElement('div'); root.innerHTML = html || '';
    const paras = []; let cur = { runs: [], bullet: false };
    const push = () => { if (cur.runs.length || paras.length === 0) paras.push(cur); cur = { runs: [], bullet: false }; };
    function walk(n, st) {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) { if (c.data) cur.runs.push({ text: c.data, ...st }); continue; }
        if (c.nodeType !== 1) continue;
        const t = c.tagName; const s2 = { ...st };
        if (t === 'B' || t === 'STRONG' || +c.style.fontWeight >= 600 || c.style.fontWeight === 'bold') s2.b = true;
        if (t === 'I' || t === 'EM' || c.style.fontStyle === 'italic') s2.i = true;
        if (t === 'U' || /underline/.test(c.style.textDecoration)) s2.u = true;
        if (c.style.color) s2.color = EZ.rgbToHex(c.style.color);
        if (t === 'BR') { push(); continue; }
        if (t === 'LI') { push(); cur.bullet = true; walk(c, s2); push(); continue; }
        if (/^(DIV|P|UL|OL|H\d)$/.test(t)) { if (cur.runs.length) push(); walk(c, s2); if (cur.runs.length) push(); continue; }
        walk(c, s2);
      }
    }
    walk(root, {}); if (cur.runs.length) push();
    return paras.filter((p, i) => p.runs.length || i === 0);
  }
  function bgToDataUrl(bg, w = 1280, hh = 720) {
    return new Promise((res) => {
      const c = document.createElement('canvas'); c.width = w; c.height = hh; const g = c.getContext('2d');
      if (bg.type === 'grad') {
        const a = (bg.a - 90) * Math.PI / 180; const r = Math.abs(w * Math.cos(a)) / 2 + Math.abs(hh * Math.sin(a)) / 2;
        const gr = g.createLinearGradient(w / 2 - Math.cos(a) * r, hh / 2 - Math.sin(a) * r, w / 2 + Math.cos(a) * r, hh / 2 + Math.sin(a) * r);
        bg.c.forEach((col, i) => gr.addColorStop(i / (bg.c.length - 1), col)); g.fillStyle = gr; g.fillRect(0, 0, w, hh); res(c.toDataURL('image/jpeg', 0.9));
      } else if (bg.type === 'img') {
        const im = new Image(); im.onload = () => { const k = Math.max(w / im.width, hh / im.height); g.drawImage(im, (w - im.width * k) / 2, (hh - im.height * k) / 2, im.width * k, im.height * k); res(c.toDataURL('image/jpeg', 0.88)); }; im.onerror = () => res(null); im.src = bg.v;
      } else { g.fillStyle = bg.v || '#fff'; g.fillRect(0, 0, w, hh); res(c.toDataURL('image/png')); }
    });
  }
  const hx = (c, d = '000000') => { const x = EZ.rgbToHex(c || ''); return x ? x.slice(1) : d; };

  // ======================================================================
  EZ.Slides.open = function (data, ctx) {
    const E = { data };
    let cur = 0, selId = null, editingId = null, dirty = false;
    const undo = [], redo = [];
    const slide = () => data.slides[cur];
    const elOf = (id) => slide().els.find((x) => x.id === id);

    const thumbs = h('div', { class: 'sl-thumbs' });
    const holder = h('div', { class: 'slide-holder' });
    const stageWrap = h('div', { class: 'sl-stage-wrap' }, holder);
    const notes = h('textarea', { placeholder: 'Catatan pembicara (tidak tampil saat presentasi)...', oninput: () => { slide().notes = notes.value; changed(); } });
    let stage = null, scale = 1, uz = 1;
    const zoomLbl = h('span', null, '100%');
    const setUz = (z) => { uz = Math.max(0.5, Math.min(4, z)); zoomLbl.textContent = Math.round(uz * 100) + '%'; fit(); };
    EZ.pinchZoom(stageWrap, { get: () => uz, set: setUz, min: 0.5, max: 4 });
    const zoomBox = h('div', { class: 'doc-zoom' }, h('button', { class: 'iconbtn', title: 'Perkecil', onclick: () => setUz(uz - 0.2) }, EZ.icon('zoomOut')), h('button', { class: 'zl', title: 'Pas layar', onclick: () => setUz(1) }, EZ.icon('fit'), zoomLbl), h('button', { class: 'iconbtn', title: 'Perbesar', onclick: () => setUz(uz + 0.2) }, EZ.icon('zoomIn')));

    // ---------- undo ----------
    let last = null;
    const snap = () => JSON.stringify(data.slides);
    function pushUndo() { const s = snap(); if (s === last) return; if (last) undo.push(last); if (undo.length > 60) undo.shift(); redo.length = 0; last = s; }
    const pushUndoLater = EZ.debounce(pushUndo, 400);
    function doUndo() { pushUndo(); if (!undo.length) return EZ.toast('Tidak ada yang bisa dibatalkan'); redo.push(last); last = undo.pop(); data.slides = JSON.parse(last); cur = Math.min(cur, data.slides.length - 1); selId = null; renderAll(); }
    function doRedo() { if (!redo.length) return; undo.push(last); last = redo.pop(); data.slides = JSON.parse(last); renderAll(); }
    const autosave = EZ.debounce(() => { if (EZ.License.canSave()) { EZ.store.put(E.serialize()); dirty = false; } }, 1200);
    function changed() { dirty = true; autosave(); pushUndoLater(); }
    E.serialize = () => { data.title = ctx.getTitle(); return data; };
    E.isDirty = () => dirty;
    E.flush = () => { if (EZ.License.canSave()) return EZ.store.put(E.serialize()); };

    // ---------- render ----------
    function fit() {
      const w = stageWrap.clientWidth - 32, hh = stageWrap.clientHeight - 32; if (w <= 0 || hh <= 0) return;
      scale = Math.min(w / SW, hh / SH) * uz;
      holder.style.width = SW * scale + 'px'; holder.style.height = SH * scale + 'px';
      if (stage) stage.style.transform = `scale(${scale})`;
    }
    function renderStage() {
      holder.innerHTML = ''; stage = renderSlide(slide(), { editing: true }); holder.appendChild(stage);
      if (EZ.License.isDemo()) stage.appendChild(h('div', { class: 'watermark', style: { fontSize: '120px' } }, 'DEMO'));
      stage.style.transform = `scale(${scale})`;
      if (selId) { const d = stage.querySelector(`[data-id="${selId}"]`); if (d) d.classList.add('sel'); else selId = null; }
      notes.value = slide().notes || '';
      bindStage();
    }
    function renderThumbs() {
      thumbs.innerHTML = '';
      data.slides.forEach((s, i) => {
        const mini = h('div', { class: 'mini' }); const sl = renderSlide(s); sl.style.transform = 'scale(0.15)'; mini.appendChild(sl);
        const t = h('div', { class: 'sl-thumb' + (i === cur ? ' on' : ''), onclick: () => { cur = i; selId = null; renderStage(); renderThumbs(); } }, h('span', { class: 'n' }, i + 1), mini);
        thumbs.appendChild(t);
        requestAnimationFrame(() => { const w = mini.clientWidth; if (w) sl.style.transform = `scale(${w / SW})`; });
      });
      const on = thumbs.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    const refreshThumb = EZ.debounce(renderThumbs, 500);
    function renderAll() { renderStage(); renderThumbs(); refreshRibbon(); }

    // ---------- interaksi elemen ----------
    function select(id) {
      if (editingId && editingId !== id) stopEdit();
      selId = id; stage.querySelectorAll('.el.sel').forEach((x) => x.classList.remove('sel'));
      if (id) { const d = stage.querySelector(`[data-id="${id}"]`); if (d) d.classList.add('sel'); }
      if (id && R.tab === 'Slide') R.set('Ubah'); else refreshRibbon();
    }
    function startEdit(id) {
      const e = elOf(id); if (!e || (e.t !== 'text' && !(e.t === 'shape'))) return;
      editingId = id; const d = stage.querySelector(`[data-id="${id}"]`); d.classList.add('editing');
      const tx = d.querySelector(e.t === 'text' ? '.tx' : '.shp'); tx.contentEditable = 'true'; tx.focus();
      const r = document.createRange(); r.selectNodeContents(tx); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      tx.oninput = () => { e.html = tx.innerHTML; changed(); refreshThumb(); };
    }
    function stopEdit() {
      if (!editingId) return; const d = stage.querySelector(`[data-id="${editingId}"]`);
      if (d) { d.classList.remove('editing'); const tx = d.querySelector('.tx,.shp'); if (tx) tx.contentEditable = 'false'; }
      editingId = null; renderThumbs();
    }
    let lastTap = 0;
    function bindStage() {
      stage.addEventListener('pointerdown', (ev) => {
        const d = ev.target.closest('.el'); if (!d) { stopEdit(); select(null); return; }
        const id = d.dataset.id, e = elOf(id);
        if (editingId === id) return;
        const now = Date.now(); const dbl = selId === id && now - lastTap < 400; lastTap = now;
        if (dbl) { startEdit(id); return; }
        select(id); ev.preventDefault();
        const resize = ev.target.classList.contains('hd');
        const x0 = ev.clientX, y0 = ev.clientY, o = { x: e.x, y: e.y, w: e.w, h: e.h }; let moved = false;
        const mv = (m) => {
          const dx = (m.clientX - x0) / scale, dy = (m.clientY - y0) / scale; if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
          if (resize) { e.w = Math.max(20, Math.round(o.w + dx)); e.h = Math.max(16, Math.round(o.h + dy)); if (e.t === 'img' && m.shiftKey) e.h = Math.round(e.w * o.h / o.w); }
          else { e.x = Math.round(o.x + dx); e.y = Math.round(o.y + dy); const snapX = [0, SW / 2 - e.w / 2, SW - e.w]; for (const sx of snapX) if (Math.abs(e.x - sx) < 8) e.x = sx; }
          Object.assign(d.style, { left: e.x + 'px', top: e.y + 'px', width: e.w + 'px', height: e.h + 'px' });
        };
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); if (moved) { changed(); refreshThumb(); } };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
      });
      stage.addEventListener('dblclick', (ev) => { const d = ev.target.closest('.el'); if (d) startEdit(d.dataset.id); });
    }
    const onKey = (ev) => {
      if (!E.el.isConnected || EZ.$('.modal-bg') || EZ.$('.present')) return;
      if (editingId) { if (ev.key === 'Escape') stopEdit(); return; }
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
      if ((ev.key === 'Delete' || ev.key === 'Backspace') && selId) { ev.preventDefault(); delEl(); }
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') { ev.preventDefault(); doUndo(); }
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 's') { ev.preventDefault(); ctx.save(); }
      if (selId && ev.key.startsWith('Arrow')) { ev.preventDefault(); const e = elOf(selId); const st = ev.shiftKey ? 10 : 2; if (ev.key === 'ArrowLeft') e.x -= st; if (ev.key === 'ArrowRight') e.x += st; if (ev.key === 'ArrowUp') e.y -= st; if (ev.key === 'ArrowDown') e.y += st; renderStage(); changed(); }
      if (!selId && (ev.key === 'PageDown')) { cur = Math.min(cur + 1, data.slides.length - 1); renderAll(); }
      if (!selId && (ev.key === 'PageUp')) { cur = Math.max(cur - 1, 0); renderAll(); }
    };
    document.addEventListener('keydown', onKey);

    // ---------- operasi ----------
    function addEl(e) { pushUndo(); slide().els.push(e); renderStage(); select(e.id); changed(); refreshThumb(); }
    function delEl() { if (!selId) return EZ.toast('Pilih elemen dulu'); pushUndo(); slide().els = slide().els.filter((x) => x.id !== selId); selId = null; renderStage(); refreshRibbon(); changed(); refreshThumb(); }
    function setProp(k, v) { const e = elOf(selId); if (!e) return EZ.toast('Pilih elemen (teks/bentuk) dulu'); pushUndo(); e[k] = v; renderStage(); changed(); refreshThumb(); }
    function themeNow() { return THEMES[data.theme ?? 0] || THEMES[0]; }
    function addSlide() {
      const box = h('div', { class: 'tgrid', style: { gridTemplateColumns: 'repeat(auto-fill,minmax(130px,1fr))' } });
      const names = { title: 'Judul', content: 'Judul + Isi', two: 'Dua Kolom', image: 'Gambar', section: 'Bagian', quote: 'Kutipan', closing: 'Penutup', blank: 'Kosong' };
      for (const [k, n] of Object.entries(names)) {
        const s = layout(k, themeNow()); const mini = h('div', { class: 'mini', style: { aspectRatio: '16/9', overflow: 'hidden', position: 'relative', borderRadius: '8px' } }); const sl = renderSlide(s); sl.style.transform = 'scale(0.135)'; mini.appendChild(sl);
        box.appendChild(h('button', { class: 'tcard', onclick: () => { m.close(); pushUndo(); data.slides.splice(cur + 1, 0, s); cur++; selId = null; renderAll(); changed(); } }, mini, h('div', { class: 'tinfo' }, h('b', null, n))));
      }
      const m = EZ.modal({ title: 'Tambah Slide — pilih tata letak', wide: true, body: box });
    }
    function moveSlide(d) { const j = cur + d; if (j < 0 || j >= data.slides.length) return; pushUndo(); const [s] = data.slides.splice(cur, 1); data.slides.splice(j, 0, s); cur = j; renderAll(); changed(); }
    async function delSlide() { if (data.slides.length === 1) return EZ.toast('Minimal 1 slide'); if (!(await EZ.confirm('Hapus slide ' + (cur + 1) + '?', 'Hapus', true))) return; pushUndo(); data.slides.splice(cur, 1); cur = Math.min(cur, data.slides.length - 1); selId = null; renderAll(); changed(); }
    function dupSlide() { pushUndo(); const s = EZ.clone(slide()); s.id = 's' + EZ.uid(); s.els.forEach((e) => (e.id = tid())); data.slides.splice(cur + 1, 0, s); cur++; renderAll(); changed(); EZ.toast('Slide diduplikat'); }
    async function addImage() {
      const f = await EZ.pickFile('image/*'); if (!f) return;
      const url = await new Promise(async (res) => { const u = await EZ.readFile(f, 'dataurl'); const im = new Image(); im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)); if (k === 1 && f.size < 500000) return res({ u, w: im.width, h: im.height }); const c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res({ u: c.toDataURL(/png/.test(f.type) ? 'image/png' : 'image/jpeg', 0.86), w: c.width, h: c.height }); }; im.src = u; });
      const sel = elOf(selId);
      if (sel && sel.t === 'shape' && /Gambar/.test(sel.html || '')) { pushUndo(); Object.assign(sel, { t: 'img', src: url.u, fit: 'cover', radius: 16 }); delete sel.html; renderStage(); changed(); refreshThumb(); return; }
      const k = Math.min(500 / url.w, 340 / url.h, 1); const w = Math.round(url.w * k), hh = Math.round(url.h * k);
      addEl({ id: tid(), t: 'img', src: url.u, x: Math.round((SW - w) / 2), y: Math.round((SH - hh) / 2), w, h: hh, fit: 'contain' });
    }
    function addShape() {
      const box = h('div', { class: 'swatches' });
      const shapes = [['rect', 'Kotak'], ['round', 'Kotak Bulat'], ['circle', 'Lingkaran'], ['tri', 'Segitiga'], ['star', 'Bintang'], ['arrow', 'Panah'], ['hex', 'Segi Enam']];
      for (const [k, n] of shapes) box.appendChild(h('button', { class: 'btn', style: { flexDirection: 'column', height: 'auto' }, onclick: () => { m.close(); addEl({ id: tid(), t: 'shape', shape: k, x: 380, y: 190, w: k === 'arrow' ? 240 : 200, h: k === 'rect' ? 120 : 160, bgc: themeNow().a, color: '#fff', fs: 22, html: '' }); } }, n));
      const m = EZ.modal({ title: 'Tambah Bentuk', body: box });
    }
    function addNavBtn() {
      const opts = [['next', 'Selanjutnya ▶'], ['prev', '◀ Sebelumnya'], ['first', '⟲ Ke Awal'], ['last', 'Ke Akhir ⏭']];
      const box = h('div', { class: 'plist' });
      for (const [a, l] of opts) box.appendChild(h('button', { class: 'pitem', onclick: () => { m.close(); addEl({ id: tid(), t: 'btn', x: a === 'prev' ? 40 : SW - 260, y: SH - 90, w: 220, h: 56, label: l, action: a, bgc: themeNow().a, color: '#111', fs: 20 }); EZ.toast('Tombol ditambahkan. Berfungsi saat presentasi (Tayangkan).'); } }, h('b', null, l)));
      const gotoIn = h('input', { type: 'number', min: 1, max: data.slides.length, value: 1, style: { width: '80px' } });
      box.appendChild(h('div', { class: 'pitem' }, 'Ke slide nomor', gotoIn, h('button', { class: 'btn pri', onclick: () => { m.close(); const n = +gotoIn.value || 1; addEl({ id: tid(), t: 'btn', x: SW / 2 - 110, y: SH - 90, w: 220, h: 56, label: 'Ke Slide ' + n, action: 'goto:' + n, bgc: themeNow().a, color: '#111', fs: 20 }); } }, 'Tambah')));
      const m = EZ.modal({ title: 'Tombol Navigasi Slide', body: h('div', null, h('p', { class: 'small mut' }, 'Saat presentasi, ketuk tombol ini untuk pindah slide.'), box) });
    }
    async function editBtnLabel() {
      const e = elOf(selId); if (!e || e.t !== 'btn') return;
      const v = await EZ.form('Ubah Tombol', [{ key: 'label', label: 'Tulisan tombol', value: e.label }, { key: 'action', type: 'select', label: 'Aksi', value: e.action, options: [['next', 'Slide berikutnya'], ['prev', 'Slide sebelumnya'], ['first', 'Ke slide pertama'], ['last', 'Ke slide terakhir'], ...data.slides.map((_, i) => ['goto:' + (i + 1), 'Ke slide ' + (i + 1)])] }]);
      if (v) { pushUndo(); Object.assign(e, v); renderStage(); changed(); }
    }
    function bgPicker() {
      const box = h('div');
      const apply = (bg, all) => { pushUndo(); if (all) data.slides.forEach((s) => (s.bg = EZ.clone(bg))); else slide().bg = EZ.clone(bg); renderAll(); changed(); };
      let allChk = h('input', { type: 'checkbox' });
      const sw = (bg) => h('div', { class: 'sw', style: { background: bgCss(bg) }, onclick: () => apply(bg, allChk.checked) });
      box.append(h('label', { class: 'check' }, allChk, 'Terapkan ke SEMUA slide'),
        h('div', { class: 'field' }, h('label', null, 'Gradasi keren'), h('div', { class: 'swatches' }, GRADS.map(sw))),
        h('div', { class: 'field' }, h('label', null, 'Warna polos'), h('div', { class: 'swatches' }, SOLIDS.map((c) => sw({ type: 'color', v: c })))),
        h('div', { class: 'row' }, h('input', { type: 'color', class: 'rcolor', value: '#2563eb', onchange: (e) => apply({ type: 'color', v: e.target.value }, allChk.checked) }), h('span', { class: 'small' }, 'Warna sendiri'),
          h('button', { class: 'btn', onclick: async () => { const f = await EZ.pickFile('image/*'); if (!f) return; const u = await EZ.readFile(f, 'dataurl'); const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); const k = Math.min(1, 1600 / im.width); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); apply({ type: 'img', v: c.toDataURL('image/jpeg', 0.85) }, allChk.checked); }; im.src = u; } }, icon('image'), 'Foto sebagai latar')));
      EZ.modal({ title: 'Ganti Latar Belakang', wide: true, body: box, buttons: [{ text: 'Selesai', cls: 'pri' }] });
    }
    function themePicker() {
      const box = h('div', { class: 'tgrid', style: { gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))' } });
      THEMES.forEach((th, i) => box.appendChild(h('button', { class: 'tcard', onclick: async () => {
        m.close(); pushUndo(); data.theme = i;
        for (const s of data.slides) { s.bg = EZ.clone(th.bg); for (const e of s.els) { if (e.t === 'text') { e.font = th.f; e.color = e.fs >= 36 ? th.t : th.b; } if (e.t === 'shape' && e.shape === 'rect' && e.h <= 10) e.bgc = th.a; if (e.t === 'btn') e.bgc = th.a; } }
        renderAll(); changed(); EZ.toast('Tema "' + th.n + '" diterapkan ke semua slide', 'ok');
      } }, h('div', { style: { height: '80px', background: bgCss(th.bg), display: 'flex', alignItems: 'center', justifyContent: 'center', color: th.t, fontFamily: (EZ.fontByName(th.f) || {}).css, fontWeight: 700, fontSize: '18px' } }, 'Aa'), h('div', { class: 'tinfo' }, h('b', null, th.n)))));
      const m = EZ.modal({ title: 'Pilih Tema (semua slide)', wide: true, body: box });
    }
    function transPicker() {
      const box = h('div', { class: 'trlist' }); let allChk = h('input', { type: 'checkbox' });
      for (const [k, n] of TRANS) {
        const demo = h('div', { class: 'demo' }, h('i')); const card = h('button', { class: 'tr' + (slide().tr === k ? ' on' : '') }, demo, n);
        card.onmouseenter = card.onclick = () => { const i = demo.querySelector('i'); i.className = ''; i.style.animation = 'none'; void i.offsetWidth; if (k !== 'none') i.style.animation = `tIn-${k} .9s both`; };
        card.addEventListener('click', () => { pushUndo(); if (allChk.checked) data.slides.forEach((s) => (s.tr = k)); else slide().tr = k; box.querySelectorAll('.tr').forEach((x) => x.classList.remove('on')); card.classList.add('on'); changed(); });
        box.appendChild(card);
      }
      EZ.modal({ title: 'Transisi Slide (efek pindah slide)', wide: true, body: h('div', null, h('label', { class: 'check' }, allChk, 'Terapkan ke SEMUA slide'), box), buttons: [{ text: 'Coba Tayangkan', icon: 'play', onClick: () => present(Math.max(0, cur - 1)) }, { text: 'Selesai', cls: 'pri' }] });
    }
    function animPicker() {
      const e = elOf(selId); if (!e) return EZ.toast('Pilih elemen (teks/gambar) dulu, lalu pilih animasi');
      const box = h('div', { class: 'trlist' });
      for (const [k, n] of ANIMS) box.appendChild(h('button', { class: 'tr' + ((e.anim || 'none') === k ? ' on' : ''), onclick: (ev) => { pushUndo(); e.anim = k; box.querySelectorAll('.tr').forEach((x) => x.classList.remove('on')); ev.currentTarget.classList.add('on'); changed(); const d = stage.querySelector(`[data-id="${e.id}"]`); if (d && k !== 'none') { d.style.animation = 'none'; void d.offsetWidth; d.style.animation = `a-${k} .9s both`; } } }, n));
      EZ.modal({ title: 'Animasi Elemen (muncul saat presentasi)', wide: true, body: box, buttons: [{ text: 'Selesai', cls: 'pri' }] });
    }
    function zOrder(front) { const s = slide(); const i = s.els.findIndex((x) => x.id === selId); if (i < 0) return; pushUndo(); const [e] = s.els.splice(i, 1); if (front) s.els.push(e); else s.els.unshift(e); renderStage(); changed(); }

    // ---------- presentasi ----------
    function present(start = 0) {
      if (editingId) stopEdit();
      let idx = start, busy = false;
      const ov = h('div', { class: 'present' });
      const bar = h('div', { class: 'pbar' });
      const ctl = h('div', { class: 'pctl' }, h('button', { onclick: (e) => { e.stopPropagation(); go(idx - 1); } }, '◀'), h('button', { class: 'cnt' }, ''), h('button', { onclick: (e) => { e.stopPropagation(); go(idx + 1); } }, '▶'), h('button', { onclick: (e) => { e.stopPropagation(); close(); } }, '✕ Keluar'));
      ov.append(bar, ctl);
      let curEl = null;
      const sc = () => Math.min(window.innerWidth / SW, window.innerHeight / SH);
      function place(el) { const k = sc(); Object.assign(el.style, { transform: `scale(${k})`, left: (window.innerWidth - SW * k) / 2 + 'px', top: (window.innerHeight - SH * k) / 2 + 'px', transformOrigin: 'top left' }); }
      function build(i) {
        const s = data.slides[i]; const outer = h('div', { style: { position: 'absolute', inset: 0 } }); const el = renderSlide(s); place(el); outer.appendChild(el);
        el.querySelectorAll('.el').forEach((d, k) => { const e = s.els.find((x) => x.id === d.dataset.id); if (e && e.anim && e.anim !== 'none') d.style.animation = `a-${e.anim} ${e.anim === 'type' ? 1.4 : 0.85}s cubic-bezier(.2,.8,.2,1) ${0.35 + k * 0.18}s both`;
          if (e && e.t === 'btn') d.addEventListener('click', (ev) => { ev.stopPropagation(); act(e.action); }); });
        return outer;
      }
      function act(a) { if (a === 'next') go(idx + 1); else if (a === 'prev') go(idx - 1); else if (a === 'first') go(0); else if (a === 'last') go(data.slides.length - 1); else if (/^goto:/.test(a)) go(+a.split(':')[1] - 1); }
      function go(i, first) {
        if (busy) return; if (i < 0) return; if (i >= data.slides.length) { if (!first) endScreen(); return; }
        const tr = data.slides[i].tr || 'fade'; const nw = build(i);
        ov.insertBefore(nw, bar);
        if (curEl && tr !== 'none' && !first) {
          busy = true; const old = curEl; const dur = ['flip', 'flipX'].includes(tr) ? 1.0 : ['glitch', 'portal', 'newspaper', 'spiral'].includes(tr) ? 1.1 : 0.8;
          nw.style.animation = `tIn-${tr} ${dur}s cubic-bezier(.4,0,.2,1) both`; old.style.animation = `tOut-${tr} ${dur}s cubic-bezier(.4,0,.2,1) both`;
          if (['door', 'circle', 'diamond', 'wipe', 'split', 'curtain', 'shutter', 'portal', 'elastic', 'newspaper', 'drop'].includes(tr)) nw.style.zIndex = 2;
          setTimeout(() => { old.remove(); nw.style.animation = ''; busy = false; }, dur * 1000 + 30);
        } else if (curEl) curEl.remove();
        curEl = nw; idx = i;
        bar.style.width = ((i + 1) / data.slides.length) * 100 + '%'; ctl.querySelector('.cnt').textContent = `${i + 1} / ${data.slides.length}`;
      }
      function endScreen() { const e = h('div', { style: { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexDirection: 'column', gap: '12px', background: '#000', zIndex: 5 } }, h('div', { style: { fontSize: '22px' } }, 'Presentasi selesai'), h('div', { class: 'row' }, h('button', { class: 'btn', onclick: (ev) => { ev.stopPropagation(); e.remove(); go(0); } }, 'Ulangi'), h('button', { class: 'btn pri', onclick: (ev) => { ev.stopPropagation(); close(); } }, 'Keluar'))); ov.appendChild(e); }
      const key = (e) => { if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(e.key)) { e.preventDefault(); go(idx + 1); } else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go(idx - 1); } else if (e.key === 'Escape') close(); };
      let tx = null;
      ov.addEventListener('pointerdown', (e) => { tx = e.clientX; });
      ov.addEventListener('pointerup', (e) => { if (tx == null) return; const dx = e.clientX - tx; tx = null; if (e.target.closest('.pctl')) return; if (Math.abs(dx) > 50) go(idx + (dx < 0 ? 1 : -1)); else if (!e.target.closest('.btnel')) go(idx + 1); ctl.classList.add('show'); clearTimeout(ov._t); ov._t = setTimeout(() => ctl.classList.remove('show'), 2000); });
      const rs = () => ov.querySelectorAll('.slide').forEach(place);
      function close() { document.removeEventListener('keydown', key, true); window.removeEventListener('resize', rs); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); ov.remove(); }
      ov.addEventListener('ezclose', close);
      document.addEventListener('keydown', key, true); window.addEventListener('resize', rs);
      document.body.appendChild(ov);
      if (!EZ.isNative && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().then(() => setTimeout(rs, 200)).catch(() => {});
      go(start, true);
    }

    // ---------- ekspor ----------
    async function exportPptx() {
      if (!EZ.License.canSave()) return EZ.License.needPro('menyimpan ke PowerPoint');
      const done = EZ.loading('Membuat PowerPoint...');
      try {
        const P = new window.PptxGenJS(); P.layout = 'LAYOUT_16x9'; P.title = ctx.getTitle(); P.company = 'EZWOXELF';
        const IN = (px) => px / 96, PT = (px) => Math.round(px * 0.75 * 10) / 10;
        const SHP = { rect: P.ShapeType.rect, round: P.ShapeType.roundRect, circle: P.ShapeType.ellipse, tri: P.ShapeType.triangle, star: P.ShapeType.star5, arrow: P.ShapeType.rightArrow, hex: P.ShapeType.hexagon };
        for (let i = 0; i < data.slides.length; i++) {
          const s = data.slides[i]; const ps = P.addSlide();
          if (s.bg.type === 'color') ps.background = { color: hx(s.bg.v, 'FFFFFF') };
          else { const u = await bgToDataUrl(s.bg); if (u) ps.background = { data: u.replace(/^data:/, '') }; }
          for (const e of s.els) {
            const pos = { x: IN(e.x), y: IN(e.y), w: IN(e.w), h: IN(e.h) };
            const face = e.font || 'Poppins';
            if (e.t === 'text') {
              const paras = htmlParas(e.html);
              const runs = []; paras.forEach((p, pi) => { (p.runs.length ? p.runs : [{ text: ' ' }]).forEach((r, ri) => runs.push({ text: r.text, options: { bold: r.b || e.bold, italic: r.i || e.italic, underline: r.u ? { style: 'sng' } : undefined, color: hx(r.color || e.color), bullet: p.bullet && ri === 0 ? true : undefined, breakLine: ri === p.runs.length - 1 && pi < paras.length - 1 } })); });
              ps.addText(runs, { ...pos, fontSize: PT(e.fs), fontFace: face, align: e.align || 'left', valign: 'top', margin: 2, paraSpaceAfter: 4 });
            } else if (e.t === 'img') {
              ps.addImage({ data: e.src.replace(/^data:/, ''), ...pos, sizing: { type: e.fit === 'contain' ? 'contain' : 'cover', w: pos.w, h: pos.h } });
            } else if (e.t === 'shape') {
              const col = EZ.rgbToHex(e.bgc) || '#2563eb';
              const txt = e.html ? htmlParas(e.html).map((p) => p.runs.map((r) => r.text).join('')).join('\n') : '';
              ps.addText(txt, { ...pos, shape: SHP[e.shape] || P.ShapeType.rect, fill: { color: col.slice(1), transparency: /rgba/.test(e.bgc || '') ? 60 : 0 }, color: hx(e.color, 'FFFFFF'), fontSize: PT(e.fs || 20), fontFace: face, align: 'center', valign: 'middle', rectRadius: e.shape === 'round' ? 0.25 : undefined });
            } else if (e.t === 'btn') {
              const target = e.action === 'next' ? i + 2 : e.action === 'prev' ? i : e.action === 'first' ? 1 : e.action === 'last' ? data.slides.length : +String(e.action).split(':')[1];
              const o = { ...pos, shape: P.ShapeType.roundRect, rectRadius: 0.4, fill: { color: hx(e.bgc, 'F59E0B') }, color: hx(e.color, '111111'), fontSize: PT(e.fs || 20), fontFace: face, bold: true, align: 'center', valign: 'middle' };
              if (target >= 1 && target <= data.slides.length) o.hyperlink = { slide: target, tooltip: e.label };
              ps.addText(e.label, o);
            }
          }
          if (s.notes) ps.addNotes(s.notes);
        }
        const out = await P.write({ outputType: 'uint8array' }); done();
        EZ.saveFile(EZ.safeName(ctx.getTitle()) + '.pptx', out, 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
      } catch (e) { done(); console.error(e); EZ.toast('Gagal: ' + e.message, 'err'); }
    }
    async function exportPdf() {
      if (!EZ.License.canSave()) return EZ.License.needPro('menyimpan ke PDF');
      const done = EZ.loading('Membuat PDF...');
      try {
        const K = 0.75; const bgs = []; const fonts = new Set(['Poppins']); const content = [];
        for (let i = 0; i < data.slides.length; i++) {
          const s = data.slides[i]; bgs.push(await bgToDataUrl(s.bg, 1280, 720));
          const items = [];
          for (const e of s.els) {
            const pf = (EZ.fontByName(e.font) || { pdf: 'Poppins' }).pdf; fonts.add(pf);
            const ap = { x: e.x * K, y: e.y * K };
            if (e.t === 'text') {
              const paras = htmlParas(e.html);
              items.push({ stack: paras.map((p) => ({ text: (p.bullet ? [{ text: '•  ' }] : []).concat(p.runs.map((r) => ({ text: r.text, bold: r.b || e.bold, italics: r.i || e.italic, decoration: r.u ? 'underline' : undefined, color: r.color || EZ.rgbToHex(e.color) || '#000' }))), margin: [p.bullet ? 8 : 0, 0, 0, 3] })), absolutePosition: ap, width: e.w * K, font: pf, fontSize: e.fs * K, alignment: e.align || 'left', color: EZ.rgbToHex(e.color) || '#000', bold: e.bold, lineHeight: 1.05 });
            } else if (e.t === 'img') {
              const im = await new Promise((res) => { const x = new Image(); x.onload = () => { const c = document.createElement('canvas'); c.width = e.w * 2; c.height = e.h * 2; const g = c.getContext('2d'); const k = e.fit === 'contain' ? Math.min(c.width / x.width, c.height / x.height) : Math.max(c.width / x.width, c.height / x.height); g.drawImage(x, (c.width - x.width * k) / 2, (c.height - x.height * k) / 2, x.width * k, x.height * k); res(c.toDataURL('image/png')); }; x.onerror = () => res(null); x.src = e.src; });
              if (im) items.push({ image: im, absolutePosition: ap, width: e.w * K, height: e.h * K });
            } else if (e.t === 'shape' || e.t === 'btn') {
              const col = EZ.rgbToHex(e.bgc) || '#2563eb'; const w = e.w * K, hh = e.h * K;
              const sh = e.t === 'btn' ? 'round' : e.shape;
              let cv;
              if (sh === 'circle') cv = { type: 'ellipse', x: w / 2, y: hh / 2, r1: w / 2, r2: hh / 2, color: col };
              else if (['tri', 'star', 'arrow', 'hex'].includes(sh)) { const pts = { tri: [[.5, 0], [1, 1], [0, 1]], star: [[.5, 0], [.61, .35], [.98, .35], [.68, .57], [.79, .91], [.5, .7], [.21, .91], [.32, .57], [.02, .35], [.39, .35]], arrow: [[0, .3], [.65, .3], [.65, 0], [1, .5], [.65, 1], [.65, .7], [0, .7]], hex: [[.25, 0], [.75, 0], [1, .5], [.75, 1], [.25, 1], [0, .5]] }[sh]; cv = { type: 'polyline', closePath: true, points: pts.map(([px, py]) => ({ x: px * w, y: py * hh })), color: col }; }
              else cv = { type: 'rect', x: 0, y: 0, w, h: hh, r: sh === 'round' ? Math.min(hh / 2, e.t === 'btn' ? hh / 2 : 18) : 0, color: col };
              if (/rgba/.test(e.bgc || '')) cv.fillOpacity = 0.35;
              items.push({ canvas: [cv], absolutePosition: ap });
              const label = e.t === 'btn' ? e.label : e.html ? htmlParas(e.html).map((p) => p.runs.map((r) => r.text).join('')).join('\n') : '';
              if (label) items.push({ text: label, absolutePosition: { x: ap.x, y: ap.y + hh / 2 - (e.fs || 20) * K * 0.65 * Math.max(1, label.split('\n').length) }, width: w, alignment: 'center', font: pf, fontSize: (e.fs || 20) * K, bold: e.t === 'btn', color: EZ.rgbToHex(e.color) || '#ffffff' });
            }
          }
          content.push({ stack: items, pageBreak: i > 0 ? 'before' : undefined });
        }
        const dd = { pageSize: { width: SW * K, height: SH * K }, pageMargins: [0, 0, 0, 0], background: (p) => (bgs[p - 1] ? { image: bgs[p - 1], width: SW * K, height: SH * K } : null), content, defaultStyle: { font: 'Poppins' } };
        const b = await EZ.makePdf(dd, Array.from(fonts)); done();
        EZ.saveFile(EZ.safeName(ctx.getTitle()) + '.pdf', b, 'application/pdf');
      } catch (e) { done(); console.error(e); EZ.toast('Gagal: ' + e.message, 'err'); }
    }

    // ---------- ribbon ----------
    const fontSel = h('select', { title: 'Jenis huruf', onchange: (e) => setProp('font', e.target.value) }, EZ.FONTS.map((f) => h('option', { value: f.name }, f.name)));
    const sizeSel = h('select', { title: 'Ukuran huruf', onchange: (e) => setProp('fs', +e.target.value) }, [14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 54, 64, 72, 96].map((s) => h('option', { value: s }, s + (s === 28 ? ' — isi' : s === 54 ? ' — judul' : ''))));
    const fontTile = EZ.selTile(fontSel, 'font'), sizeTile = EZ.selTile(sizeSel, 'size', (t) => 'Ukuran ' + t);
    const R = EZ.ribbon([
      { name: 'Slide', icon: 'slide', build: () => [
        rgroup('Slide', rb('Slide Baru', 'plus', addSlide), rb('Duplikat', 'copy', dupSlide), rb('Hapus', 'trash', delSlide), rb('Naik', 'up', () => moveSlide(-1)), rb('Turun', 'down', () => moveSlide(1))),
        rgroup('Sisipkan', rb('Teks', 'text', () => addEl({ id: tid(), t: 'text', x: 280, y: 220, w: 400, h: 90, html: 'Ketik teks di sini', fs: 32, color: themeNow().t, font: themeNow().f, align: 'center' })), rb('Gambar', 'image', addImage), rb('Bentuk', 'shape', addShape), rb('Tombol Pindah', 'next', addNavBtn, { title: 'Tombol navigasi slide' })),
        rgroup('Urungkan', rb('Batal', 'undo', doUndo), rb('Ulangi', 'redo', doRedo)),
        rgroup('Tayang', rb('Tayangkan', 'play', () => present(0), { cls: 'go' })),
      ] },
      { name: 'Ubah', icon: 'pen', build: () => {
        const e = elOf(selId);
        if (!e) return [h('div', { class: 'rhint' }, EZ.icon('hand'), h('span', null, 'Ketuk teks / gambar di slide untuk memilihnya. Ketuk 2x untuk mengetik.'))];
        fontSel.value = e.font || 'Poppins'; sizeSel.value = e.fs || 20;
        const cIn = h('input', { type: 'color', title: 'Warna teks', value: EZ.rgbToHex(e.color) || '#000000', onchange: (ev) => setProp('color', ev.target.value) });
        const fIn = (e.t === 'shape' || e.t === 'btn') ? h('input', { type: 'color', title: 'Warna isi', value: EZ.rgbToHex(e.bgc) || '#2563eb', onchange: (ev) => setProp('bgc', ev.target.value) }) : null;
        return [
          rgroup('Huruf', fontTile, sizeTile, EZ.colorTile(cIn, 'Warna', 'color'), fIn ? EZ.colorTile(fIn, 'Warna Isi', 'palette') : null, rb('Tebal', 'bold', () => setProp('bold', !e.bold), { cls: e.bold ? 'on' : '' }), rb('Miring', 'italic', () => setProp('italic', !e.italic), { cls: e.italic ? 'on' : '' })),
          rgroup('Rata', rb('Kiri', 'alL', () => setProp('align', 'left')), rb('Tengah', 'alC', () => setProp('align', 'center')), rb('Kanan', 'alR', () => setProp('align', 'right'))),
          rgroup('Lainnya', rb('Bayangan', 'shadow', () => setProp('shadow', !e.shadow), { cls: e.shadow ? 'on' : '' }), e.t === 'btn' ? rb('Ubah Tombol', 'link', editBtnLabel) : null, rb('Ke Depan', 'front', () => zOrder(true)), rb('Ke Belakang', 'down', () => zOrder(false)), rb('Animasi', 'anim', animPicker), rb('Hapus', 'trash', delEl, { title: 'Hapus elemen' })),
        ];
      } },
      { name: 'Desain', icon: 'palette', build: () => [rgroup('Tampilan', rb('Tema', 'sparkle', themePicker), rb('Latar', 'bg', bgPicker), rb('Transisi', 'magic', transPicker), rb('Animasi', 'anim', animPicker))] },
      { name: 'Simpan', icon: 'save', build: () => [rgroup('Simpan', rb('Simpan', 'save', () => ctx.save()), rb('PowerPoint', 'slide', exportPptx, { title: 'Simpan sebagai PowerPoint (.pptx)' }), rb('PDF', 'pdf', exportPdf)), rgroup('Tayang', rb('Tayangkan', 'play', () => present(0)), rb('Dari Slide Ini', 'play', () => present(cur)))] },
    ], 'Slide');
    const refreshRibbon = R.refresh;

    E.el = h('div', { class: 'editor' }, R.el, h('div', { class: 'sl-main' }, thumbs, h('div', { style: { flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0, position: 'relative' } }, stageWrap, zoomBox, h('div', { class: 'sl-notes hide-m' }, notes))));
    const ro = new ResizeObserver(() => fit());
    E.init = () => { ro.observe(stageWrap); fit(); renderAll(); last = snap(); };
    E.destroy = () => { document.removeEventListener('keydown', onKey); ro.disconnect(); };
    E.present = present;
    refreshRibbon();
    return E;
  };
})();
