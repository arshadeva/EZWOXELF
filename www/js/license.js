/* EZWOXELF — sistem token berbayar.
   - Token dicek terhadap daftar HASH (www/js/tokendb.js). Token asli tidak pernah ada di aplikasi.
   - Masa aktif mulai dihitung saat token PERTAMA KALI dimasukkan. Sebelum dipakai, token tidak kedaluwarsa.
   - Saat waktu habis, aplikasi otomatis keluar (logout) dan kembali ke layar token. */
(function () {
  const { h, icon } = EZ;
  const WA_NUMBER = '62882001454237'; // 0882001454237
  const PLANS = [
    { id: 'W', name: 'Paket Mingguan', days: 7, price: 10000, per: '/ 7 hari', perks: ['Semua fitur Dokumen, Lembar Hitung, Presentasi & PDF', 'Simpan Word, PDF, Excel, PowerPoint', 'Semua template'] },
    { id: 'Y', name: 'Paket Tahunan', days: 365, price: 100000, per: '/ 365 hari', save: 265000, best: true, perks: ['Semua fitur tanpa batas selama 1 tahun', 'Simpan Word, PDF, Excel, PowerPoint', 'Semua template + pembaruan'] },
  ];
  const K_LIC = 'ezw.lic', K_USED = 'ezw.used', K_DEV = 'ezw.dev';

  // ---------- SHA-256 (murni JS, agar jalan di semua WebView) ----------
  function sha256(str) {
    const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    const bytes = new TextEncoder().encode(str);
    const l = bytes.length, nb = ((l + 9 + 63) >> 6) << 6;
    const m = new Uint8Array(nb); m.set(bytes); m[l] = 0x80;
    const dv = new DataView(m.buffer); dv.setUint32(nb - 4, l * 8); dv.setUint32(nb - 8, Math.floor(l / 0x20000000));
    let H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const w = new Uint32Array(64), r = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < nb; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) { const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
      let [a, b, c, d, e, f, g, hh] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (hh + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H = [H[0] + a, H[1] + b, H[2] + c, H[3] + d, H[4] + e, H[5] + f, H[6] + g, H[7] + hh].map((x) => x | 0);
    }
    return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }

  // ---------- database hash ----------
  const DB = window.EZW_TOKENDB;
  const sets = {};
  for (const [t, info] of Object.entries(DB.types)) { const s = new Set(); for (let i = 0; i < info.h.length; i += 24) s.add(info.h.slice(i, i + 24)); sets[t] = s; }
  const norm = (tok) => String(tok || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  function checkToken(tok) {
    const n = norm(tok);
    if (!/^EZW[WMY][A-Z0-9]{16}$/.test(n)) return null;
    const type = n[3];
    const hash = sha256(DB.salt + ':' + n).slice(0, 24);
    if (!sets[type] || !sets[type].has(hash)) return null;
    return { type, hash, days: DB.types[type].days, label: DB.types[type].label };
  }

  // ---------- penyimpanan status lisensi (ditandatangani agar tidak mudah diubah) ----------
  const dev = localStorage.getItem(K_DEV) || (() => { const d = EZ.uid() + EZ.uid(); localStorage.setItem(K_DEV, d); return d; })();
  const sign = (o) => sha256('ezw|' + dev + '|' + [o.hash, o.type, o.act, o.exp].join('|') + '|' + DB.salt).slice(0, 32);
  const readJSON = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const used = () => readJSON(K_USED, {});
  function saveUsed(hash, rec) { const u = used(); u[hash] = rec; localStorage.setItem(K_USED, JSON.stringify(u)); }
  function getLic() {
    const l = readJSON(K_LIC, null);
    if (!l || l.sig !== sign(l)) return null;
    return l;
  }

  const L = (EZ.License = {
    mode: 'none', // 'pro' | 'demo' | 'none'
    lic: null,
    PLANS,
    canSave: () => L.mode === 'pro',
    isDemo: () => L.mode === 'demo',
    remaining() { return L.lic ? L.lic.exp - Date.now() : 0; },
    remainingText() {
      let ms = Math.max(0, L.remaining()); const d = Math.floor(ms / 864e5); ms -= d * 864e5; const hh = Math.floor(ms / 36e5); ms -= hh * 36e5; const mm = Math.floor(ms / 6e4);
      return d > 0 ? `${d} hari ${hh} jam` : hh > 0 ? `${hh} jam ${mm} mnt` : `${mm} menit`;
    },
  });

  function activate(tok) {
    const info = checkToken(tok);
    if (!info) return { ok: false, msg: 'Token tidak valid. Periksa kembali huruf & angkanya.' };
    const now = Date.now();
    const u = used();
    let rec = u[info.hash];
    if (rec) {
      if (now >= rec.exp) return { ok: false, msg: 'Token ini sudah pernah dipakai dan masa aktifnya sudah HABIS (' + EZ.fmtDate(rec.exp) + '). Silakan beli token baru.' };
    } else {
      rec = { act: now, exp: now + info.days * 864e5 }; // waktu mulai dihitung SEKARANG
      saveUsed(info.hash, rec);
    }
    const lic = { hash: info.hash, type: info.type, label: info.label, act: rec.act, exp: rec.exp, last: now };
    lic.sig = sign(lic);
    localStorage.setItem(K_LIC, JSON.stringify(lic));
    L.lic = lic; L.mode = 'pro';
    return { ok: true, lic };
  }

  function logout(reason) {
    localStorage.removeItem(K_LIC);
    L.lic = null; L.mode = 'none';
    L.onLogout && L.onLogout(reason);
  }
  L.logout = logout;

  // cek berkala: waktu habis -> logout otomatis; jam HP dimundurkan -> dikunci
  function tick() {
    if (L.mode !== 'pro' || !L.lic) return;
    const now = Date.now();
    if (now < L.lic.last - 10 * 60 * 1000) { logout('Jam perangkat dimundurkan. Atur tanggal & jam otomatis, lalu masukkan token lagi.'); return; }
    if (now >= L.lic.exp) { logout('Masa aktif token sudah HABIS. Terima kasih sudah memakai EZWOXELF! Silakan beli token baru.'); return; }
    if (now > L.lic.last) { L.lic.last = now; localStorage.setItem(K_LIC, JSON.stringify(L.lic)); }
    L.onTick && L.onTick();
  }
  setInterval(tick, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

  L.init = function () {
    const l = getLic();
    if (l) {
      const u = used()[l.hash];
      if (u && u.exp === l.exp) { L.lic = l; L.mode = 'pro'; tick(); if (L.mode === 'pro') return true; }
      else localStorage.removeItem(K_LIC);
    }
    return false;
  };

  // ---------- layar masuk token ----------
  L.renderLock = function (root, onDone, notice) {
    root.innerHTML = '';
    const inp = h('input', { class: 'token-input', placeholder: 'EZWX-XXXX-XXXX-XXXX-XXXX', maxlength: 32, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false' });
    inp.addEventListener('input', () => {
      const n = norm(inp.value).slice(0, 20);
      const parts = [n.slice(0, 4), n.slice(4, 8), n.slice(8, 12), n.slice(12, 16), n.slice(16, 20)].filter(Boolean);
      inp.value = parts.join('-');
    });
    const go = () => {
      const r = activate(inp.value);
      if (!r.ok) { EZ.toast(r.msg, 'err', 4500); inp.focus(); return; }
      EZ.modal({ title: 'Token aktif', icon: 'check', body: h('div', null, h('p', null, 'Paket: ', h('b', null, r.lic.label)), h('p', null, 'Aktif sampai: ', h('b', null, EZ.fmtDate(r.lic.exp))), h('p', { class: 'small mut' }, 'Waktu berjalan sejak token dimasukkan. Saat habis, aplikasi otomatis keluar.')), buttons: [{ text: 'Mulai pakai', cls: 'pri' }] });
      onDone('pro');
    };
    inp.addEventListener('keydown', (e) => e.key === 'Enter' && go());
    const card = h('div', { class: 'lock-card' },
      h('img', { class: 'big-logo', src: 'img/icon.png', alt: '' }),
      h('h1', null, 'EZWOXELF'),
      h('p', { class: 'mut' }, 'Dokumen • Lembar Hitung • Presentasi • PDF'),
      h('p', { class: 'mut small' }, 'Semua jadi gampang, tinggal pencet tombol.'),
      notice ? h('div', { class: 'chip warn', style: { whiteSpace: 'normal', margin: '10px 0', textAlign: 'left', borderRadius: '10px', padding: '8px 10px' } }, notice) : null,
      inp,
      h('button', { class: 'btn pri big block', onclick: go }, icon('key'), 'Masuk dengan Token'),
      h('div', { class: 'lock-links' },
        h('button', { class: 'btn', onclick: () => L.showPricing() }, icon('tag'), 'Daftar Harga'),
        h('button', { class: 'btn acc', onclick: () => L.showPricing() }, icon('cart'), 'Beli Token')),
      h('button', { class: 'btn ghost block', style: { marginTop: '8px' }, onclick: () => { L.mode = 'demo'; onDone('demo'); } }, icon('play'), 'Coba Demo (tanpa simpan)'),
      h('div', { class: 'lock-note' }, 'Masa aktif token mulai dihitung saat token pertama kali dimasukkan. Token yang belum dipakai tidak akan kedaluwarsa.'),
    );
    root.appendChild(h('div', { class: 'lock' }, card));
    setTimeout(() => inp.focus(), 100);
  };

  // ---------- daftar harga & pembelian ----------
  L.showPricing = function () {
    const grid = h('div', { class: 'plans' });
    for (const p of PLANS) {
      grid.appendChild(h('div', { class: 'plan' + (p.best ? ' best' : '') },
        p.best ? h('div', { class: 'badge' }, icon('crown'), 'PALING HEMAT') : null,
        h('h4', null, p.name),
        h('div', { class: 'price' }, EZ.rupiah(p.price)),
        h('div', { class: 'per' }, p.per),
        p.save ? h('div', { class: 'save' }, 'Hemat ' + EZ.rupiah(p.save)) : h('div', { style: { height: '33px' } }),
        h('ul', null, p.perks.map((x) => h('li', null, x))),
        h('button', { class: 'btn block ' + (p.best ? 'acc' : 'pri'), onclick: () => { m.close(); L.showQris(p); } }, icon('cart'), 'Beli'),
      ));
    }
    const m = EZ.modal({ title: 'Daftar Harga EZWOXELF', body: h('div', null, grid, h('p', { class: 'small mut', style: { textAlign: 'center', marginTop: '12px' } }, 'Bayar lewat QRIS (semua e-wallet & m-banking). Token dikirim lewat WhatsApp.')) });
  };

  L.showQris = function (plan) {
    const msg = `Halo admin EZWOXELF, saya sudah membayar *${plan.name}* sebesar *${EZ.rupiah(plan.price)}* lewat QRIS.\n\nMohon dikirimkan token saya. Bukti pembayaran saya lampirkan. Terima kasih 🙏`;
    const body = h('div', { class: 'qris-box' },
      h('div', { class: 'small mut' }, plan.name),
      h('div', { class: 'amt' }, EZ.rupiah(plan.price)),
      h('img', { src: 'img/qris.jpg', alt: 'QRIS' }),
      h('ol', { class: 'steps' },
        h('li', null, 'Buka aplikasi e-wallet / m-banking (DANA, OVO, GoPay, ShopeePay, BCA, dll).'),
        h('li', null, 'Scan QRIS di atas, masukkan nominal ', h('b', null, EZ.rupiah(plan.price)), '.'),
        h('li', null, 'Screenshot bukti pembayaran.'),
        h('li', null, 'Tekan tombol ', h('b', null, 'Konfirmasi'), ' → kirim bukti lewat WhatsApp.'),
        h('li', null, 'Admin mengirim token. Masukkan token di aplikasi.')),
      h('button', { class: 'btn block', onclick: saveQris }, icon('download'), 'Simpan Gambar QRIS'),
    );
    EZ.modal({
      title: 'Bayar dengan QRIS', body,
      buttons: [
        { text: 'Kembali', onClick: () => L.showPricing() },
        { text: 'Saya Sudah Bayar — Konfirmasi', cls: 'pri', icon: 'wa', onClick: () => { EZ.openExternal('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg)); return false; } },
      ],
    });
  };
  async function saveQris() {
    const r = await fetch('img/qris.jpg'); const b = new Uint8Array(await r.arrayBuffer());
    EZ.saveFile('QRIS-EZWOXELF.jpg', b, 'image/jpeg', { skipLicense: true });
  }

  L.needPro = function (what) {
    EZ.modal({
      title: 'Fitur khusus pengguna token', icon: 'lock',
      body: h('div', null, h('p', null, 'Mode demo tidak bisa ' + (what || 'menyimpan') + '.'), h('p', { class: 'mut small' }, 'Aktifkan token untuk menyimpan ke Word, PDF, Excel, PowerPoint dan memakai semua fitur. Mulai dari ' + EZ.rupiah(10000) + ' / minggu.')),
      buttons: [{ text: 'Nanti' }, { text: 'Masukkan Token', icon: 'key', onClick: () => L.onLogout && L.onLogout(null) }, { text: 'Lihat Harga', cls: 'acc', icon: 'tag', onClick: () => L.showPricing() }],
    });
  };

  L._test = { sha256, checkToken, norm };
})();
