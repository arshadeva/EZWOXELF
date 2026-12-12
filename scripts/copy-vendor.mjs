import { fileURLToPath } from 'node:url';
// Menyalin library pihak ketiga & font ke www/ (aplikasi berjalan 100% offline)
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nm = (p) => path.join(root, 'node_modules', p);
const out = (p) => path.join(root, 'www', p);
fs.mkdirSync(out('vendor'), { recursive: true });
fs.mkdirSync(out('fonts'), { recursive: true });
const libs = {
  'docx/dist/index.iife.js': 'docx.js',
  'pdfmake/build/pdfmake.min.js': 'pdfmake.min.js',
  'xlsx/dist/xlsx.full.min.js': 'xlsx.full.min.js',
  'pptxgenjs/dist/pptxgen.bundle.js': 'pptxgen.bundle.js',
  'mammoth/mammoth.browser.min.js': 'mammoth.browser.min.js',
  'pdfjs-dist/build/pdf.min.js': 'pdf.min.js',
  'pdfjs-dist/build/pdf.worker.min.js': 'pdf.worker.min.js',
  'pdf-lib/dist/pdf-lib.min.js': 'pdf-lib.min.js',
};
for (const [src, dst] of Object.entries(libs)) fs.copyFileSync(nm(src), out('vendor/' + dst));
const fonts = { Tinos: 'tinos', Arimo: 'arimo', Cousine: 'cousine', Carlito: 'carlito', Caladea: 'caladea', Gelasio: 'gelasio', EBGaramond: 'eb-garamond', Poppins: 'poppins', Montserrat: 'montserrat', Lora: 'lora' };
const styles = { Regular: '400Regular', Italic: '400Regular_Italic', Bold: '700Bold', BoldItalic: '700Bold_Italic' };
for (const [name, pkg] of Object.entries(fonts)) {
  for (const [st, dir] of Object.entries(styles)) {
    const d = nm(`@expo-google-fonts/${pkg}/${dir}`);
    const f = fs.readdirSync(d).find((x) => x.endsWith('.ttf'));
    fs.copyFileSync(path.join(d, f), out(`fonts/${name}-${st}.ttf`));
  }
}
console.log('vendor + fonts disalin.');
