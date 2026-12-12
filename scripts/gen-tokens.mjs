// Generator token EZWOXELF. Jalankan SEKALI saja (menjalankan ulang = semua token lama TIDAK berlaku lagi):
//   EZW_PASS="kata-sandi-rahasia" node scripts/gen-tokens.mjs <folder-output-plaintext>
// Hasil:
//   www/js/tokendb.js  : hanya HASH SHA-256 dari token (aman dipublikasikan, tidak bisa dibalik)
//   tokens/tokens.enc  : daftar token asli, dienkripsi AES-256-GCM + scrypt (hanya pemegang sandi yang bisa membuka)
//   <folder-output>/   : salinan plaintext untuk pemilik (JANGAN di-commit)
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const pass = process.env.EZW_PASS;
const outDir = process.argv[2];
if (!pass || pass.length < 16 || !outDir) { console.error('Butuh EZW_PASS (>=16 karakter) dan folder output'); process.exit(1); }
const ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // 32 karakter, tanpa 0/O/1/I agar tidak tertukar
const COUNT = 1500;
const TYPES = { W: { label: 'Mingguan', days: 7 }, M: { label: 'Bulanan', days: 30 }, Y: { label: 'Tahunan', days: 365 } };
const salt = crypto.randomBytes(16).toString('hex');
const seen = new Set();
const rnd = () => { const b = crypto.randomBytes(16); let s = ''; for (const x of b) s += ALPHA[x & 31]; return s; }; // 16 x 5 bit = 80 bit acak
const list = [];
const db = { v: 1, salt, types: {} };
for (const [t, info] of Object.entries(TYPES)) {
  const hashes = [];
  for (let i = 0; i < COUNT; i++) {
    let tok;
    do { const r = rnd(); tok = `EZW${t}-${r.slice(0, 4)}-${r.slice(4, 8)}-${r.slice(8, 12)}-${r.slice(12, 16)}`; } while (seen.has(tok));
    seen.add(tok);
    hashes.push(crypto.createHash('sha256').update(salt + ':' + tok.replace(/-/g, '')).digest('hex').slice(0, 24));
    list.push({ no: list.length + 1, tipe: info.label, durasi_hari: info.days, token: tok });
  }
  hashes.sort();
  db.types[t] = { label: info.label, days: info.days, h: hashes.join('') };
}
fs.writeFileSync('www/js/tokendb.js', '/* EZWOXELF token database: hanya hash SHA-256 (tidak bisa dibalik menjadi token) */\nwindow.EZW_TOKENDB=' + JSON.stringify(db) + ';\n');
const csv = 'no,tipe,durasi_hari,token\n' + list.map((r) => `${r.no},${r.tipe},${r.durasi_hari},${r.token}`).join('\n') + '\n';
const kSalt = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const N = 1 << 17, r = 8, p = 1;
const key = crypto.scryptSync(pass, kSalt, 32, { N, r, p, maxmem: 256 * 1024 * 1024 });
const c = crypto.createCipheriv('aes-256-gcm', key, iv);
const data = Buffer.concat([c.update(csv, 'utf8'), c.final()]);
fs.mkdirSync('tokens', { recursive: true });
fs.writeFileSync('tokens/tokens.enc', JSON.stringify({ app: 'EZWOXELF', alg: 'AES-256-GCM', kdf: { name: 'scrypt', N, r, p, salt: kSalt.toString('base64') }, iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), data: data.toString('base64') }, null, 1));
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'EZWOXELF-TOKENS.csv'), csv);
console.log('OK', list.length, 'token dibuat');
