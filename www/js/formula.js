/* EZWOXELF — mesin rumus lembar hitung (mirip Excel) */
(function () {
  const F = (EZ.Formula = {});
  const ERR = (e) => ({ err: e });
  const isErr = (v) => v && typeof v === 'object' && 'err' in v;
  F.isErr = isErr;
  F.colName = (i) => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  F.colIndex = (s) => { let n = 0; for (const ch of s.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64); return n - 1; };
  F.addr = (c, r) => F.colName(c) + (r + 1);
  F.parseAddr = (a) => { const m = /^\$?([A-Z]+)\$?(\d+)$/i.exec(a); return m ? { c: F.colIndex(m[1]), r: Number(m[2]) - 1 } : null; };

  // ---------- tokenizer ----------
  function tokenize(src) {
    const t = []; let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/[0-9.]/.test(ch)) { const m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(src.slice(i)); t.push({ t: 'num', v: parseFloat(m[0]) }); i += m[0].length; continue; }
      if (ch === '"') { let j = i + 1, s = ''; while (j < src.length) { if (src[j] === '"') { if (src[j + 1] === '"') { s += '"'; j += 2; continue; } break; } s += src[j++]; } t.push({ t: 'str', v: s }); i = j + 1; continue; }
      const rm = /^\$?([A-Z]{1,3})\$?(\d+)(:\$?([A-Z]{1,3})\$?(\d+))?/i.exec(src.slice(i));
      if (rm && !/^[A-Z0-9_.(]/i.test(src[i + rm[0].length] || '')) {
        if (rm[3]) t.push({ t: 'range', a: { c: F.colIndex(rm[1]), r: rm[2] - 1 }, b: { c: F.colIndex(rm[4]), r: rm[5] - 1 } });
        else t.push({ t: 'ref', c: F.colIndex(rm[1]), r: rm[2] - 1 });
        i += rm[0].length; continue;
      }
      const im = /^[A-Z_][A-Z0-9_.]*/i.exec(src.slice(i));
      if (im) { t.push({ t: 'id', v: im[0].toUpperCase() }); i += im[0].length; continue; }
      const two = src.slice(i, i + 2);
      if (['<=', '>=', '<>'].includes(two)) { t.push({ t: 'op', v: two }); i += 2; continue; }
      if ('+-*/^&=<>%'.includes(ch)) { t.push({ t: 'op', v: ch }); i++; continue; }
      if (ch === '(' || ch === ')') { t.push({ t: ch }); i++; continue; }
      if (ch === ',' || ch === ';') { t.push({ t: ',' }); i++; continue; }
      throw new Error('Karakter tidak dikenal: ' + ch);
    }
    return t;
  }

  // ---------- parser ----------
  function parse(src) {
    const tk = tokenize(src); let p = 0;
    const peek = () => tk[p], next = () => tk[p++];
    const isOp = (v) => peek() && peek().t === 'op' && peek().v === v;
    function cmp() { let l = cat(); while (peek() && peek().t === 'op' && ['=', '<>', '<', '>', '<=', '>='].includes(peek().v)) { const o = next().v; l = { k: 'bin', o, l, r: cat() }; } return l; }
    function cat() { let l = add(); while (isOp('&')) { next(); l = { k: 'bin', o: '&', l, r: add() }; } return l; }
    function add() { let l = mul(); while (isOp('+') || isOp('-')) { const o = next().v; l = { k: 'bin', o, l, r: mul() }; } return l; }
    function mul() { let l = pow(); while (isOp('*') || isOp('/')) { const o = next().v; l = { k: 'bin', o, l, r: pow() }; } return l; }
    function pow() { let l = un(); while (isOp('^')) { next(); l = { k: 'bin', o: '^', l, r: un() }; } return l; }
    function un() { if (isOp('-')) { next(); return { k: 'neg', e: un() }; } if (isOp('+')) { next(); return un(); } return pct(); }
    function pct() { let e = prim(); while (isOp('%')) { next(); e = { k: 'pct', e }; } return e; }
    function prim() {
      const x = next(); if (!x) throw new Error('Rumus tidak lengkap');
      if (x.t === 'num') return { k: 'num', v: x.v };
      if (x.t === 'str') return { k: 'str', v: x.v };
      if (x.t === 'ref') return { k: 'ref', c: x.c, r: x.r };
      if (x.t === 'range') return { k: 'range', a: x.a, b: x.b };
      if (x.t === '(') { const e = cmp(); if (!peek() || next().t !== ')') throw new Error('Kurung tidak ditutup'); return e; }
      if (x.t === 'id') {
        if (peek() && peek().t === '(') {
          next(); const args = [];
          if (peek() && peek().t !== ')') { args.push(cmp()); while (peek() && peek().t === ',') { next(); args.push(cmp()); } }
          if (!peek() || next().t !== ')') throw new Error('Kurung fungsi tidak ditutup');
          return { k: 'fn', n: x.v, args };
        }
        if (x.v === 'TRUE' || x.v === 'BENAR') return { k: 'bool', v: true };
        if (x.v === 'FALSE' || x.v === 'SALAH') return { k: 'bool', v: false };
        throw new Error('Nama tidak dikenal: ' + x.v);
      }
      throw new Error('Rumus salah');
    }
    const e = cmp(); if (p < tk.length) throw new Error('Rumus salah di dekat: ' + (tk[p].v || tk[p].t));
    return e;
  }
  const cache = new Map();
  F.parse = (src) => { if (!cache.has(src)) { try { cache.set(src, parse(src)); } catch (e) { cache.set(src, { k: 'perr', m: e.message }); } } return cache.get(src); };

  // ---------- nilai ----------
  const num = (v) => { if (isErr(v)) return v; if (typeof v === 'number') return v; if (typeof v === 'boolean') return v ? 1 : 0; if (v === '' || v == null) return 0; const n = F.toNumber(v); return n == null ? ERR('#VALUE!') : n; };
  const str = (v) => (v == null ? '' : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : typeof v === 'number' ? F.numStr(v) : String(v));
  const truthy = (v) => (typeof v === 'string' ? v !== '' && v.toUpperCase() !== 'FALSE' : !!v);
  F.numStr = (n) => (Number.isInteger(n) ? String(n) : String(+n.toPrecision(15)));
  // terima "1000", "1.5", "12,5", "1.000.000", "Rp 10.000", "15%"
  F.toNumber = (s) => {
    if (typeof s === 'number') return s; if (typeof s !== 'string') return null;
    let x = s.trim(); if (!x) return null;
    let pc = false; if (x.endsWith('%')) { pc = true; x = x.slice(0, -1).trim(); }
    x = x.replace(/^rp\.?\s*/i, '');
    let n = null;
    if (/^[-+]?\d+(\.\d+)?(e[-+]?\d+)?$/i.test(x)) n = parseFloat(x);
    else if (/^[-+]?\d{1,3}(\.\d{3})+(,\d+)?$/.test(x)) n = parseFloat(x.replace(/\./g, '').replace(',', '.'));
    else if (/^[-+]?\d+,\d+$/.test(x)) n = parseFloat(x.replace(',', '.'));
    else if (/^[-+]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(x)) n = parseFloat(x.replace(/,/g, ''));
    if (n == null || isNaN(n)) return null;
    return pc ? n / 100 : n;
  };
  function flat(args, ctx, out = []) {
    for (const a of args) {
      if (a.k === 'range') { const g = ctx.range(a.a, a.b); for (const row of g) for (const v of row) out.push({ v, ref: true }); }
      else out.push({ v: ev(a, ctx), ref: a.k === 'ref' });
    }
    return out;
  }
  const nums = (args, ctx) => { const o = []; for (const x of flat(args, ctx)) { if (isErr(x.v)) return x.v; if (typeof x.v === 'number') o.push(x.v); else if (!x.ref && x.v !== '' && x.v != null) { const n = num(x.v); if (isErr(n)) return n; o.push(n); } } return o; };
  function crit(c) {
    if (typeof c === 'number') return (v) => num(v) === c;
    const m = /^(<=|>=|<>|<|>|=)?(.*)$/.exec(String(c)); const op = m[1] || '=', rhs = m[2]; const rn = F.toNumber(rhs);
    return (v) => {
      if (rn != null && (typeof v === 'number' || F.toNumber(v) != null)) { const a = num(v); return op === '=' ? a === rn : op === '<>' ? a !== rn : op === '<' ? a < rn : op === '>' ? a > rn : op === '<=' ? a <= rn : a >= rn; }
      const a = str(v).toLowerCase(), b = rhs.toLowerCase();
      const re = new RegExp('^' + b.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
      return op === '<>' ? !re.test(a) : op === '=' ? re.test(a) : op === '<' ? a < b : op === '>' ? a > b : op === '<=' ? a <= b : a >= b;
    };
  }
  const R = (args, ctx, i) => (args[i] && args[i].k === 'range' ? ctx.range(args[i].a, args[i].b) : [[ev(args[i], ctx)]]);
  const FN = {
    SUM: (a, c) => { const n = nums(a, c); return isErr(n) ? n : n.reduce((x, y) => x + y, 0); },
    PRODUCT: (a, c) => { const n = nums(a, c); return isErr(n) ? n : n.length ? n.reduce((x, y) => x * y, 1) : 0; },
    AVERAGE: (a, c) => { const n = nums(a, c); return isErr(n) ? n : n.length ? n.reduce((x, y) => x + y, 0) / n.length : ERR('#DIV/0!'); },
    MIN: (a, c) => { const n = nums(a, c); return isErr(n) ? n : n.length ? Math.min(...n) : 0; },
    MAX: (a, c) => { const n = nums(a, c); return isErr(n) ? n : n.length ? Math.max(...n) : 0; },
    COUNT: (a, c) => flat(a, c).filter((x) => typeof x.v === 'number').length,
    COUNTA: (a, c) => flat(a, c).filter((x) => x.v !== '' && x.v != null).length,
    COUNTBLANK: (a, c) => flat(a, c).filter((x) => x.v === '' || x.v == null).length,
    MEDIAN: (a, c) => { const n = nums(a, c); if (isErr(n)) return n; if (!n.length) return ERR('#NUM!'); n.sort((x, y) => x - y); const m = n.length >> 1; return n.length % 2 ? n[m] : (n[m - 1] + n[m]) / 2; },
    IF: (a, c) => { const t = ev(a[0], c); if (isErr(t)) return t; return truthy(t) ? (a[1] ? ev(a[1], c) : true) : a[2] ? ev(a[2], c) : false; },
    IFERROR: (a, c) => { const v = ev(a[0], c); return isErr(v) ? ev(a[1], c) : v; },
    AND: (a, c) => flat(a, c).every((x) => truthy(x.v)), OR: (a, c) => flat(a, c).some((x) => truthy(x.v)), NOT: (a, c) => !truthy(ev(a[0], c)),
    ROUND: (a, c) => { const n = num(ev(a[0], c)), d = a[1] ? num(ev(a[1], c)) : 0; if (isErr(n)) return n; const f = 10 ** d; return Math.round(n * f + Math.sign(n) * 1e-9) / f; },
    ROUNDUP: (a, c) => { const n = num(ev(a[0], c)), d = a[1] ? num(ev(a[1], c)) : 0; const f = 10 ** d; return Math.sign(n) * Math.ceil(Math.abs(n) * f - 1e-9) / f; },
    ROUNDDOWN: (a, c) => { const n = num(ev(a[0], c)), d = a[1] ? num(ev(a[1], c)) : 0; const f = 10 ** d; return Math.sign(n) * Math.floor(Math.abs(n) * f + 1e-9) / f; },
    INT: (a, c) => Math.floor(num(ev(a[0], c))), ABS: (a, c) => Math.abs(num(ev(a[0], c))),
    SQRT: (a, c) => { const n = num(ev(a[0], c)); return n < 0 ? ERR('#NUM!') : Math.sqrt(n); },
    POWER: (a, c) => num(ev(a[0], c)) ** num(ev(a[1], c)),
    MOD: (a, c) => { const x = num(ev(a[0], c)), y = num(ev(a[1], c)); return y === 0 ? ERR('#DIV/0!') : x - y * Math.floor(x / y); },
    PI: () => Math.PI,
    CONCAT: (a, c) => flat(a, c).map((x) => str(x.v)).join(''), CONCATENATE: (a, c) => flat(a, c).map((x) => str(x.v)).join(''),
    UPPER: (a, c) => str(ev(a[0], c)).toUpperCase(), LOWER: (a, c) => str(ev(a[0], c)).toLowerCase(),
    PROPER: (a, c) => str(ev(a[0], c)).toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase()),
    LEN: (a, c) => str(ev(a[0], c)).length, TRIM: (a, c) => str(ev(a[0], c)).trim().replace(/\s+/g, ' '),
    LEFT: (a, c) => str(ev(a[0], c)).slice(0, a[1] ? num(ev(a[1], c)) : 1), RIGHT: (a, c) => { const s = str(ev(a[0], c)), n = a[1] ? num(ev(a[1], c)) : 1; return n ? s.slice(-n) : ''; },
    MID: (a, c) => { const s = str(ev(a[0], c)); const st = num(ev(a[1], c)) - 1; return s.substr(st, num(ev(a[2], c))); },
    TODAY: () => { const d = new Date(); return d.toLocaleDateString('id-ID'); }, NOW: () => new Date().toLocaleString('id-ID'),
    SUMIF: (a, c) => { const rg = R(a, c, 0), cr = crit(ev(a[1], c)), sr = a[2] ? R(a, c, 2) : rg; let s = 0; rg.forEach((row, i) => row.forEach((v, j) => { if (cr(v)) { const x = sr[i] && sr[i][j]; if (typeof x === 'number') s += x; } })); return s; },
    COUNTIF: (a, c) => { const rg = R(a, c, 0), cr = crit(ev(a[1], c)); let n = 0; rg.forEach((row) => row.forEach((v) => { if (cr(v)) n++; })); return n; },
    AVERAGEIF: (a, c) => { const rg = R(a, c, 0), cr = crit(ev(a[1], c)), sr = a[2] ? R(a, c, 2) : rg; let s = 0, n = 0; rg.forEach((row, i) => row.forEach((v, j) => { if (cr(v)) { const x = sr[i] && sr[i][j]; if (typeof x === 'number') { s += x; n++; } } })); return n ? s / n : ERR('#DIV/0!'); },
    VLOOKUP: (a, c) => {
      const key = ev(a[0], c), tb = R(a, c, 1), col = num(ev(a[2], c)) - 1, approx = a[3] ? truthy(ev(a[3], c)) : true;
      if (!approx) { for (const row of tb) if (str(row[0]).toLowerCase() === str(key).toLowerCase()) return row[col] ?? ERR('#REF!'); return ERR('#N/A'); }
      let best = null; for (const row of tb) { if (typeof row[0] === 'number' && row[0] <= num(key)) best = row; } return best ? best[col] : ERR('#N/A');
    },
    HLOOKUP: (a, c) => { const key = ev(a[0], c), tb = R(a, c, 1), rw = num(ev(a[2], c)) - 1; const j = tb[0].findIndex((v) => str(v).toLowerCase() === str(key).toLowerCase()); return j < 0 ? ERR('#N/A') : (tb[rw] ? tb[rw][j] : ERR('#REF!')); },
    RANK: (a, c) => { const v = num(ev(a[0], c)); const n = nums([a[1]], c); const asc = a[2] ? truthy(ev(a[2], c)) : false; return 1 + n.filter((x) => (asc ? x < v : x > v)).length; },
    TERBILANG: (a, c) => terbilang(num(ev(a[0], c))),
  };
  // alias bahasa Indonesia
  Object.assign(FN, { JUMLAH: FN.SUM, KALI: FN.PRODUCT, RATA: FN.AVERAGE, RATARATA: FN.AVERAGE, 'RATA.RATA': FN.AVERAGE, MAKS: FN.MAX, HITUNG: FN.COUNT, JIKA: FN.IF, BULAT: FN.ROUND, 'AVERAGE.A': FN.AVERAGE });
  F.FUNCTIONS = Object.keys(FN);

  function terbilang(n) {
    const s = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
    n = Math.floor(Math.abs(n));
    const t = (x) => x < 12 ? s[x] : x < 20 ? t(x - 10) + ' belas' : x < 100 ? t(Math.floor(x / 10)) + ' puluh ' + t(x % 10) : x < 200 ? 'seratus ' + t(x - 100) : x < 1000 ? t(Math.floor(x / 100)) + ' ratus ' + t(x % 100) : x < 2000 ? 'seribu ' + t(x - 1000) : x < 1e6 ? t(Math.floor(x / 1000)) + ' ribu ' + t(x % 1000) : x < 1e9 ? t(Math.floor(x / 1e6)) + ' juta ' + t(x % 1e6) : x < 1e12 ? t(Math.floor(x / 1e9)) + ' miliar ' + t(x % 1e9) : t(Math.floor(x / 1e12)) + ' triliun ' + t(x % 1e12);
    const r = (n === 0 ? 'nol' : t(n)).replace(/\s+/g, ' ').trim();
    return r.charAt(0).toUpperCase() + r.slice(1);
  }

  function ev(n, ctx) {
    switch (n.k) {
      case 'num': case 'str': case 'bool': return n.v;
      case 'perr': return ERR('#ERROR!');
      case 'ref': return ctx.cell(n.c, n.r);
      case 'range': { const g = ctx.range(n.a, n.b); return g[0] ? g[0][0] : 0; }
      case 'neg': { const v = num(ev(n.e, ctx)); return isErr(v) ? v : -v; }
      case 'pct': { const v = num(ev(n.e, ctx)); return isErr(v) ? v : v / 100; }
      case 'fn': { const f = FN[n.n]; if (!f) return ERR('#NAME?'); try { return f(n.args, ctx); } catch (e) { return ERR('#VALUE!'); } }
      case 'bin': {
        const l = ev(n.l, ctx), r = ev(n.r, ctx);
        if (isErr(l)) return l; if (isErr(r)) return r;
        if (n.o === '&') return str(l) + str(r);
        if (['=', '<>', '<', '>', '<=', '>='].includes(n.o)) {
          let a = l, b = r;
          if (typeof a === 'string' || typeof b === 'string') { a = str(a).toLowerCase(); b = str(b).toLowerCase(); }
          return n.o === '=' ? a === b : n.o === '<>' ? a !== b : n.o === '<' ? a < b : n.o === '>' ? a > b : n.o === '<=' ? a <= b : a >= b;
        }
        const a = num(l), b = num(r); if (isErr(a)) return a; if (isErr(b)) return b;
        if (n.o === '+') return a + b; if (n.o === '-') return a - b; if (n.o === '*') return a * b;
        if (n.o === '/') return b === 0 ? ERR('#DIV/0!') : a / b; if (n.o === '^') return a ** b;
      }
    }
    return ERR('#ERROR!');
  }

  // Hitung semua sel: cells = { 'A1': {v:'=SUM(B1:B3)'} }  -> { 'A1': value }
  F.computeAll = function (cells) {
    const vals = {}, state = {};
    const raw = (a) => (cells[a] ? cells[a].v : '');
    function get(a) {
      if (state[a] === 2) return vals[a];
      if (state[a] === 1) return ERR('#CIRC!');
      const s = raw(a);
      if (typeof s === 'string' && s.startsWith('=') && s.length > 1) {
        state[a] = 1; const v = ev(F.parse(s.slice(1)), ctx); vals[a] = v; state[a] = 2; return v;
      }
      state[a] = 2;
      if (s === '' || s == null) return (vals[a] = '');
      if (typeof s === 'number') return (vals[a] = s);
      const n = F.toNumber(s); return (vals[a] = n == null ? s : n);
    }
    const ctx = {
      cell: (c, r) => get(F.addr(c, r)),
      range: (a, b) => { const out = []; for (let r = Math.min(a.r, b.r); r <= Math.max(a.r, b.r); r++) { const row = []; for (let c = Math.min(a.c, b.c); c <= Math.max(a.c, b.c); c++) row.push(get(F.addr(c, r))); out.push(row); } return out; },
    };
    for (const a of Object.keys(cells)) get(a);
    return vals;
  };
  F.display = (v) => (isErr(v) ? v.err : v === true ? 'TRUE' : v === false ? 'FALSE' : v);
})();
