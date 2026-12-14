/* EZWOXELF — inti aplikasi: utilitas, ikon, modal, penyimpanan, simpan file per platform */
(function () {
  const EZ = (window.EZ = {});
  EZ.APP = 'EZWOXELF';
  EZ.VERSION = '1.0.0';

  // ---------- DOM ----------
  EZ.$ = (s, r = document) => r.querySelector(s);
  EZ.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  EZ.h = function (tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  };
  EZ.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  EZ.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  EZ.debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  EZ.clone = (o) => JSON.parse(JSON.stringify(o));
  EZ.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  EZ.rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID');
  EZ.fmtDate = (t) => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  // ---------- ikon (SVG garis sederhana) ----------
  const P = {
    doc: 'M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h8M9 9h3',
    sheet: 'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18',
    slide: 'M3 4h18v12H3zM12 16v4M8 20h8M7 8h6M7 11h9',
    pdf: 'M6 2h9l5 5v15H6zM14 2v6h6M8 17v-4h1.5a1.5 1.5 0 010 3H8M13 13v4h1a2 2 0 000-4zM18 13h-2v4M16 15h1.5',
    plus: 'M12 5v14M5 12h14', back: 'M15 18l-6-6 6-6', close: 'M6 6l12 12M18 6L6 18', save: 'M5 3h11l4 4v14H5zM8 3v5h8V3M8 21v-7h8v7',
    download: 'M12 3v12M7 10l5 5 5-5M4 21h16', upload: 'M12 21V9M7 14l5-5 5 5M4 3h16', print: 'M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z',
    bold: 'M7 4h6a4 4 0 010 8H7zM7 12h7a4 4 0 010 8H7z', italic: 'M10 4h8M6 20h8M14 4l-4 16', underline: 'M7 4v7a5 5 0 0010 0V4M5 21h14',
    alL: 'M4 6h16M4 10h10M4 14h16M4 18h10', alC: 'M4 6h16M7 10h10M4 14h16M7 18h10', alR: 'M4 6h16M10 10h10M4 14h16M10 18h10', alJ: 'M4 6h16M4 10h16M4 14h16M4 18h16',
    ul: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', ol: 'M10 6h10M10 12h10M10 18h10M4 4v4M3 8h2M3 14h2l-2 3h2',
    table: 'M3 4h18v16H3zM3 10h18M3 15h18M9 4v16M15 4v16', image: 'M3 4h18v16H3zM8 10a2 2 0 100-4 2 2 0 000 4zM21 16l-5-5L5 20',
    page: 'M6 2h12v20H6z', pageAdd: 'M6 2h12v20H6zM12 8v8M8 12h8', pageDel: 'M6 2h12v20H6zM8 12h8', pagebreak: 'M4 9V3h16v6M4 15v6h16v-6M2 12h3M8 12h3M13 12h3M19 12h3',
    toc: 'M4 5h10M4 10h14M7 15h11M7 20h11M18 5h2', footer: 'M4 3h16v18H4zM4 16h16M8 19h8', header: 'M4 3h16v18H4zM4 8h16M8 5h8',
    undo: 'M9 14L4 9l5-5M4 9h11a5 5 0 010 10h-3', redo: 'M15 14l5-5-5-5M20 9H9a5 5 0 000 10h3', trash: 'M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3',
    zoomIn: 'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5M8 11h6M11 8v6', zoomOut: 'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5M8 11h6',
    play: 'M7 4l13 8-13 8z', text: 'M5 5h14M12 5v14M9 19h6', shape: 'M4 4h8v8H4zM17 13a4 4 0 100 8 4 4 0 000-8z', bg: 'M12 3a9 9 0 100 18c1 0 2-1 2-2s-1-2 0-3 3 0 4-1a9 9 0 00-6-12zM7 12h.01M9 7h.01M15 7h.01',
    magic: 'M15 4V2M15 10V8M11 6h2M17 6h2M3 21l12-12', link: 'M10 14a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 10a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1',
    copy: 'M8 8h12v12H8zM4 16V4h12', up: 'M12 19V5M5 12l7-7 7 7', down: 'M12 5v14M19 12l-7 7-7-7', key: 'M15 7a4 4 0 11-3.5 6H9v2H7v2H4v-3l6.5-6.5A4 4 0 0115 7z',
    tag: 'M3 12V3h9l9 9-9 9zM7.5 7.5h.01', cart: 'M3 3h2l3 12h11l2-8H6M9 20a1 1 0 100-2 1 1 0 000 2zM18 20a1 1 0 100-2 1 1 0 000 2z',
    wa: 'M3 21l1.6-4.6A9 9 0 1112 21a9 9 0 01-4.4-1.1zM9 8c0 4 3 7 7 7l1-2-2-1-1 1c-1 0-3-2-3-3l1-1-1-2z', lock: 'M5 11h14v10H5zM8 11V7a4 4 0 018 0v4',
    clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2', folder: 'M3 6h6l2 2h10v12H3z', search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5',
    merge: 'M6 3v6a6 6 0 006 6h6M18 3v18M3 21h6', split: 'M4 4h7v16H4zM13 4h7v16h-7z', check: 'M5 12l5 5 9-10', info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7h.01',
    fx: 'M8 20c3 0 3-4 4-8s1-8 4-8M7 11h8M14 15l5 5M19 15l-5 5', sort: 'M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4', chart: 'M4 20V10M10 20V4M16 20v-7M2 20h20',
    color: 'M5 20h14M8 16L12 4l4 12M9.5 12h5', hl: 'M4 20h8M15 4l5 5-9 9H6v-5z', rowAdd: 'M3 5h18v6H3zM12 15v6M9 18h6', colAdd: 'M5 3h6v18H5zM15 12h6M18 9v6', format: 'M4 7V4h16v3M9 20h6M12 4v16',
    font: 'M4 20L10 4h2l6 16M6.5 14h9', spacing: 'M10 6h10M10 12h10M10 18h10M5 5v14M3 7l2-2 2 2M3 17l2 2 2-2', margin: 'M3 3h18v18H3zM7 3v18M17 3v18M3 7h18M3 17h18',
    star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z', menu: 'M4 6h16M4 12h16M4 18h16', logout: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
    share: 'M18 8a3 3 0 100-6 3 3 0 000 6zM6 15a3 3 0 100-6 3 3 0 000 6zM18 22a3 3 0 100-6 3 3 0 000 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4', file: 'M6 2h9l5 5v15H6zM14 2v6h6',
    h1: 'M3 6v12M11 6v12M3 12h8M16 9l3-2v11', h2: 'M3 6v12M11 6v12M3 12h8M15 9.5a2.5 2.5 0 015 0c0 2.5-5 4.5-5 8.5h5', h3: 'M3 6v12M11 6v12M3 12h8M15 7h5l-3 4a3 3 0 11-2.5 5',
    para: 'M13 4v16M17 4v16M19 4H9.5a4.5 4.5 0 000 9H13', heading: 'M6 4v16M18 4v16M6 12h12', times: 'M6 6l12 12M18 6L6 18', minus: 'M5 12h14',
    divide: 'M5 12h14M12 6.5h.01M12 17.5h.01', avg: 'M4 19L20 5M12 3a9 9 0 100 18 9 9 0 000-18z', max: 'M12 20V5M6 11l6-6 6 6M5 3h14', min: 'M12 4v15M6 13l6 6 6-6M5 21h14',
    hash: 'M5 9h15M4 15h15M10 3L8 21M16 3l-2 18', percent: 'M19 5L5 19M7 5a2 2 0 100 4 2 2 0 000-4zM17 15a2 2 0 100 4 2 2 0 000-4z', home: 'M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5',
    pen: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4', size: 'M3 7V5h10v2M8 5v14M6 19h4M14 12v-1.5h7V12M17.5 10.5V19M16 19h3', palette: 'M12 3a9 9 0 100 18c1.1 0 2-.9 2-2 0-.6-.2-1-.5-1.4-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A4.6 4.6 0 0021 9.7C21 5.9 17 3 12 3zM7.5 12h.01M9.5 7.5h.01M14.5 7.5h.01M17 11h.01',
    hand: 'M8 13V5.5a1.5 1.5 0 013 0V12M11 11V4a1.5 1.5 0 013 0v7M14 11V5.5a1.5 1.5 0 013 0V13M17 10a1.5 1.5 0 013 0v4a7 7 0 01-7 7h-1a7 7 0 01-6-3.5L3.5 13a1.5 1.5 0 012.6-1.5L8 14',
    sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z', gift: 'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8S10 3 7.5 4.5 9 8 12 8zM12 8s2-5 4.5-3.5S15 8 12 8z',
    crown: 'M3 18h18M4 8l4 4 4-7 4 7 4-4-2 10H6z', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 9a3 3 0 100 6 3 3 0 000-6z', help: 'M12 3a9 9 0 100 18 9 9 0 000-18zM9.5 9a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01',
    layout: 'M3 4h18v16H3zM3 9h18M9 9v11', fit: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', shadow: 'M4 4h12v12H4zM8 20h12V8', front: 'M8 8h12v12H8zM4 16V4h12', block: 'M4 4h7v7H4zM13 13h7v7h-7zM13 4h7v7h-7z',
    sizeUp: 'M4 18L9 6l5 12M5.7 14h6.6M18 6v6M15 9h6', calendar: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4', erase: 'M7 21h12M5 15l9-9 5 5-6 6H8z', hr: 'M3 12h18', caption: 'M4 4h16v10H4zM7 18h10M9 21h6', anim: 'M4 12h3l3-8 4 16 3-8h3', next: 'M5 12h14M13 6l6 6-6 6', prev: 'M19 12H5M11 6l-6 6 6 6',
  };
  EZ.icon = (name, cls) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '1.9'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
    if (cls) s.setAttribute('class', cls);
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', P[name] || P.file); s.appendChild(p);
    return s;
  };
  EZ.btn = (label, icon, onclick, cls = '') => EZ.h('button', { class: 'btn ' + cls, onclick }, icon ? EZ.icon(icon) : null, label);
  // ---------- tombol & bilah alat (ribbon) ----------
  EZ.rb = (label, icon, onclick, opts = {}) => {
    const b = EZ.h('button', { class: 'rb' + (opts.cls ? ' ' + opts.cls : ''), title: opts.title || label, onmousedown: (e) => e.preventDefault(), onclick });
    b.appendChild(EZ.h('span', { class: 'ri' }, EZ.icon(icon || 'star')));
    b.appendChild(EZ.h('span', { class: 'rl' }, label || opts.title || ''));
    return b;
  };
  const flat = (items) => items.flat(Infinity).filter(Boolean);
  EZ.rgroup = (label, ...items) => EZ.h('div', { class: 'rgroup', title: label }, EZ.h('div', { class: 'rrow' }, flat(items)), EZ.h('div', { class: 'gl' }, label));
  EZ.rgroup2 = (label, rows) => EZ.rgroup(label, rows);
  // <select> jadi tombol ikon (pilihan asli tetap dipakai, tampil sebagai daftar besar di HP)
  const selValDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  EZ.selTile = (sel, icon, fmt = (t) => t) => {
    const lbl = EZ.h('span', { class: 'rl' });
    const upd = () => { const o = sel.options[sel.selectedIndex]; lbl.textContent = o ? fmt(o.textContent.split(' — ')[0], o.value) : ''; };
    if (!sel.__tile) {
      Object.defineProperty(sel, 'value', { configurable: true, get() { return selValDesc.get.call(this); }, set(v) { selValDesc.set.call(this, v); if (this.__upd) this.__upd(); } });
      sel.addEventListener('change', () => sel.__upd && sel.__upd());
      sel.__tile = true;
    }
    sel.__upd = upd; sel.classList.add('rcover'); upd();
    return EZ.h('label', { class: 'rb rb-sel', title: sel.title || '' }, EZ.h('span', { class: 'ri' }, EZ.icon(icon)), lbl, sel);
  };
  // <input type=color> jadi tombol ikon dengan garis warna
  EZ.colorTile = (inp, label, icon) => {
    const bar = EZ.h('i', { class: 'cbar' });
    const upd = () => (bar.style.background = inp.value);
    inp.addEventListener('input', upd); inp.addEventListener('change', upd); upd();
    inp.classList.add('rcover');
    return EZ.h('label', { class: 'rb rb-color', title: inp.title || label }, EZ.h('span', { class: 'ri' }, EZ.icon(icon), bar), EZ.h('span', { class: 'rl' }, label), inp);
  };
  // bilah alat dengan tab ber-ikon. tabs: [{ name, icon, build }]
  EZ.ribbon = (tabs, start, after) => {
    const rtabs = EZ.h('div', { class: 'rtabs' }), rbody = EZ.h('div', { class: 'rbody' });
    const el = EZ.h('div', { class: 'ribbon' }, rtabs, EZ.h('div', { class: 'rbody-wrap' }, rbody));
    let cur = start || tabs[0].name;
    const R = { el, get tab() { return cur; } };
    R.refresh = () => {
      rtabs.innerHTML = '';
      for (const t of tabs) rtabs.appendChild(EZ.h('button', { class: 'rtab' + (t.name === cur ? ' on' : ''), onmousedown: (e) => e.preventDefault(), onclick: () => { if (cur !== t.name) { cur = t.name; R.refresh(); rbody.scrollLeft = 0; } } }, EZ.icon(t.icon), EZ.h('span', null, t.name)));
      const sl = rbody.scrollLeft; rbody.innerHTML = '';
      rbody.append(...flat([tabs.find((t) => t.name === cur).build()]));
      rbody.scrollLeft = sl;
      if (after) after();
    };
    R.set = (name) => { cur = name; R.refresh(); };
    return R;
  };

  // ---------- zoom dua jari (HP) + Ctrl/gulir (PC) ----------
  // scroller: elemen yang di-scroll; get()/set(z) membaca & mengubah zoom konten
  EZ.pinchZoom = function (scroller, { get, set, min = 0.3, max = 3 }) {
    let st = null, raf = 0, pending = null;
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const mid = (t) => { const r = scroller.getBoundingClientRect(); return { x: (t[0].clientX + t[1].clientX) / 2 - r.left, y: (t[0].clientY + t[1].clientY) / 2 - r.top }; };
    function zoomAt(z, m, base) {
      z = Math.max(min, Math.min(max, z)); const z0 = get(); if (Math.abs(z - z0) < 0.001) return;
      const b = base || { sx: scroller.scrollLeft, sy: scroller.scrollTop, z: z0, m };
      const cx = (b.sx + b.m.x) / b.z, cy = (b.sy + b.m.y) / b.z;
      set(z);
      scroller.scrollLeft = cx * z - m.x; scroller.scrollTop = cy * z - m.y;
    }
    scroller.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) { pending = null; const m = mid(e.touches); st = { d: dist(e.touches), z: get(), sx: scroller.scrollLeft, sy: scroller.scrollTop, m }; }
    }, { passive: true });
    scroller.addEventListener('touchmove', (e) => {
      if (!st || e.touches.length !== 2) return;
      e.preventDefault();
      pending = { z: st.z * (dist(e.touches) / st.d), m: mid(e.touches) };
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (pending && st) zoomAt(pending.z, pending.m, st); });
    }, { passive: false });
    const end = (e) => { if (e.touches.length < 2) { if (st && pending) zoomAt(pending.z, pending.m, st); st = null; pending = null; } };
    scroller.addEventListener('touchend', end); scroller.addEventListener('touchcancel', end);
    scroller.addEventListener('wheel', (e) => {
      if (!e.ctrlKey) return; e.preventDefault();
      const r = scroller.getBoundingClientRect();
      zoomAt(get() * Math.exp(-e.deltaY * 0.0025), { x: e.clientX - r.left, y: e.clientY - r.top });
    }, { passive: false });
    return { zoomAt };
  };

  // ---------- toast ----------
  const EMOJI = /[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B50\uFE0F]/gu;
  EZ.noEmoji = (s) => (typeof s === 'string' ? s.replace(EMOJI, '').replace(/\s{2,}/g, ' ').trim() : s);
  EZ.toast = (msg, type = '', ms = 2600) => {
    const ic = { ok: 'check', err: 'info' }[type] || 'info';
    const t = EZ.h('div', { class: 'toast ' + type }, EZ.icon(ic), EZ.h('span', null, EZ.noEmoji(msg)));
    EZ.$('#toast-root').appendChild(t);
    setTimeout(() => t.remove(), ms);
  };

  // ---------- modal ----------
  const modalStack = [];
  EZ.modal = function ({ title, icon, body, buttons = [], wide = false, onClose, closable = true }) {
    const bg = EZ.h('div', { class: 'modal-bg' });
    const m = EZ.h('div', { class: 'modal' + (wide ? ' wide' : '') });
    const close = () => { bg.remove(); const i = modalStack.indexOf(api); if (i >= 0) modalStack.splice(i, 1); onClose && onClose(); };
    const api = { close, el: m, closable };
    m.appendChild(EZ.h('div', { class: 'modal-h' }, icon ? EZ.h('span', { class: 'mh-ic' }, EZ.icon(icon)) : null, EZ.h('h3', null, EZ.noEmoji(title || '')), closable ? EZ.h('button', { class: 'iconbtn', onclick: close }, EZ.icon('close')) : null));
    const b = EZ.h('div', { class: 'modal-b' });
    if (typeof body === 'string') b.innerHTML = body; else if (body) b.appendChild(body);
    m.appendChild(b);
    if (buttons.length) {
      const f = EZ.h('div', { class: 'modal-f' });
      for (const bt of buttons) f.appendChild(EZ.h('button', { class: 'btn ' + (bt.cls || ''), onclick: async () => { const r = bt.onClick ? await bt.onClick(api) : undefined; if (r !== false) close(); } }, bt.icon ? EZ.icon(bt.icon) : null, bt.text));
      m.appendChild(f);
    }
    bg.appendChild(m);
    bg.addEventListener('mousedown', (e) => { if (e.target === bg && closable) close(); });
    EZ.$('#modal-root').appendChild(bg);
    modalStack.push(api);
    const inp = m.querySelector('input:not([type=checkbox]):not([type=color]),textarea'); if (inp) setTimeout(() => inp.focus(), 50);
    return api;
  };
  EZ.closeTopModal = () => { const m = modalStack[modalStack.length - 1]; if (m && m.closable) { m.close(); return true; } return false; };
  EZ.confirm = (msg, okText = 'Ya', danger) => new Promise((res) => {
    EZ.modal({ title: 'Konfirmasi', body: EZ.h('p', null, msg), onClose: () => res(false), buttons: [{ text: 'Batal' }, { text: okText, cls: danger ? 'danger' : 'pri', onClick: (m) => { res(true); m.close(); return false; } }] });
  });
  EZ.alert = (title, msg) => new Promise((res) => EZ.modal({ title, body: typeof msg === 'string' ? EZ.h('p', null, msg) : msg, onClose: res, buttons: [{ text: 'OK', cls: 'pri' }] }));
  // form sederhana: fields = [{key,label,type,value,options}]
  EZ.form = (title, fields, okText = 'OK') => new Promise((res) => {
    const box = EZ.h('div');
    const inputs = {};
    for (const f of fields) {
      if (f.type === 'check') { const i = EZ.h('input', { type: 'checkbox' }); i.checked = !!f.value; inputs[f.key] = i; box.appendChild(EZ.h('label', { class: 'check' }, i, f.label)); continue; }
      let i;
      if (f.type === 'select') { i = EZ.h('select'); for (const o of f.options) { const [v, l] = Array.isArray(o) ? o : [o, o]; const op = EZ.h('option', { value: v }, l); if (String(v) === String(f.value)) op.selected = true; i.appendChild(op); } }
      else if (f.type === 'textarea') { i = EZ.h('textarea', { rows: f.rows || 3 }); i.value = f.value ?? ''; }
      else { i = EZ.h('input', { type: f.type || 'text', min: f.min, max: f.max, step: f.step, placeholder: f.placeholder || '' }); i.value = f.value ?? ''; }
      inputs[f.key] = i;
      box.appendChild(EZ.h('div', { class: 'field' }, EZ.h('label', null, f.label), i, f.hint ? EZ.h('span', { class: 'small mut' }, f.hint) : null));
    }
    const collect = () => { const o = {}; for (const [k, i] of Object.entries(inputs)) o[k] = i.type === 'checkbox' ? i.checked : i.type === 'number' ? Number(i.value) : i.value; return o; };
    const m = EZ.modal({ title, body: box, onClose: () => res(null), buttons: [{ text: 'Batal' }, { text: okText, cls: 'pri', onClick: (m) => { const v = collect(); res(v); m.close(); return false; } }] });
    box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); const v = collect(); res(v); m.close(); } });
  });
  EZ.loading = (msg = 'Memproses...') => {
    const m = EZ.modal({ title: msg, body: EZ.h('div', { style: { padding: '10px 0', textAlign: 'center' } }, EZ.h('div', { class: 'mut' }, 'Mohon tunggu sebentar')), closable: false });
    return () => m.close();
  };

  // ---------- platform ----------
  EZ.isElectron = !!window.ezNative;
  EZ.isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  EZ.plugin = (name) => {
    const C = window.Capacitor; if (!C) return null;
    return (C.Plugins && C.Plugins[name]) || (C.registerPlugin ? C.registerPlugin(name) : null);
  };
  EZ.openExternal = (url) => {
    if (EZ.isElectron) return window.ezNative.openExternal(url);
    if (EZ.isNative) { const a = document.createElement('a'); a.href = url; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); return; }
    window.open(url, '_blank', 'noopener');
  };

  // ---------- data <-> biner ----------
  EZ.toBytes = async (data) => {
    if (data instanceof Uint8Array) return data;
    if (data instanceof ArrayBuffer) return new Uint8Array(data);
    if (data instanceof Blob) return new Uint8Array(await data.arrayBuffer());
    return new TextEncoder().encode(String(data));
  };
  EZ.bytesToB64 = (u8) => { let s = ''; const CH = 0x8000; for (let i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH)); return btoa(s); };
  EZ.b64ToBytes = (b64) => { const s = atob(b64); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  EZ.dataUrlToBytes = (url) => EZ.b64ToBytes(url.split(',')[1] || '');
  EZ.readFile = (file, as = 'arraybuffer') => new Promise((res, rej) => {
    const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej;
    if (as === 'dataurl') r.readAsDataURL(file); else if (as === 'text') r.readAsText(file); else r.readAsArrayBuffer(file);
  });
  EZ.pickFile = (accept, multiple) => new Promise((res) => {
    const i = EZ.h('input', { type: 'file', accept, style: { display: 'none' } }); if (multiple) i.multiple = true;
    i.onchange = () => { res(multiple ? Array.from(i.files) : i.files[0]); i.remove(); };
    document.body.appendChild(i); i.click();
  });
  EZ.safeName = (s) => (String(s || 'dokumen').replace(/[\\/:*?"<>|\n\r]+/g, ' ').trim().slice(0, 80) || 'dokumen');

  // Simpan file: Electron (dialog), Android (folder Documents/EZWOXELF + bagikan), Web (unduh)
  EZ.saveFile = async function (filename, data, mime = 'application/octet-stream', { skipLicense = false } = {}) {
    if (!skipLicense && !EZ.License.canSave()) { EZ.License.needPro('menyimpan / mengekspor file'); return false; }
    const bytes = await EZ.toBytes(data);
    if (EZ.isElectron) {
      const r = await window.ezNative.saveFile(filename, bytes);
      if (r && r.ok) { EZ.toast('Tersimpan: ' + r.path, 'ok', 3500); return true; }
      return false;
    }
    if (EZ.isNative) {
      const FS = EZ.plugin('Filesystem');
      const b64 = EZ.bytesToB64(bytes);
      try {
        const r = await FS.writeFile({ path: 'EZWOXELF/' + filename, data: b64, directory: 'DOCUMENTS', recursive: true });
        EZ.modal({ title: 'File tersimpan', icon: 'check', body: EZ.h('div', null, EZ.h('p', null, 'Lokasi: Documents/EZWOXELF/' + filename), EZ.h('p', { class: 'small mut' }, 'Buka lewat aplikasi File Manager, atau bagikan sekarang.')), buttons: [{ text: 'Tutup' }, { text: 'Bagikan / Buka', cls: 'pri', icon: 'share', onClick: () => EZ.shareUri(r.uri, filename) }] });
        return true;
      } catch (e) {
        try {
          const r = await FS.writeFile({ path: filename, data: b64, directory: 'CACHE' });
          await EZ.shareUri(r.uri, filename);
          return true;
        } catch (e2) { EZ.toast('Gagal menyimpan: ' + (e2.message || e2), 'err'); return false; }
      }
    }
    const blob = new Blob([bytes], { type: mime });
    const a = EZ.h('a', { href: URL.createObjectURL(blob), download: filename });
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    EZ.toast('File diunduh: ' + filename, 'ok');
    return true;
  };
  EZ.shareUri = async (uri, title) => {
    try { await EZ.plugin('Share').share({ title, url: uri, dialogTitle: 'Bagikan / Simpan ke...' }); } catch (e) { /* dibatalkan */ }
  };

  // ---------- penyimpanan dokumen (IndexedDB) ----------
  let dbp;
  const idb = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('ezwoxelf', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('docs', { keyPath: 'id' }); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (mode, fn) => { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction('docs', mode); const s = t.objectStore('docs'); const r = fn(s); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error); }); };
  EZ.store = {
    async list() { const all = (await tx('readonly', (s) => s.getAll())) || []; return all.map((d) => ({ id: d.id, type: d.type, title: d.title, updated: d.updated })).sort((a, b) => b.updated - a.updated); },
    get: (id) => tx('readonly', (s) => s.get(id)),
    put: (doc) => { doc.updated = Date.now(); return tx('readwrite', (s) => s.put(doc)); },
    del: (id) => tx('readwrite', (s) => s.delete(id)),
  };

  // ---------- font ----------
  // name = nama yang tampil & dipakai di Word; css = stack (font tertanam sebagai cadangan offline); pdf = font tertanam untuk ekspor PDF
  EZ.FONTS = [
    { name: 'Times New Roman', css: "'Times New Roman','Tinos',serif", pdf: 'Tinos', tip: 'Standar laporan, skripsi, makalah' },
    { name: 'Arial', css: "Arial,'Arimo',sans-serif", pdf: 'Arimo', tip: 'Surat, laporan kantor' },
    { name: 'Calibri', css: "Calibri,'Carlito',sans-serif", pdf: 'Carlito', tip: 'Modern, bawaan Word' },
    { name: 'Cambria', css: "Cambria,'Caladea',serif", pdf: 'Caladea', tip: 'Judul & jurnal' },
    { name: 'Georgia', css: "Georgia,'Gelasio',serif", pdf: 'Gelasio', tip: 'Enak dibaca' },
    { name: 'Garamond', css: "Garamond,'EB Garamond',serif", pdf: 'EB Garamond', tip: 'Elegan, buku' },
    { name: 'Book Antiqua', css: "'Book Antiqua','Palatino Linotype',Palatino,'Gelasio',serif", pdf: 'Gelasio', tip: 'Klasik' },
    { name: 'Bookman Old Style', css: "'Bookman Old Style','Caladea',serif", pdf: 'Caladea', tip: 'Formal' },
    { name: 'Century Gothic', css: "'Century Gothic','Montserrat',sans-serif", pdf: 'Montserrat', tip: 'Poster, presentasi' },
    { name: 'Verdana', css: "Verdana,'Arimo',sans-serif", pdf: 'Arimo', tip: 'Layar' },
    { name: 'Tahoma', css: "Tahoma,'Arimo',sans-serif", pdf: 'Arimo', tip: 'Layar' },
    { name: 'Segoe UI', css: "'Segoe UI','Arimo',sans-serif", pdf: 'Arimo', tip: 'Windows' },
    { name: 'Helvetica', css: "Helvetica,'Arimo',sans-serif", pdf: 'Arimo', tip: 'Desain' },
    { name: 'Courier New', css: "'Courier New','Cousine',monospace", pdf: 'Cousine', tip: 'Kode, ketikan mesin' },
    { name: 'Poppins', css: "'Poppins',sans-serif", pdf: 'Poppins', tip: 'Modern, presentasi' },
    { name: 'Montserrat', css: "'Montserrat',sans-serif", pdf: 'Montserrat', tip: 'Judul modern' },
    { name: 'Lora', css: "'Lora',serif", pdf: 'Lora', tip: 'Artikel, esai' },
  ];
  EZ.fontByName = (n) => EZ.FONTS.find((f) => f.name.toLowerCase() === String(n || '').toLowerCase());
  // cari font dari stack css hasil getComputedStyle
  EZ.fontFromStack = (stack) => {
    const first = String(stack || '').split(',')[0].replace(/['"]/g, '').trim();
    const f = EZ.FONTS.find((x) => x.name.toLowerCase() === first.toLowerCase() || x.pdf.toLowerCase() === first.toLowerCase());
    if (f) return f;
    if (/mono|courier|cousine/i.test(stack)) return EZ.fontByName('Courier New');
    if (/sans|arial|arimo|helvet|poppins|montserrat/i.test(stack)) return EZ.fontByName('Arial');
    return EZ.fontByName('Times New Roman');
  };
  EZ.SIZES = [
    [8, '8 — catatan sangat kecil'], [9, '9 — keterangan'], [10, '10 — catatan kaki'], [11, '11 — isi tabel / surat'], [12, '12 — ISI LAPORAN (standar)'],
    [13, '13'], [14, '14 — JUDUL BAB'], [16, '16 — judul sampul kecil'], [18, '18 — judul sampul'], [20, '20'], [24, '24 — judul besar'], [28, '28'], [32, '32'], [36, '36 — poster'], [48, '48'], [72, '72'],
  ];

  // font untuk pdfmake (dimuat sesuai kebutuhan)
  const PDF_FILES = { Tinos: 'Tinos', Arimo: 'Arimo', Carlito: 'Carlito', Caladea: 'Caladea', Gelasio: 'Gelasio', 'EB Garamond': 'EBGaramond', Cousine: 'Cousine', Poppins: 'Poppins', Montserrat: 'Montserrat', Lora: 'Lora' };
  const vfs = {};
  EZ.pdfFonts = async (names) => {
    const fonts = {};
    for (const n of new Set(names)) {
      const f = PDF_FILES[n]; if (!f) continue;
      const files = { normal: f + '-Regular.ttf', bold: f + '-Bold.ttf', italics: f + '-Italic.ttf', bolditalics: f + '-BoldItalic.ttf' };
      for (const file of Object.values(files)) {
        if (!vfs[file]) { const r = await fetch('fonts/' + file); vfs[file] = EZ.bytesToB64(new Uint8Array(await r.arrayBuffer())); }
      }
      fonts[n] = files;
    }
    return { fonts, vfs };
  };
  // tinggi baris alami font menurut pdfmake/pdfkit (hhea: ascender - descender + lineGap) / unitsPerEm
  const natPdf = {};
  EZ.pdfNatLH = async (name) => {
    if (natPdf[name]) return natPdf[name];
    let v = 1.15;
    try {
      const f = PDF_FILES[name]; const file = f + '-Regular.ttf';
      if (!vfs[file]) { const r = await fetch('fonts/' + file); vfs[file] = EZ.bytesToB64(new Uint8Array(await r.arrayBuffer())); }
      const b = EZ.b64ToBytes(vfs[file]); const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
      const n = dv.getUint16(4); const tab = {};
      for (let i = 0; i < n; i++) { const o = 12 + i * 16; tab[String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3])] = dv.getUint32(o + 8); }
      const upm = dv.getUint16(tab.head + 18); const hh = tab.hhea;
      const asc = dv.getInt16(hh + 4), desc = dv.getInt16(hh + 6), gap = dv.getInt16(hh + 8);
      const x = (asc - desc + gap) / upm; if (x > 0.8 && x < 2) v = x;
    } catch (e) { /* pakai bawaan */ }
    return (natPdf[name] = v);
  };
  EZ.makePdf = async (dd, fontNames) => {
    const { fonts, vfs: v } = await EZ.pdfFonts(fontNames.concat(['Tinos']));
    return new Promise((res, rej) => {
      try { window.pdfMake.createPdf(dd, null, fonts, v).getBuffer((buf) => res(new Uint8Array(buf))); } catch (e) { rej(e); }
    });
  };

  // ---------- warna ----------
  EZ.rgbToHex = (c) => {
    if (!c) return null; if (c[0] === '#') return c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c.slice(0, 7);
    const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); if (p.length > 3 && p[3] === 0) return null;
    return '#' + p.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
  };
  EZ.roman = (n) => { const r = [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]; let s = ''; for (const [v, l] of r) while (n >= v) { s += l; n -= v; } return s; };

  // navigasi tombol kembali Android
  EZ.backHandlers = [];
  EZ.onBack = (fn) => { EZ.backHandlers.push(fn); return () => { const i = EZ.backHandlers.indexOf(fn); if (i >= 0) EZ.backHandlers.splice(i, 1); }; };
  document.addEventListener('DOMContentLoaded', () => {
    const App = EZ.isNative ? EZ.plugin('App') : null;
    if (App) App.addListener('backButton', () => {
      if (document.fullscreenElement || EZ.$('.present')) { const p = EZ.$('.present'); if (p) p.dispatchEvent(new CustomEvent('ezclose')); return; }
      if (EZ.closeTopModal()) return;
      const h = EZ.backHandlers[EZ.backHandlers.length - 1];
      if (h) h(); else App.minimizeApp();
    });
  });
})();
