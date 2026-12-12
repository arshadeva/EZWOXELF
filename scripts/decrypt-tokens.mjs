// Buka daftar token terenkripsi milik pemilik EZWOXELF.
// Pakai:  node scripts/decrypt-tokens.mjs                  (akan ditanya kata sandi)
//   atau  EZW_PASS="..." node scripts/decrypt-tokens.mjs > token.csv
import crypto from 'node:crypto';
import fs from 'node:fs';
import readline from 'node:readline';
const enc = JSON.parse(fs.readFileSync(new URL('../tokens/tokens.enc', import.meta.url), 'utf8'));
async function ask() {
  if (process.env.EZW_PASS) return process.env.EZW_PASS;
  const rl = readline.createInterface({ input: process.stdin, output: process.stderr });
  return new Promise((res) => rl.question('Kata sandi token: ', (a) => { rl.close(); res(a); }));
}
const pass = await ask();
const { N, r, p, salt } = enc.kdf;
const key = crypto.scryptSync(pass, Buffer.from(salt, 'base64'), 32, { N, r, p, maxmem: 256 * 1024 * 1024 });
try {
  const d = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(enc.iv, 'base64'));
  d.setAuthTag(Buffer.from(enc.tag, 'base64'));
  process.stdout.write(Buffer.concat([d.update(Buffer.from(enc.data, 'base64')), d.final()]).toString('utf8'));
} catch { console.error('Kata sandi salah.'); process.exit(1); }
