/* EZWOXELF — Alat PDF: buat, lihat, ubah ke dokumen, gabung, gambar → PDF, ambil halaman */
(function () {
  const { h, icon } = EZ;
  EZ.PdfTools = {};
  function pdfjs() { const P = window.pdfjsLib; if (P && !P.GlobalWorkerOptions.workerSrc) P.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js'; return P; }

  EZ.PdfTools.view = function (root) {
    const tool = (ic, title, desc, fn) => h('button', { class: 'ptool', onclick: fn }, h('div', { class: 'ic' }, icon(ic)), h('div', null, h('b', null, title), h('span', null, desc)));
    root.appendChild(h('div', { class: 'wrap' },
      h('div', { class: 'sec-title' }, h('h2', null, 'Alat PDF')),
      h('p', { class: 'mut' }, 'Membuat PDF sama mudahnya dengan membuat dokumen: tulis di editor Dokumen lalu tekan File → PDF.'),
      h('div', { class: 'pdf-tools' },
        tool('doc', 'Buat Dokumen PDF', 'Tulis seperti di Word, simpan sebagai PDF', () => EZ.App.openNew('doc', 'Dokumen PDF')),
        tool('pdf', 'Lihat PDF', 'Buka & baca file PDF', () => viewPdf()),
        tool('file', 'PDF → Dokumen (edit)', 'Ambil teks PDF supaya bisa diedit', () => pdfToDoc()),
        tool('merge', 'Gabung PDF', 'Satukan beberapa PDF jadi satu', () => mergePdf()),
        tool('image', 'Gambar → PDF', 'Foto / scan jadi satu PDF', () => imagesToPdf()),
        tool('split', 'Ambil Halaman PDF', 'Pilih halaman tertentu saja', () => extractPages()),
        tool('upload', 'Word → PDF', 'Buka file .docx lalu simpan PDF', () => EZ.App.openNew('doc', 'Dokumen dari Word', (E) => E.importDocx())),
      )));
  };

  async function loadPdf(file) { const P = pdfjs(); return P.getDocument({ data: new Uint8Array(await EZ.readFile(file)) }).promise; }

  async function viewPdf(file) {
    if (!file) file = await EZ.pickFile('application/pdf,.pdf'); if (!file) return;
    const done = EZ.loading('Membuka PDF...');
    try {
      const pdf = await loadPdf(file);
      const inner = h('div', { class: 'pdf-pages' }); const view = h('div', { class: 'pdf-view' }, inner);
      let z = 1; const zl = h('span', null, '100%');
      const setZ = (v) => { z = Math.max(0.5, Math.min(4, v)); inner.style.zoom = z; zl.textContent = Math.round(z * 100) + '%'; };
      EZ.pinchZoom(view, { get: () => z, set: setZ, min: 0.5, max: 4 });
      const zoomBox = h('div', { class: 'doc-zoom' }, h('button', { class: 'iconbtn', onclick: () => setZ(z - 0.25) }, EZ.icon('zoomOut')), h('button', { class: 'zl', onclick: () => setZ(1) }, EZ.icon('fit'), zl), h('button', { class: 'iconbtn', onclick: () => setZ(z + 0.25) }, EZ.icon('zoomIn')));
      EZ.App.showPanel(file.name, h('div', { class: 'pdf-wrap' }, view, zoomBox), [{ label: 'Ubah ke Dokumen', icon: 'doc', fn: () => pdfToDoc(file) }]);
      done();
      for (let i = 1; i <= pdf.numPages; i++) {
        const pg = await pdf.getPage(i); const vp = pg.getViewport({ scale: 1.6 });
        const c = h('canvas', { width: vp.width, height: vp.height }); inner.appendChild(c);
        await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      }
    } catch (e) { done(); EZ.toast('Gagal membuka PDF: ' + e.message, 'err'); }
  }
  async function pdfToDoc(file) {
    if (!file) file = await EZ.pickFile('application/pdf,.pdf'); if (!file) return;
    const done = EZ.loading('Mengambil teks dari PDF...');
    try {
      const pdf = await loadPdf(file); const pages = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const tc = await (await pdf.getPage(i)).getTextContent();
        // susun baris berdasarkan posisi Y
        const lines = []; let lastY = null, cur = '';
        for (const it of tc.items) { const y = Math.round(it.transform[5]); if (lastY !== null && Math.abs(y - lastY) > 3) { lines.push(cur); cur = ''; } cur += (cur && !cur.endsWith(' ') && !it.str.startsWith(' ') && it.str ? ' ' : '') + it.str; lastY = y; }
        if (cur) lines.push(cur);
        // gabungkan baris menjadi paragraf
        const paras = []; let p = '';
        for (const l of lines) { const t = l.trim(); if (!t) { if (p) { paras.push(p); p = ''; } continue; } p += (p ? ' ' : '') + t; if (/[.:!?]$/.test(t) && t.length < 90) { paras.push(p); p = ''; } }
        if (p) paras.push(p);
        pages.push({ hard: i > 1, html: paras.map((x) => '<p>' + EZ.esc(x) + '</p>').join('') || '<p><br></p>' });
      }
      done();
      const doc = EZ.Doc.newDoc(file.name.replace(/\.pdf$/i, '')); doc.pages = pages; doc.settings.footer.pageNum = true;
      EZ.App.openDoc(doc);
      EZ.toast('Teks PDF siap diedit. Simpan lagi lewat File → PDF/Word.', 'ok', 4000);
    } catch (e) { done(); EZ.toast('Gagal: ' + e.message, 'err'); }
  }
  async function mergePdf() {
    const list = [];
    const box = h('div'); const ul = h('div', { class: 'plist' });
    const render = () => { ul.innerHTML = ''; if (!list.length) ul.appendChild(h('div', { class: 'empty' }, 'Belum ada file. Tekan "Tambah PDF".')); list.forEach((f, i) => ul.appendChild(h('div', { class: 'pitem' }, h('b', { class: 'grow', style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, (i + 1) + '. ' + f.name), h('button', { class: 'iconbtn', onclick: () => { if (i) { [list[i - 1], list[i]] = [list[i], list[i - 1]]; render(); } } }, icon('up')), h('button', { class: 'iconbtn', onclick: () => { list.splice(i, 1); render(); } }, icon('trash'))))); };
    box.append(h('button', { class: 'btn', onclick: async () => { const fs = await EZ.pickFile('application/pdf,.pdf', true); if (fs) { list.push(...fs); render(); } } }, icon('plus'), 'Tambah PDF'), ul);
    render();
    EZ.modal({ title: 'Gabung PDF', body: box, buttons: [{ text: 'Batal' }, { text: 'Gabungkan & Simpan', cls: 'pri', onClick: async () => {
      if (list.length < 2) { EZ.toast('Pilih minimal 2 file PDF'); return false; }
      if (!EZ.License.canSave()) { EZ.License.needPro('menyimpan PDF'); return false; }
      const done = EZ.loading('Menggabungkan...');
      try { const { PDFDocument } = window.PDFLib; const out = await PDFDocument.create(); for (const f of list) { const src = await PDFDocument.load(await EZ.readFile(f), { ignoreEncryption: true }); const pgs = await out.copyPages(src, src.getPageIndices()); pgs.forEach((p) => out.addPage(p)); } const b = await out.save(); done(); EZ.saveFile('Gabungan.pdf', b, 'application/pdf'); }
      catch (e) { done(); EZ.toast('Gagal: ' + e.message, 'err'); return false; }
    } }] });
  }
  async function imagesToPdf() {
    const files = await EZ.pickFile('image/*', true); if (!files || !files.length) return;
    if (!EZ.License.canSave()) return EZ.License.needPro('menyimpan PDF');
    const done = EZ.loading('Membuat PDF dari ' + files.length + ' gambar...');
    try {
      const { PDFDocument } = window.PDFLib; const doc = await PDFDocument.create(); const A4 = [595.28, 841.89];
      for (const f of files) {
        // ubah semua gambar ke JPEG agar didukung
        const url = await EZ.readFile(f, 'dataurl'); const im = await new Promise((r) => { const x = new Image(); x.onload = () => r(x); x.onerror = () => r(null); x.src = url; }); if (!im) continue;
        const c = document.createElement('canvas'); const k = Math.min(1, 2000 / Math.max(im.width, im.height)); c.width = im.width * k; c.height = im.height * k; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
        const jpg = await doc.embedJpg(EZ.dataUrlToBytes(c.toDataURL('image/jpeg', 0.9)));
        const land = c.width > c.height; const [pw, ph] = land ? [A4[1], A4[0]] : A4; const m = 24; const s = Math.min((pw - 2 * m) / c.width, (ph - 2 * m) / c.height);
        const pg = doc.addPage([pw, ph]); pg.drawImage(jpg, { x: (pw - c.width * s) / 2, y: (ph - c.height * s) / 2, width: c.width * s, height: c.height * s });
      }
      const b = await doc.save(); done(); EZ.saveFile('Gambar-ke-PDF.pdf', b, 'application/pdf');
    } catch (e) { done(); EZ.toast('Gagal: ' + e.message, 'err'); }
  }
  async function extractPages() {
    const f = await EZ.pickFile('application/pdf,.pdf'); if (!f) return;
    const { PDFDocument } = window.PDFLib; const src = await PDFDocument.load(await EZ.readFile(f), { ignoreEncryption: true }); const n = src.getPageCount();
    const v = await EZ.form('Ambil Halaman (' + n + ' halaman)', [{ key: 'r', label: 'Halaman yang diambil', value: '1-' + Math.min(n, 3), hint: 'Contoh: 1-3, 5, 8-10' }], 'Simpan');
    if (!v) return; if (!EZ.License.canSave()) return EZ.License.needPro('menyimpan PDF');
    const idx = []; for (const part of v.r.split(',')) { const m = part.trim().match(/^(\d+)(?:-(\d+))?$/); if (!m) continue; const a = +m[1], b = +(m[2] || m[1]); for (let i = a; i <= b; i++) if (i >= 1 && i <= n) idx.push(i - 1); }
    if (!idx.length) return EZ.toast('Halaman tidak valid', 'err');
    const out = await PDFDocument.create(); (await out.copyPages(src, idx)).forEach((p) => out.addPage(p));
    EZ.saveFile(f.name.replace(/\.pdf$/i, '') + '-hal.pdf', await out.save(), 'application/pdf');
  }
  EZ.PdfTools.viewPdf = viewPdf;
})();
