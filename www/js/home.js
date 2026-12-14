/* EZWOXELF — kerangka aplikasi: layar token, beranda, galeri template, file saya, bingkai editor */
(function () {
  const { h, icon } = EZ;
  const app = () => EZ.$('#app');
  const A = (EZ.App = {});
  let editor = null, chipEl = null, unBack = null;
  const KIND = { doc: { label: 'Dokumen', color: '#2563eb', ic: 'doc', short: 'DOC' }, sheet: { label: 'Lembar Hitung', color: '#16a34a', ic: 'sheet', short: 'XLS' }, slides: { label: 'Presentasi', color: '#ea580c', ic: 'slide', short: 'PPT' } };

  function licChip() {
    const L = EZ.License;
    if (L.mode === 'demo') return h('button', { class: 'chip demo', onclick: () => L.showPricing() }, icon('lock'), 'DEMO');
    const c = h('span', { class: 'chip' + (L.remaining() < 864e5 ? ' warn' : ''), title: 'Aktif sampai ' + (L.lic ? EZ.fmtDate(L.lic.exp) : '') }, icon('clock'), L.remainingText());
    chipEl = c; return c;
  }
  EZ.License.onTick = () => { if (chipEl && chipEl.isConnected) { chipEl.lastChild.textContent = EZ.License.remainingText(); chipEl.classList.toggle('warn', EZ.License.remaining() < 864e5); } };
  EZ.License.onLogout = (reason) => { closeEditor(true); A.lock(reason); };

  function demoBanner() {
    if (!EZ.License.isDemo()) return null;
    return h('div', { class: 'demo-banner' }, h('b', null, 'MODE DEMO'), h('span', null, 'Bisa lihat & coba semua fitur, tapi tidak bisa menyimpan / ekspor.'), h('span', { class: 'grow' }),
      h('button', { class: 'btn acc', onclick: () => EZ.License.showPricing() }, icon('cart'), 'Beli Token'), h('button', { class: 'btn', onclick: () => A.lock() }, icon('key'), 'Masukkan Token'));
  }

  A.lock = function (notice) {
    if (unBack) { unBack(); unBack = null; }
    EZ.License.mode = EZ.License.lic ? 'pro' : 'none';
    EZ.License.renderLock(app(), () => A.home(), notice);
  };

  // ---------------- BERANDA ----------------
  let tplCat = 'Semua', tplQuery = '', tplShown = 48;
  A.home = function () {
    closeEditor(true);
    const root = app(); root.innerHTML = '';
    const L = EZ.License;
    const menuBtn = h('button', { class: 'iconbtn', title: 'Menu', onclick: () => accountMenu() }, icon('menu'));
    root.appendChild(h('div', { class: 'topbar' }, h('div', { class: 'logo' }, h('img', { src: 'img/icon.png', alt: '' }), h('span', null, 'EZWOXELF')), h('div', { class: 'grow' }), licChip(), h('button', { class: 'btn hide-m', onclick: () => L.showPricing() }, icon('tag'), 'Harga'), menuBtn));
    const banner = demoBanner(); if (banner) root.appendChild(banner);
    const home = h('div', { class: 'home' }); const w = h('div', { class: 'wrap' }); home.appendChild(w); root.appendChild(home);

    const hour = new Date().getHours();
    w.append(h('div', { class: 'hello' }, icon('hand'), h('span', null, hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 18 ? 'Selamat sore' : 'Selamat malam')), h('div', { class: 'mut' }, 'Mau buat apa hari ini? Pilih di bawah, semuanya tinggal pencet.'));
    const card = (cls, ic, title, sub, fn) => h('button', { class: 'appcard ' + cls, onclick: fn }, h('div', { class: 'ic' }, icon(ic)), h('b', null, title), h('span', null, sub));
    w.appendChild(h('div', { class: 'apps' },
      card('doc', 'doc', 'Dokumen', 'Laporan, surat, makalah (Word)', () => A.openNew('doc')),
      card('sheet', 'sheet', 'Lembar Hitung', 'Tabel & rumus 1 klik (Excel)', () => A.openNew('sheet')),
      card('ppt', 'slide', 'Presentasi', 'Slide & animasi keren (PPT)', () => A.openNew('slides')),
      card('pdf', 'pdf', 'PDF', 'Buat, gabung, ubah PDF', () => A.pdfTools())));
    w.appendChild(h('div', { class: 'row', style: { flexWrap: 'wrap' } }, h('button', { class: 'btn', onclick: () => A.openFile() }, icon('upload'), 'Buka File (Word / Excel / PDF)'), h('button', { class: 'btn', onclick: () => tutorial() }, icon('info'), 'Cara Pakai')));

    // file saya
    const filesBox = h('div', { class: 'files' });
    w.append(h('div', { class: 'sec-title' }, h('h2', null, icon('folder'), 'File Saya')), filesBox);
    if (L.isDemo()) filesBox.appendChild(h('div', { class: 'empty', style: { gridColumn: '1/-1' } }, 'Mode demo tidak menyimpan file. Aktifkan token untuk menyimpan otomatis.'));
    else EZ.store.list().then((list) => {
      if (!list.length) { filesBox.appendChild(h('div', { class: 'empty', style: { gridColumn: '1/-1' } }, 'Belum ada file. Buat baru atau pilih template di bawah.')); return; }
      for (const f of list.slice(0, 30)) {
        const k = KIND[f.type] || KIND.doc;
        filesBox.appendChild(h('div', { class: 'file', onclick: () => A.openStored(f.id) }, h('div', { class: 'fi', style: { background: k.color } }, k.short), h('div', { class: 'meta' }, h('b', null, f.title || 'Tanpa judul'), h('span', null, k.label + ' • ' + EZ.fmtDate(f.updated))),
          h('button', { class: 'iconbtn', title: 'Hapus', onclick: async (e) => { e.stopPropagation(); if (await EZ.confirm('Hapus file "' + f.title + '"?', 'Hapus', true)) { await EZ.store.del(f.id); A.home(); } } }, icon('trash'))));
      }
    });

    // template
    const list = EZ.Templates.list();
    const grid = h('div', { class: 'tgrid' });
    const search = h('input', { placeholder: 'Cari: PKL TKJ, skripsi, laba rugi, surat...', value: tplQuery });
    const searchBox = h('label', { class: 'search' }, icon('search'), search);
    const cats = h('div', { class: 'cats' });
    const more = h('button', { class: 'btn more', onclick: () => { tplShown += 48; renderGrid(); } }, 'Tampilkan lebih banyak');
    const count = h('span', { class: 'mut small' });
    function renderCats() { cats.innerHTML = ''; for (const c of EZ.Templates.CATS) cats.appendChild(h('button', { class: 'cat' + (c === tplCat ? ' on' : ''), onclick: () => { tplCat = c; tplShown = 48; renderCats(); renderGrid(); } }, c)); }
    function filtered() { const q = tplQuery.toLowerCase().split(/\s+/).filter(Boolean); return list.filter((t) => (tplCat === 'Semua' || t.cat === tplCat) && q.every((x) => (t.title + ' ' + t.sub + ' ' + t.cat).toLowerCase().includes(x))); }
    function renderGrid() {
      grid.innerHTML = ''; const f = filtered(); count.textContent = f.length + ' template';
      for (const t of f.slice(0, tplShown)) {
        const k = KIND[t.kind];
        const paper = t.kind === 'slides' ? h('div', { class: 'paper', style: { width: '84px', height: '50px' } }, h('i', { class: 't' }), h('i'), h('i', { style: { width: '60%' } })) : h('div', { class: 'paper' }, h('i', { class: 't' }), h('i'), h('i'), h('i', { style: { width: '70%' } }), h('i'), h('i', { style: { width: '50%' } }));
        grid.appendChild(h('button', { class: 'tcard', onclick: () => A.openTemplate(t.id) }, h('div', { class: 'tthumb', style: { background: `linear-gradient(135deg, ${k.color}, ${k.color}cc)` } }, paper, h('span', { class: 'kind' }, k.short)), h('div', { class: 'tinfo' }, h('b', null, t.title), h('span', null, t.sub))));
      }
      more.style.display = f.length > tplShown ? '' : 'none';
    }
    search.addEventListener('input', EZ.debounce(() => { tplQuery = search.value; tplShown = 48; renderGrid(); }, 200));
    w.append(h('div', { class: 'sec-title' }, h('h2', null, icon('sparkle'), 'Template Siap Pakai ', count), searchBox), cats, grid, more);
    renderCats(); renderGrid();
    w.appendChild(h('p', { class: 'small mut', style: { textAlign: 'center', marginTop: '30px' } }, 'EZWOXELF v' + EZ.VERSION + ' • Semua template adalah kerangka asli yang tinggal diisi.'));
  };

  function accountMenu() {
    const L = EZ.License;
    const body = h('div', null,
      L.lic ? h('div', null, h('p', null, 'Paket: ', h('b', null, L.lic.label)), h('p', null, 'Aktif sejak: ', h('b', null, EZ.fmtDate(L.lic.act))), h('p', null, 'Berakhir: ', h('b', null, EZ.fmtDate(L.lic.exp))), h('p', null, 'Sisa: ', h('b', null, L.remainingText()))) : h('p', null, 'Anda sedang di mode demo.'),
      h('div', { class: 'plist' },
        h('button', { class: 'pitem', onclick: () => { m.close(); L.showPricing(); } }, icon('tag'), 'Daftar Harga & Beli Token'),
        h('button', { class: 'pitem', onclick: () => { m.close(); tutorial(); } }, icon('info'), 'Cara Pakai'),
        h('button', { class: 'pitem', onclick: () => { m.close(); if (L.lic) { EZ.confirm('Keluar dari akun token? Masa aktif tetap berjalan. Anda bisa masuk lagi dengan token yang sama.', 'Keluar').then((ok) => ok && L.logout(null)); } else A.lock(); } }, icon('logout'), L.lic ? 'Keluar (Logout Token)' : 'Masukkan Token')));
    const m = EZ.modal({ title: 'Akun Token', body });
  }
  function tutorial() {
    EZ.modal({ title: 'Cara Pakai EZWOXELF', wide: true, body: h('div', null,
      h('h4', null, icon('doc'), 'Dokumen (seperti Word)'), h('ul', null, h('li', null, 'Klik di teks, lalu tekan tombol H1 (Judul/BAB), 1.1 (Sub Judul), atau 1.1.1 (Sub-sub Judul). Nomor muncul otomatis.'), h('li', null, 'Tekan "Daftar Isi" → daftar isi lengkap dengan nomor halaman langsung jadi dan selalu ter-update.'), h('li', null, 'Tab Halaman → Footer: isi sekali, muncul otomatis di semua halaman + nomor halaman.'), h('li', null, 'Tambah / hapus halaman kosong cukup sekali tekan. Halaman baru dibuat otomatis saat penuh.'), h('li', null, 'Tombol "Gaya Laporan" = Times New Roman 12, spasi 1,5, margin 4-4-3-3 dalam 1 klik.'), h('li', null, 'File → Word (.docx) atau PDF.')),
      h('h4', null, icon('sheet'), 'Lembar Hitung (seperti Excel)'), h('ul', null, h('li', null, 'Blok angka (di HP: tekan "Mode Blok" dulu), lalu tekan tombol + × − ÷. Hasil langsung muncul di kotak sebelahnya.'), h('li', null, 'Blok banyak baris & kolom → hasil dihitung per baris.'), h('li', null, '"Total Kolom" menjumlah semua kolom sekaligus. "Rumus Lain" berisi rumus lengkap dengan contoh.')),
      h('h4', null, icon('slide'), 'Presentasi (seperti PowerPoint)'), h('ul', null, h('li', null, 'Ketuk elemen untuk pilih & geser, ketuk 2x untuk mengetik.'), h('li', null, 'Desain → Latar / Tema, ganti dalam 1 klik. Transisi & Animasi punya puluhan efek keren.'), h('li', null, '"Tombol Navigasi" membuat tombol pindah slide yang bisa diketuk saat presentasi.')),
      h('h4', null, icon('zoomIn'), 'Perbesar / Perkecil'), h('ul', null, h('li', null, 'Cubit layar dengan 2 jari untuk memperbesar atau memperkecil dokumen, tabel, dan slide.'), h('li', null, 'Atau tekan tombol + / − di pojok kanan bawah. Di PC: Ctrl + gulir mouse.')),
      h('h4', null, icon('pdf'), 'PDF'), h('ul', null, h('li', null, 'Tulis di Dokumen lalu simpan PDF, gabung PDF, gambar ke PDF, ambil halaman, PDF ke dokumen.'))), buttons: [{ text: 'Mengerti', cls: 'pri' }] });
  }

  // ---------------- BINGKAI EDITOR ----------------
  function closeEditor(silent) {
    if (!editor) return;
    try { editor.flush && editor.flush(); } catch (e) { /* */ }
    editor.destroy && editor.destroy(); editor = null;
    if (unBack) { unBack(); unBack = null; }
  }
  async function leave() {
    if (editor && EZ.License.isDemo() && editor.isDirty && editor.isDirty()) { if (!(await EZ.confirm('Mode demo: perubahan tidak disimpan. Tetap keluar?', 'Keluar'))) return; }
    A.home();
  }
  function frame(data, E) {
    const root = app(); root.innerHTML = '';
    const k = KIND[data.type] || KIND.doc;
    const title = h('input', { class: 'title-input', value: data.title || 'Tanpa judul', onchange: () => { data.title = title.value; E.flush && E.flush(); } });
    const save = async () => {
      if (!EZ.License.canSave()) return EZ.License.needPro('menyimpan');
      data.title = title.value; await EZ.store.put(E.serialize()); EZ.toast('Tersimpan di "File Saya"', 'ok');
    };
    root.appendChild(h('div', { class: 'topbar' },
      h('button', { class: 'iconbtn', title: 'Kembali', onclick: leave }, icon('back')),
      h('div', { class: 'fi', style: { width: '30px', height: '30px', borderRadius: '8px', background: k.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' } }, icon(k.ic)),
      title, h('div', { class: 'grow' }), h('span', { class: 'hide-m' }, licChip()),
      h('button', { class: 'btn pri', onclick: save }, icon('save'), h('span', { class: 'hide-m' }, 'Simpan'))));
    const banner = demoBanner(); if (banner) root.appendChild(banner);
    E.el.classList.add('k-' + data.type);
    root.appendChild(E.el);
    editor = E;
    unBack = EZ.onBack(leave);
    return { getTitle: () => title.value, setTitle: (t) => { title.value = t; data.title = t; }, save };
  }
  function openData(data) {
    const ctxRef = {}; const ctx = { getTitle: () => ctxRef.c.getTitle(), setTitle: (t) => ctxRef.c.setTitle(t), save: () => ctxRef.c.save() };
    const mod = data.type === 'sheet' ? EZ.Sheet : data.type === 'slides' ? EZ.Slides : EZ.Doc;
    closeEditor(true);
    const E = mod.open(data, ctx);
    ctxRef.c = frame(data, E);
    requestAnimationFrame(() => E.init());
    if (EZ.License.canSave()) EZ.store.put(E.serialize());
    return E;
  }
  A.openDoc = (d) => openData(d);
  A.openNew = function (type, title, after) {
    const d = type === 'sheet' ? EZ.Sheet.newDoc(title) : type === 'slides' ? EZ.Slides.newDoc(title) : EZ.Doc.newDoc(title);
    const E = openData(d); if (after) setTimeout(() => after(E), 200); return E;
  };
  A.openStored = async (id) => { const d = await EZ.store.get(id); if (d) openData(d); };
  A.openTemplate = (id) => {
    const done = EZ.loading('Menyiapkan template...');
    setTimeout(() => { try { const d = EZ.Templates.build(id); done(); openData(d); EZ.toast('Template siap. Ganti teks [di dalam kurung] dengan data Anda.', '', 4500); } catch (e) { done(); console.error(e); EZ.toast('Gagal membuka template: ' + e.message, 'err'); } }, 50);
  };
  A.openFile = async function () {
    const f = await EZ.pickFile('.docx,.xlsx,.xls,.csv,.ods,.pdf'); if (!f) return;
    const ext = f.name.split('.').pop().toLowerCase();
    if (ext === 'docx') A.openNew('doc', f.name.replace(/\.docx$/i, ''), (E) => E.importDocx(f));
    else if (['xlsx', 'xls', 'csv', 'ods'].includes(ext)) A.openNew('sheet', f.name.replace(/\.[^.]+$/, ''), (E) => E.importFile(f));
    else if (ext === 'pdf') EZ.PdfTools.viewPdf(f);
    else EZ.toast('Jenis file belum didukung', 'err');
  };
  A.pdfTools = function () {
    closeEditor(true);
    const root = app(); root.innerHTML = '';
    root.appendChild(h('div', { class: 'topbar' }, h('button', { class: 'iconbtn', onclick: () => A.home() }, icon('back')), h('div', { class: 'logo', style: { color: 'var(--red)' } }, icon('pdf'), 'PDF'), h('div', { class: 'grow' }), licChip()));
    const banner = demoBanner(); if (banner) root.appendChild(banner);
    const body = h('div', { class: 'home' }); root.appendChild(body); EZ.PdfTools.view(body);
    unBack = EZ.onBack(() => A.home());
  };
  A.showPanel = function (title, el, actions = []) {
    closeEditor(true);
    const root = app(); root.innerHTML = '';
    root.appendChild(h('div', { class: 'topbar' }, h('button', { class: 'iconbtn', onclick: () => A.pdfTools() }, icon('back')), h('b', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, title), h('div', { class: 'grow' }), ...actions.map((a) => h('button', { class: 'btn', onclick: a.fn }, icon(a.icon), h('span', { class: 'hide-m' }, a.label)))));
    root.appendChild(el);
    unBack = EZ.onBack(() => A.pdfTools());
  };

  // ---------------- MULAI ----------------
  window.addEventListener('beforeunload', () => { try { editor && editor.flush && editor.flush(); } catch (e) { /* */ } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) try { editor && editor.flush && editor.flush(); } catch (e) { /* */ } });
  window.addEventListener('DOMContentLoaded', () => {
    if (EZ.License.init()) A.home(); else A.lock();
  });
})();
