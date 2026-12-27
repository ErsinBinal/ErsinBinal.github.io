// Tik ile Işıl: oyun kuralları. Çizimden bağımsız, sabit 1/60 adım.
// Dünya, serbestçe konan parçalardan oluşur. Her parça kendi haritasını taşır; kayabilir, dönebilir, sürülebilir.
// Eksenler: x sağ, z ekrana doğru (güney), y yukarı.
const DT = 1 / 60;
const YUK = { '.': 0, ',': 0, '=': 0, a: .25, b: .5, c: .75, 1: 1, d: 1.25, e: 1.5, f: 1.75, '~': 0, w: 0, ':': 0, t: 1.6, q: 1.6, 2: 2, 3: 3, '#': 1.6, I: 0 };
const KATI = new Set(['ayna', 'kristal', 'fener', 'alici', 'kol', 'sus', 'lamba', 'yuva', 'catlak', 'kilit', 'kabuk']);      // Tik'in içinden geçemediği nesneler
const GIRILIR = new Set(['soket', 'dumen', 'mil', 'fener', 'lamba', 'yuva', 'asma']);             // Işıl'ın içine girebildiği nesneler
const aci = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const MENZIL = 3.4;                                                                  // Tik'in itkiyle aşabildiği uzaklık: iki karelik boşluk
const YUZER = .12;                                                                   // sandık suda bu kadar batar
const uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

const BOSS_AG = ['x', 'z', 'y', 'f', 'hal', 'sure', 'can', 'hx', 'hz', 'hf', 'es', 'aci', 'tur', 'v', 'hedef', 'nis', 'zaci', 'ok', 'l'];

const KIZ = ['h', 's', 'v', 'x', 'vx', 'y', 'vy', 'ix', 'kr', 'al', 'kir', 'c', 'ser'];                // kızağın ağdan giden durumu
const karBoy = (r) => (r < .55 ? 1 : r < .8 ? 2 : 3);                                      // kar topunun boyu: küçük, orta, büyük
class Oyun {
  constructor(B) {
    this.B = B; this.t = 0; this.ev = []; this.sig = {}; this.son = null; this.toplanan = 0;
    this.par = []; this.nes = []; this.yt = { tik: 0, isil: 0, ...B.yet }; this.gel = {}; this.cek = ''; this.kutu = []; this.kar = []; this.donuk = new Map(); this.kz = B.kizak ? { h: 'bekle', s: 0, v: 0, x: 0, vx: 0, y: 0, vy: 0, ix: 0, kr: 0, al: 0, kir: 0, c: 0, ser: 0 } : null; this.golge = []; this.mermi = []; this.isin = []; this.su = B.su ? B.su.ilk ?? B.su.y : -99; this.yurek = 0; for (const p of B.parca) if (p.kay && p.kay.gizli && p.y === undefined) p.y = 0;
    B.parca.forEach((b, i) => {
      const en = Math.max(...b.m.map((r) => r.length));
      const p = { i, id: b.id || 'p' + i, b, ox: (en - 1) / 2, oz: (b.m.length - 1) / 2, rot: 0, hedef: 0, k: b.kay && b.kay.ters ? 1 : 0, vx: 0, vz: 0 };
      p.x0 = p.x = b.x + p.ox; p.z0 = p.z = b.z + p.oz; p.y0 = p.y = b.y || 0;
      p.rot = p.hedef = (b.rot || 0) * Math.PI / 2; p.m = b.m.map((r) => r.padEnd(en)); this.par.push(p); if (b.tirtil) { p.td = 0; p.th = -1; }
      p.m.forEach((r, j) => [...r].forEach((ch, k) => {
        const n = b.n && b.n[ch]; if (!n) return;
        const o = { ...n, ch, id: this.nes.length, p, lx: k - p.ox, lz: j - p.oz, h: n.h || 0 };
        if (o.t === 'tik' || o.t === 'isil') { this[o.t] = this.kisi(o.t, p, o.lx, o.lz, o.h); return; }
        if (o.t === 'kar') { const w = this.dunya(p, o.lx, o.lz); this.kar.push({ id: this.kar.length, ev: { x: w.x, z: w.z, y: p.y }, x: w.x, z: w.z, y: p.y, r: n.r || .35, r0: n.r || .35, vx: 0, vz: 0, hal: '', t: 0 }); return; }
        if (o.t === 'kutu') { this.kutu.push({ kk: 1, id: this.kutu.length, p, lx: o.lx, lz: o.lz, h: o.h, s: 1 }); return; }
        if (o.t === 'golge') { const w = this.dunya(p, o.lx, o.lz); this.golge.push({ yg: n.tur === 'yengec', f: 0, id: this.golge.length, ev: w, x: w.x, z: w.z, y: p.y + o.h, can: 1, bekle: 0 }); return; }
        if (o.t === 'ayna') o.yon = n.yon || 0;
        this.nes.push(o); if (o.t === 'parilti') this.toplam = (this.toplam || 0) + 1;
      }));
    });
    this.toplam = this.toplam || 0; this.tp = new Map(); if (B.kaz) for (const p of this.par) p.m.forEach((r, j) => [...r].forEach((c, k) => { if (c === 't' || c === 'q') this.tp.set(p.i + ',' + k + ',' + j, { i: this.tp.size, p, k, j, kok: c === 'q', ac: 0, gor: 0, t: 0 }); }));
    if (B.boss && B.boss.ahtapot) this.ahtapotKur(B.boss); else if (B.boss && B.boss.sogut) this.sogutKur(B.boss); else if (B.boss && B.boss.kiran) this.kiranKur(B.boss); else if (B.boss && B.boss.kalp) this.kalpKur(); else if (B.boss && B.boss.bekci) this.bekciKur(); else if (B.boss) { const c = B.boss.ev[0]; this.sirt = this.par.find((p) => p.b.sirt); this.boss = { can: 5, hal: 'gez', sure: 6, aci: 3, x: c.x, z: c.z - 22, y: 5, f: Math.PI, hx: 0, hz: 0, hf: 0, es: 0, tur: 0, v: 0 }; this.sirtla(); }
    if (B.once) this.onceKur(); if (B.iki) this.ikiKur(); // ikinci tur, tur2.js
    this.kayit = { p: this.tik.p, lx: this.tik.lx, lz: this.tik.lz };
    for (const p of this.par) this.kos(p, 0);
    for (const o of [this.tik, this.isil]) this.tasi(o);
    this.sinyal();
  }
  kisi(ad, p, lx, lz, h) { return { ad, p, lx, lz, x: 0, z: 0, y: p.y + h, vx: 0, vz: 0, f: Math.PI, ic: null, en: 1, inv: 0, it: 0, a0: 0, b0: 0, bn: 0, sog: 0, uc: null, ates: 0, u: 0 }; }
  emit(k, o = {}) { this.ev.push({ k, ...o }); }
  // --- koordinat
  dunya(p, lx, lz) { const c = Math.cos(p.rot), s = Math.sin(p.rot); return { x: p.x + c * lx + s * lz, z: p.z - s * lx + c * lz }; }
  yerel(p, x, z) { const c = Math.cos(p.rot), s = Math.sin(p.rot), a = x - p.x, b = z - p.z; return { lx: c * a - s * b, lz: s * a + c * b }; }
  yer(o) { const y = o.p.y + (o.h || 0); return { ...this.dunya(o.p, o.lx, o.lz), y: o.kk ? Math.max(y, this.su - YUZER) : y }; }
  tasi(o) { const w = this.dunya(o.p, o.lx, o.lz); o.x = w.x; o.z = w.z; }
  bagla(o, p) { o.p = p; Object.assign(o, this.yerel(p, o.x, o.z)); }
  ac(s) { return !s || s.split('+').every((k) => this.sig[k]); }
  // Parçanın haritasındaki harf. Dönmüş parçalarda kare sınırı yuvarlama hatasıyla boşluğa düşmesin diye iki yana da bakılır.
  kare(p, a, b) {
    for (const e of [-1e-3, 1e-3]) for (const f of [-1e-3, 1e-3]) { const r = p.m[Math.round(b + f)], ch = r && r[Math.round(a + e)]; if (ch && ch !== ' ') return ch; }
    return null;
  }
  // Bir noktada durulabilir mi? {h, p} zemini ya da engel
  bak(x, z, y, kim) {
    if (this.B.tak && kim === 'isil') kim = 'tik'; // Son Vardiya'da ikisi de ağırdır
    let h = -99, P = null, engel = false; const cik = kim === 'isil' ? 1.55 : .32;
    for (const p of this.par) {
      const l = this.yerel(p, x, z), ch = this.kare(p, l.lx + p.ox, l.lz + p.oz); if (!ch) continue;
      if (kim !== 'isil' && ((ch === 'w' && !(this.donuk.get(this.suKare(p, l)) > 0)) || (p.b.gay && !p.gh))) continue; // açık su
      const n = p.b.n && p.b.n[ch]; if (n && n.t === 'asma') continue; let t = p.y + (n ? n.h || 0 : YUK[ch] || 0); if ((ch === 't' || ch === 'q') && this.tp.size && (this.topBul(p, l) || {}).ac) t = p.y;
      if (((p.b.sirt || p.b.el) && !p.acik) || (p.b.kay && p.b.kay.dus && p.k > .08)) continue;
      if (p.b.kay && p.b.kay.gizli && p.k < .85) continue; // batık köprü daha basılacak yerde değil
      if (ch === 'I' && kim !== 'isil') t += 1.6;
      if (n && (n.t === 'oyuk' || n.t === 'oluk') && (kim === 'tik' || kim === 'golge') && !(n.t === 'oyuk' && this.nes.some((o) => o.p === p && o.ch === ch && o.vur))) t += 1; // dolmamış çukur ve oluk ağzı
      if (n && n.t === 'selale') { const v = this.nes.some((o) => o.p === p && o.ch === ch && o.vur); if (kim === 'isil' ? !v : v) t += 3; } // ağır olan suyun, ışık olan buzun içinden geçer
      if (n && n.t === 'kalkan' && kim === 'isil' && !this.ac(n.s)) t += 3;
      if (n && KATI.has(n.t) && kim !== 'isil' && !(n.diken && this.nes.some((o) => o.p === p && o.ch === ch && o.vur))) t += 1;
      if (n && n.t === 'catlak') { if (this.nes.some((o) => o.p === p && o.ch === ch && o.vur)) t = p.y; else t += kim === 'isil' ? 1.6 : .6; }
      if (n && n.t === 'kabuk') t = this.nes.some((o) => o.p === p && o.ch === ch && o.vur) ? p.y : p.y + 1.6;
      if ((kim === 'tik' && t < this.su - .3) || (kim === 'isil' && t < this.su - .05)) continue; // derin su: Tik giremez, Işıl için boşluk sayılır
      if (t > y + cik) { if (p.y - (p.b.kalin || .6) < y + 1) engel = true; } else if (t > h) { h = t; P = p; }
    }
    return { h, p: P, engel };
  }
  kutuVar(x, z, y, haric) { return this.kutu.find((k) => { if (k === haric) return false; const w = this.yer(k); return Math.abs(w.x - x) < .72 && Math.abs(w.z - z) < .72 && Math.abs(w.y - y) < .8; }); }
  sigar(o, x, z) {
    const kim = this.B.tak && o.ad === 'isil' ? 'tik' : o.ad, m = this.bak(x, z, o.y, kim); if (m.engel) return null; if (kim === 'tik' && this.kolEngel(o, x, z)) return null;
    if (kim !== 'isil' && (!m.p || m.h < o.y - .35)) { const k = kim === 'tik' && this.su > -90 && this.kutuVar(x, z, o.y); return k && Math.abs(this.yer(k).y - o.y) < .32 ? { kutu: k } : null; }
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, q = this.bak(x + Math.cos(a) * .27, z + Math.sin(a) * .27, kim === 'isil' ? o.y : m.h, kim); if (q.engel) return null;
    }
    if (kim === 'tik') { const k = this.kutuVar(x, z, m.h); if (k) return { kutu: k }; }
    return m;
  }
  yuru(o, dx, dz) {
    for (const [a, b] of [[dx, dz], [dx, 0], [0, dz]]) {
      if (!a && !b) continue; let m = this.sigar(o, o.x + a, o.z + b);
      if (!m && o.ad === 'tik' && o.p.b.sur && !this.sigar(o, o.x, o.z)) { // gemi kayaya yanaşınca kenarda sıkıştıysa ortaya doğru çıkabilir
        const g = o.p, l = this.yerel(g, o.x + a, o.z + b); if (this.kare(g, l.lx + g.ox, l.lz + g.oz) === '=' && Math.hypot(o.x + a - g.x, o.z + b - g.z) < Math.hypot(o.x - g.x, o.z - g.z)) m = { h: g.y, p: g };
      }
      if (m && m.kutu) { this.it(o, m.kutu, dx, dz); continue; }
      if (!m) continue;
      o.x += a; o.z += b; if (m.p) { if (o.ad === 'tik') o.y = m.h; this.bagla(o, m.p); } else Object.assign(o, this.yerel(o.p, o.x, o.z));
      o.ust = !!m.p; if (m.p) o.zemin = m.h; return true;
    }
    return false;
  }
  it(o, k, dx, dz) {
    if (k.s < 1) return; const w = this.yer(k), ax = Math.abs(w.x - o.x) > Math.abs(w.z - o.z), d = ax ? { x: Math.sign(w.x - o.x), z: 0 } : { x: 0, z: Math.sign(w.z - o.z) };
    if (dx * d.x + dz * d.z < .02) return; o.it += DT; if (o.it < .22) return; o.it = 0;
    const hx = w.x + d.x, hz = w.z + d.z, m = this.bak(hx, hz, w.y, 'kutu'); const yz = this.su - YUZER >= w.y - .02; // yüzen sandık suyun üstünde kayar, kıyıya da çıkar
    if (m.engel || !m.p || (yz ? m.h > w.y + .3 : Math.abs(m.h - w.y) > .1) || this.kutuVar(hx, hz, w.y, k)) { this.emit('tok', w); return; }
    k.s = 0; k.ox = w.x; k.oz = w.z; const l = this.yerel(m.p, hx, hz); k.p = m.p; k.lx = Math.round(l.lx + m.p.ox) - m.p.ox; k.lz = Math.round(l.lz + m.p.oz) - m.p.oz; k.h = m.h - m.p.y; k.oy = w.y; this.emit('it', w);
  }
  // --- parçaların hareketi
  kos(p, dt) {
    const b = p.b; if (b.tirtil) this.tirtil(p, dt);
    if (b.kay) {
      const a = this.ac(b.kay.s); let h = a ? 1 : 0; if (b.kay.ters) h = 1 - h;
      if (b.kay.kapi && h < p.k && this.kapida(p)) h = p.k;
      const e = p.k; p.k += Math.max(-dt / (b.kay.sure || 1), Math.min(dt / (b.kay.sure || 1), h - p.k)); if ((e === 0 || e === 1) && p.k !== e) this.emit('kay', { x: p.x, z: p.z, y: p.y });
      const q = p.k * p.k * (3 - 2 * p.k); p.x = p.x0 + (b.kay.x || 0) * q; p.y = p.y0 + (b.kay.y || 0) * q; p.z = p.z0 + (b.kay.z || 0) * q;
    }
    if (b.yuz !== undefined) p.y = Math.max(p.y0, this.su + b.yuz);
    if (b.don) { const f = p.hedef - p.rot; if (Math.abs(f) > 1e-4) { const s = Math.sign(f) * Math.min(Math.abs(f), dt * 1.9); p.rot += s; if (Math.abs(p.hedef - p.rot) < 1e-4) { p.rot = p.hedef; this.emit('oturdu', { x: p.x, z: p.z, y: p.y }); } } }
  }
  kapida(p) { return [this.tik, this.isil, ...this.kutu.map((k) => this.yer(k))].some((o) => { const l = this.yerel(p, o.x, o.z); return Math.abs(l.lx) < p.ox + .8 && Math.abs(l.lz) < p.oz + .8; }); }
  cakisir(p, x, z) {
    for (let j = 0; j < p.m.length; j++) for (let i = 0; i < p.m[j].length; i++) {
      if (p.m[j][i] === ' ') continue; const X = x + i - p.ox, Z = z + j - p.oz;
      for (const q of this.par) {
        if (q === p || Math.abs(q.y - p.y) > 1.5 || (q.b.kay && (q.b.kay.gizli ? q.k < .85 : q.b.kay.kapi && q.k > .9))) continue; const l = this.yerel(q, X, Z), a = l.lx + q.ox, b = l.lz + q.oz;
        for (const e of [-.47, .47]) for (const f of [-.47, .47]) { const r = q.m[Math.round(b + f)], ch = r && r[Math.round(a + e)]; if (ch && ch !== ' ' && !(p.b.yuz !== undefined && q.y + (YUK[ch] || 0) < p.y - .2)) return true; }
      }
    }
    return false;
  }
  sur(p, gx, gz, dt) {
    const s = p.b.sur, v = s.v || 3.4; p.vx += (gx * v - p.vx) * .08; p.vz += (gz * v - p.vz) * .08;
    let hx = p.vx * dt, hz = p.vz * dt;
    // bırakınca en yakın kareye oturur; iskeleye yanaşmak kolay olsun
    const ser = this.kafa && ['acik', 'cek'].includes(this.boss.hal); // girdapta gemi kendi hâline kalmaz
    if (!ser && !gx && !gz && Math.abs(p.vx) < .5) hx = (Math.round(p.x - p.ox) + p.ox - p.x) * .12; if (!ser && !gx && !gz && Math.abs(p.vz) < .5) hz = (Math.round(p.z - p.oz) + p.oz - p.z) * .12;
    const d = (a, m, M) => Math.max(m, Math.min(M, a));
    const nx = d(p.x + hx, s.x[0] + p.ox, s.x[1] + p.ox); if (!this.cakisir(p, nx, p.z)) p.x = nx; else { this.tosla(p, p.vx, 0); p.vx = 0; }
    const nz = d(p.z + hz, s.z[0] + p.oz, s.z[1] + p.oz); if (!this.cakisir(p, p.x, nz)) p.z = nz; else { this.tosla(p, 0, p.vz); p.vz = 0; }
  }
  tosla(p, x, z) { if (!p.b.gemi || Math.hypot(x, z) < 2.2 || this.t - (p.tos || -9) < 1.2) return; p.tos = this.t; this.emit('tosladi', { x: p.x + Math.sign(x) * 1.3, y: p.y, z: p.z + Math.sign(z) * 2.6 }); }
  cevir(p, y) {
    if (Math.abs(p.hedef - p.rot) > .01) return; p.hedef += y * Math.PI / 2; this.taze = this.t; this.emit('cark', { x: p.x, z: p.z, y: p.y });
    for (const id of [].concat(p.b.don.bagli || [])) { const q = this.par.find((r) => r.id === id); if (q) q.hedef -= y * Math.PI / 2; }
  }
  // Tırtıl açık çiçeğin peşinden gider: durduğu yerden, koşulu sağlanan ilk yola çıkar. Tik sırtında değilse bekler.
  tirtil(p, dt) {
    const R = p.b.tirtil; if (this.tik.p !== p) return;
    if (p.th < 0) { const y = (R.git[p.td] || []).find((q) => this.ac(q.s)); if (y && !this.misafir && !this.tik.uc) { p.th = y.n; this.emit('tirtil', { x: p.x, y: p.y, z: p.z, n: y.n }); } }
    if (p.th < 0) return; const [X, Z] = R.yol[p.th], x = X - p.x, z = Z - p.z, l = Math.hypot(x, z), v = (R.v || 2) * dt;
    if (l < .02) { p.x = X; p.z = Z; p.td = p.th; p.th = -1; this.emit('tirtilDur', { x: p.x, y: p.y, z: p.z }); return; }
    const e = l > .6 ? aci(Math.atan2(-x, -z) - p.rot) : 0; p.rot = p.hedef = p.rot + Math.sign(e) * Math.min(Math.abs(e), 1.5 * dt); const k = Math.min(l, v * Math.max(0, Math.cos(e)) ** 3); p.x += x / l * k; p.z += z / l * k;
  }
  // --- sinyaller
  sinyal() {
    const s = {}; const T = this.tik;
    for (const o of this.nes) {
      let a = false; const w = this.yer(o);
      if (o.t === 'plaka') { a = (uz(T, w) < .62 && Math.abs(T.y - w.y) < .5) || (this.B.tak && uz(this.isil, w) < .62 && Math.abs(this.isil.y - w.y) < .5) || this.golge.some((g) => g.yg && uz(g, w) < 1.15 && Math.abs(g.y - w.y) < .5) || this.kutu.some((k) => k.s > .6 && uz(this.yer(k), w) < .5 && Math.abs(this.yer(k).y - w.y) < .5); if (o.boy) a = this.kar.some((b) => b.hal === 'yer' && b.o === o.id); if (o.kalici) a = a || !!o.a; }
      else if (o.t === 'soket') a = this.isil.ic === o.id;
      else if (o.t === 'kristal') { if (o.sure && o.kal > 0) { o.kal -= DT; a = o.kal > 0; } else a = !!o.vur && !o.sure; }
      else if (o.t === 'iz' || o.t === 'catlak' || o.t === 'kabuk' || o.t === 'oyuk' || o.t === 'oluk') a = !!o.vur;
      else if (o.t === 'tohum' || o.t === 'mantar') { if (o.kal > 0 && !o.kalici) o.kal = Math.max(0, o.kal - DT); a = o.kal > 0; }
      else if (o.t === 'alici') { a = !!o.isik || !!(o.kalici && o.a); }
      else if (o.t === 'kol') { if (o.sure && o.cek && (o.kal = (o.kal || 0) - DT) <= 0) o.cek = false; a = !!o.cek; }
      else continue;
      if (a !== !!o.a) { o.a = a; if (this.t) this.emit(a ? 'yandi' : 'sondu', { ...w, t: o.t }); }
      if (o.s) s[o.s] = s[o.s] || a;
    }
    if (this.boss) { s.b1 = this.boss.can < 5; s.b2 = this.boss.can < 4; if (this.agac) { s.r1 = this.boss.can < 3; s.kv = this.boss.can === 1; } if (this.kafa) s.dolu = this.boss.can > 1 || ['sars', 'kalk', 'yuva'].includes(this.boss.hal); }
    if (this.tb) for (let k = 1; k < 6; k++) s['t' + k] = this.boss.tur >= k && !['bak', 'yumruk', 'dokun', 'acil', 'ufur', 'gel'].includes(this.boss.hal); s.hepsi = this.toplanan >= this.toplam; if (this.onc) this.onceSig(s); this.sig = s;
  }
  isinla() {
    this.isin = []; for (const o of this.nes) if (o.t === 'alici') o.isik = 0;
    const F = this.nes[this.isil.ic]; if (!F || F.t !== 'fener') return; const b = this.yer(F), y = b.y; let a = (F.yon || 0) * Math.PI / 2 + F.p.rot, d = { x: Math.sin(a), z: -Math.cos(a) }, q = { x: b.x, z: b.z }; this.isin.push({ ...q, y });
    let son = F, ks = 0;
    for (let n = 0; n < 260; n++) {
      q = { x: q.x + d.x * .12, z: q.z + d.z * .12 }; ks++;
      const o = this.nes.find((k) => k !== son && (k.t === 'ayna' || k.t === 'alici' || k.t === 'kristal' || k.t === 'fener') && Math.abs(k.p.y + k.h - y) < .6 && uz(this.yer(k), q) < .16);
      if (o) { const w = this.yer(o); this.isin.push({ x: w.x, z: w.z, y }); son = o; if (o.t === 'alici') { o.isik = 1; return; } if (o.t !== 'ayna') return; const m = o.yon * Math.PI / 4 - o.p.rot, N = { x: Math.cos(m), z: Math.sin(m) }, k = d.x * N.x + d.z * N.z; d = { x: d.x - 2 * k * N.x, z: d.z - 2 * k * N.z }; q = { x: w.x, z: w.z }; continue; }
      for (const g of this.golge) if (g.can > 0 && uz(g, q) < .5) this.erit(g, .05);
      if (this.kutuVar(q.x, q.z, y) || this.par.some((p) => { if (p.b.sirt || (p.b.kay && p.b.kay.dus && p.k > .08)) return false; const l = this.yerel(p, q.x, q.z), r = p.m[Math.round(l.lz + p.oz)], ch = r && r[Math.round(l.lx + p.ox)]; return ch && ch !== ' ' && !(p.b.n && p.b.n[ch]) && ch !== 'I' && p.y + (YUK[ch] || 0) > y + .55 && p.y - .6 < y; })) break;
    }
    this.isin.push({ ...q, y });
  }
  erit(g, k) { if (g.yg) return; g.can -= k; g.kac = .3; if (g.can <= 0) { g.bekle = 14; this.emit('eridi', { x: g.x, z: g.z, y: g.y }); } }
  // --- eylemler
  eylemTik(o) {
    if (this.onc && this.onceEylem(o)) return; if (this.kafa && this.kolEylem(o)) return; if (this.agac && this.sogutEylem(o)) return; if (this.bk && this.kiranTik(o)) return; if (this.kb && this.kalpTik(o)) return; if (this.tb && this.bekciTik(o)) return; if (this.B.ip && this.ipTut(o)) return;
    const n = this.nes.filter((k) => (k.t === 'ayna' || k.t === 'kol') && Math.abs(k.p.y + k.h - o.y) < .6 && uz(this.yer(k), o) < 1.35).sort((a, b) => uz(this.yer(a), o) - uz(this.yer(b), o))[0];
    if (n) { if (n.t === 'ayna') n.yon = (n.yon + 1) % 4; else if (n.sure) { if (n.cek) return; n.cek = true; n.kal = n.sure; if (this.boss) this.can(); } else { n.cek = !n.cek; for (const k of this.nes) if (k.t === 'kol' && k.s === n.s) k.cek = n.cek; } this.taze = this.t; this.emit(n.t, this.yer(n)); return; }
    if (this.B.dondur) { this.ufle(o); return; } if (this.B.kaz) { this.kazi(o); return; }
    if (!this.B.ates || o.ates > 0) return; o.ates = .35; let f = o.f, eb = .55;
    for (const k of this.nes) if (k.t === 'kristal' && !(k.diken && (k.vur || o.p !== this.sirt))) { const w = this.yer(k), u = uz(w, o), a = Math.atan2(w.x - o.x, -(w.z - o.z)), s = Math.abs(aci(a - o.f)); if (u < 11 && s < eb) { eb = s; f = a; } }
    if (this.boss && this.boss.hal === 'kon') { const b = this.bas(), a = Math.atan2(b.x - o.x, -(b.z - o.z)); if (uz(b, o) < 11 && Math.abs(aci(a - o.f)) < eb) f = a; }
    this.mermi.push({ x: o.x, z: o.z, y: o.y, dx: Math.sin(f), dz: -Math.cos(f), t: 1.05 }); if (o.p === this.sirt) { const m = this.mermi[this.mermi.length - 1], g = f + o.p.rot; Object.assign(m, { p: o.p, ...this.yerel(o.p, o.x, o.z), ex: Math.sin(g), ez: -Math.cos(g) }); } this.emit('ates', o);
  }
  yakin(o) { return this.nes.filter((k) => GIRILIR.has(k.t) && (k.t !== 'yuva' || this.ac(k.s)) && Math.abs(k.p.y + k.h - o.y) < (k.t === 'asma' ? 8 : 1.4) && uz(this.yer(k), o) < 1.25 && k.p.y + k.h > this.su - .4).sort((a, b) => uz(this.yer(a), o) - uz(this.yer(b), o))[0]; }
  eylemIsil(o) {
    if (this.onc) { o.pn = (o.pn || 0) + 1; this.onceEylem(o); return; }
    if (o.ic !== null) { o.ic = null; o.en = 1; this.emit('cikti', o); return; }
    const n = this.yakin(o); if (n) { o.ic = n.id; o.vx = o.vz = 0; this.emit('girdi', this.yer(n)); return; }
    o.parla = .5; o.pn = (o.pn || 0) + 1; this.isilda(o);
  }
  // Işıl'ın parlaması: gölgeleri eritir, gizli izleri uyandırır
  isilda(o) {
    if (this.onc) { this.onceEylem(o); return; }
    o.parla = .5; this.emit('parla', o); for (const g of this.golge) if (g.can > 0 && uz(g, o) < 3) this.erit(g, .6);
    for (const k of this.nes) if (k.t === 'iz' && !k.vur && uz(this.yer(k), o) < 2.6) { k.vur = 1; this.emit('iz', this.yer(k)); } if (this.kafa) this.sev(o); if (this.agac) this.cal('isil', o); if (this.bk) this.kiranIsil(o); if (this.kb) this.kalpIsil(o); if (this.tb) this.bekciIsil(o); if (this.B.kaz) this.koksor(o);
    if (this.B.dondur) this.coz(o); if (this.iki) this.morParla(o);
    for (const b of this.kar) if (!b.hal && uz(b, o) < b.r + 1.5 && Math.abs(b.y - o.y) < 1.6) { b.r -= .14; if (b.r < .28) { b.hal = 'don'; b.t = 1; b.r = .28; } this.emit('eridi', { x: b.x, y: b.y + b.r, z: b.z }); }
  }
  // --- yetenekler. b tuşu: Tik itkiyle atılır, Işıl çevresindeki tohumları filizlendirir.
  // İtkinin ineceği yer: önce bakılan yön, olmazsa azıcık sağı solu. Karşıda yer yoksa kenarda durur, boşluğa atlamaz.
  itkiHedef(o) {
    let duz = null;
    for (const e of [0, .13, -.13, .26, -.26, .4, -.4]) {
      const a = o.f + e, sx = Math.sin(a), sz = -Math.cos(a); let bos = 0, son = null, iyi = 0;
      for (let u = .3; u <= MENZIL + .01; u += .1) {
        const x = o.x + sx * u, z = o.z + sz * u, dol = this.bak(x, z, o.y + .35, 'tik').engel, K = this.nes.find((k) => k.t === 'kabuk' && !k.vur && uz(this.yer(k), { x, z }) < (dol ? 1.05 : .62) && Math.abs(k.p.y - o.y) < 1); if (K) { const q = son || o; return { x: q.x, z: q.z, p: q.p, y: q.y, u: Math.max(.3, u - .7), kabuk: K, f: a }; }
        const m = this.bak(x, z, o.y + .35, 'tik'); if (m.engel) break; if (!m.p || m.h < o.y - 1.6) { if (iyi) break; bos = 1; continue; }
        const s = this.sigar({ ad: 'tik', x, z, y: m.h, p: m.p }, x, z); if (!s || s.kutu) { if (s) break; continue; }
        son = { x, z, p: m.p, y: m.h, u, bos, f: a }; if (bos && ++iyi > 4) break;
      }
      if (son && son.bos) return son; if (!e) { duz = son; if (!bos) break; }
    }
    return duz;
  }
  itki(o) {
    if (o.uc || o.sog > 0) return; const h = this.itkiHedef(o); o.sog = [1, .65, .4][this.gel.sogut || 0] * (this.cek === 'simsek' ? .7 : 1); if (!h) { this.emit('itkiYok', o); return; }
    if (h.kabuk) this.kir(h.kabuk); this.ucur(o, h, .1 + h.u * .075, h.bos ? .45 : .12); o.f = h.f; this.emit('itki', { x: o.x, y: o.y, z: o.z, f: o.f, bos: h.bos });
  }
  kir(K) { for (const k of this.nes) if (k.t === 'kabuk' && k.s === K.s) k.vur = 1; this.taze = this.t; this.emit('kirildi', this.yer(K)); }
  ucur(o, h, sure, tepe) { const l = this.yerel(h.p, h.x, h.z); o.uc = { x: o.x, y: o.y, z: o.z, p: h.p, lx: l.lx, lz: l.lz, h: h.y - h.p.y, t: 0, sure, tepe }; o.vx = o.vz = 0; }
  ucus(o) {
    const c = o.uc; c.t = Math.min(1, c.t + DT / c.sure); const w = this.dunya(c.p, c.lx, c.lz), k = c.t, y = c.p.y + c.h; o.x = c.x + (w.x - c.x) * k; o.z = c.z + (w.z - c.z) * k; o.y = c.y + (y - c.y) * k + c.tepe * 4 * k * (1 - k); this.bagla(o, c.p);
    if (k < 1) return; o.uc = null; o.y = o.zemin = y; if (o.ad === 'tik') { const m = this.bak(o.x, o.z, y + .1, 'tik'); if (!m.p || m.h < y - .4) { this.dustu(o); return; } } this.emit('kondu', o);
  }
  dustu(o) { this.emit('dustu', { x: o.x, y: o.y, z: o.z }); this.donTik(); }
  filiz(o) { if (o.sog > 0) return; o.sog = .45; o.bn++; this.filizle(o); }
  filizle(o) {
    this.emit('filiz', o); if (this.agac) this.cal('isil', o); let n = 0; for (const k of this.nes) if ((k.t === 'tohum' || k.t === 'mantar') && uz(this.yer(k), o) < 2.9 && Math.abs(k.p.y + k.h - o.y) < 2.2) { const v = k.kal > 0; k.kal = k.kalici ? 99 : (k.sure || 6) * ((this.iki && this.iki.K.bitki) || 1) * (1 + .3 * (this.gel.bahar || 0)); n++; if (!v) this.emit('acti', { ...this.yer(k), t: k.t }); } if (n) this.taze = this.t;
  }
  bitkiler() {
    const T = this.tik, I = this.isil; for (const k of this.nes) if (k.t === 'mantar' && k.kal > 0) for (const o of [T, I]) if (!o.uzak && !o.uc && o.ic === null && uz(this.yer(k), o) < .62 && Math.abs(k.p.y + k.h - o.y) < .7) { const [x, z, y] = k.git, m = this.bak(x, z, y + .2, 'tik'); if (m.p) { this.ucur(o, { x: x + (o === I ? .7 : 0), z, p: m.p, y: m.h }, .95, Math.max(1.2, .9 + (m.h - o.y) * .3)); this.emit('zipla', this.yer(k)); } }
    if (T.uzak || T.uc) return; const p = T.p, b = p.b; if (b.kay && b.kay.gizli) { if (p.k < .85) this.dustu(T); } else if (!b.kay && !b.tirtil && this.bak(T.x, T.z, T.y, 'tik').p === p) this.kayit = { p, lx: T.lx, lz: T.lz };
  }
  // --- bir adım. G: {tik:{x,z,a,b}, isil:{x,z,a,b}}; a eylem, b yetenek: her basışta artan sayaç
  bossAdim(gi) { if (this.kafa) this.ahtapot(); else if (this.agac) this.sogut(); else if (this.bk) this.kiran(); else if (this.kb) this.kalp(); else if (this.tb) this.bekci(gi); else if (this.boss) this.guve(); }
  step(G) {
    if (this.son) return; this.t += DT; const T = this.tik, I = this.isil;
    if (this.kafa && this.boss.hal === 'dogus') { // dev denizden çıkarken kimse kıpırdamaz; eylem tuşu sekansı geçer
      for (const o of [T, I]) { const a = (G[o.ad] || {}).a || 0; if (a !== o.a0) { o.a0 = a; if (o.ad === 'isil' && !o.uzak) o.pn = (o.pn || 0) + 1; if (this.boss.sure < 4 && !this.misafir) this.boss.sure = 0; } } G = { tik: { a: T.a0 }, isil: { a: I.a0 } }; I.en = 1;
    }
    this.deniz(); for (const p of this.par) this.kos(p, DT);
    const D = this.nes[I.ic], gi = G.isil || {}; let gt = G.tik || {}; if (this.kafa) { this.tg = { x: gt.x || 0, z: gt.z || 0 }; if (this.boss.nis) gt = { x: 0, z: 0, a: gt.a }; } if (this.kb) { this.tg = { x: gt.x || 0, z: gt.z || 0 }; if (this.boss.ok) gt = { x: 0, z: 0, a: gt.a, b: gt.b }; } if (this.tb) { this.tg = { x: gt.x || 0, z: gt.z || 0 }; if (this.boss.hal === 'kulak' && this.boss.ok === 1) gt = { x: 0, z: 0, a: gt.a, b: gt.b }; } if (this.B.ip) this.tg = { x: gt.x || 0, z: gt.z || 0 }; if ((this.agac && this.boss.nis) || T.sersem > 0) gt = { x: 0, z: 0, a: gt.a, b: gt.b }; const sx = gi.x || 0, sz = gi.z || 0;
    for (const p of this.par) if (p.b.sur && !(this.kafa && this.boss.hal === 'girdap')) { const b = D && D.t === 'dumen' && D.p === p && (p.b.yuz === undefined || p.y > p.y0 + .05) && this.ac(p.b.sur.s); this.sur(p, b ? sx : 0, b ? sz : 0, DT); }
    if (D && D.t === 'asma' && D.p.b.ray) { const q = D.p, R = q.b.ray; for (const [k, v] of [['x', sx], ['z', sz]]) if (R[k]) { const h = v * 3.1; q['v' + k] += (h - q['v' + k]) * .06; q[k] = Math.max(R[k][0], Math.min(R[k][1], q[k] + q['v' + k] * DT)); } }
    if (D && D.t === 'mil') { const y = Math.abs(sx) > .55 ? Math.sign(sx) : 0; if (y && !I.mil) this.cevir(D.hedef ? this.par.find((p) => p.id === D.hedef) : D.p, -y); I.mil = y; } else I.mil = 1;
    for (const o of [T, I]) { o.sog -= DT; const r = o.p.rot; if (o.r0 !== undefined && o.r0p === o.p) o.f -= r - o.r0; o.r0 = r; o.r0p = o.p; if (o.ad === 'isil' && o.ic !== null) { const w = this.yer(D); o.p = D.p; o.lx = D.lx; o.lz = D.lz; o.x = w.x; o.z = w.z; o.y = o.zemin = w.y; } else if (o.uc) this.ucus(o); else if (o.ip || o.at) this.ipAdim(o); else { this.tasi(o); if (o.ad === 'tik') o.y = this.yukseklik(o); else if (o.p.b.tirtil) o.zemin = o.p.y; } }
    for (const [o, g, v] of [[T, gt, (this.cek === 'kalp' ? 3.8 : 3.5) * (this.tb && this.boss.hal === 'at' && this.boss.ok === 2 ? .8 : 1) * (this.onc && !this.den ? this.onc.hv : 1)], [I, gi, this.B.tak ? 3.5 : 4.4]]) {
      o.inv -= DT; o.ates -= DT; if (o.parla > 0) o.parla -= DT; let x = g.x || 0, z = g.z || 0; const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; }
      if (o.uzak) { this.uzakYurut(o); if (o.ad === 'tik' && l > .3) { const m = this.sigar(o, o.x + x * .3, o.z + z * .3); if (m && m.kutu) this.it(o, m.kutu, x * .06, z * .06); } continue; } const dur = (o.ad === 'isil' && o.ic !== null) || o.uc || o.fir || o.ip || o.at || this.den || (this.kz && this.kz.h === 'in');
      if (!dur) { const tut = this.B.buzul && o.ad === 'tik' && this.zemin(o.x, o.z, o.p) === '~' ? .035 : this.iki && this.iki.K.kiragi && o.ad === 'tik' ? .06 : .22; o.vx += (x * v - o.vx) * tut; o.vz += (z * v - o.vz) * tut; /* buzda tutunamaz, kayar */ if (l > .15) o.f += aci(Math.atan2(x, -z) - o.f) * .25; if (Math.hypot(o.vx, o.vz) > .05) { if (!this.yuru(o, o.vx * DT, o.vz * DT)) { o.vx *= .6; o.vz *= .6; } } if (l < .1) o.it = 0; }
    }
    for (const [o, g] of [[T, gt], [I, gi]]) { const a = g.a || 0; if (a !== o.a0) { o.a0 = a; if (this.kz && this.kz.h === 'in') this.kizakEylem(o); else if (o.ad === 'tik') this.eylemTik(o); else if (o.uzak) this.isilda(o); else this.eylemIsil(o); } }
    for (const [o, g] of [[T, gt], [I, gi]]) { const b = g.b || 0; if (b !== o.b0) { o.b0 = b; if (o === T) this.itT = this.t; if (!this.yt[o.ad] || (this.kz && this.kz.h === 'in')) continue; if (o.uzak) { if (o.ad === 'isil') this.filizle(o); else { const h = this.itkiHedef(o); if (h && h.kabuk) this.kir(h.kabuk); } } else if (o.ad === 'tik') this.itki(o); else if (o.ic === null) this.filiz(o); } }
    if (this.kar.length) this.karlar(); if (this.B.dondur) this.buzlar(); if (this.kz) this.kizak(gt, gi); if (this.B.bahce) this.bitkiler(); if (this.B.kaz) this.toprak(); if (this.B.ip) this.magma(); if (this.B.su) this.islan();
    // Işıl boşlukta sönmeye başlar
    if (I.ic === null && !I.uzak && !this.den && !I.uc && !I.fir && !(this.tb && this.boss.hal === 'kulak' && this.boss.ok === 1) && !(this.kz && this.kz.h === 'in')) {
      const m = this.bak(I.x, I.z, I.y, 'isil'); I.ust = !!m.p && m.h > I.y - (this.B.bahce ? 1.7 : 6); /* çiçek dünyasında alçaktaki yaprak onu aşağı çekmez */ if (I.ust) { I.y += (m.h - I.y) * .12; I.en = Math.min(1, I.en + DT * 2.4); } else { I.en -= DT * ((this.iki && this.iki.K.soluk) || 1) / (1.9 * (1 + .25 * (this.gel.nefes || 0) + (this.cek === 'yildiz' && uz(I, T) < 4 ? .35 : 0))); if (I.en <= 0) this.donIsil(); }
    }
    for (const k of this.kutu) if (k.s < 1) k.s = Math.min(1, k.s + DT * 4.5);
    this.isinla(); this.sinyal(); this.fuze(); this.golgeler(); this.bossAdim(gi); if (this.onc) this.onceAdim(gt, gi); if (this.iki) { if (this.boss && this.iki.K.hiz && (this.iki.ek += this.iki.K.hiz) >= 1) { this.iki.ek--; this.bossAdim(gi); } this.ikiAdim(); }
    if (!T.uzak && T.p.b.kay && T.p.b.kay.dus && T.p.k > .08) this.donTik();
    for (const o of this.nes) {
      if (o.al || (o.p.b.kay && o.p.b.kay.gizli && o.p.k < .85)) continue; const w = this.yer(o), cek = o.t === 'parilti' ? .75 + .6 * (this.gel.mikna || 0) : .75, y = (k) => uz(k, w) < cek + (k === T && this.cek === 'ay' ? .9 : 0) && Math.abs(k.y - w.y) < 1.1;
      if (o.t === 'parilti' && (y(T) || (I.ic === null && y(I)))) { o.al = 1; this.toplanan++; this.emit('parilti', w); }
      if ((o.t === 'anahtar' || o.t === 'gorunum' || o.t === 'yurek') && (y(T) || (I.ic === null && y(I)))) { o.al = 1; if (o.t === 'yurek') this.yurek = Math.min(3, this.yurek + 1); this.emit(o.t, { ...w, g: o.g }); }
      if (o.t === 'yetenek') { const k = this[o.kim]; if (y(k) && k.ic === null) { o.al = 1; this.yt[o.kim] = 1; this.emit('yetenek', { ...w, kim: o.kim }); } }
      if (o.t === 'kayit' && y(T)) { for (const k of this.nes) if (k.t === 'kayit') k.al = 0; o.al = 1; this.kayit = { p: o.p, lx: o.lx, lz: o.lz }; this.emit('kayit', w); }
      if (o.t === 'cikis' && uz(T, w) < 1.3 && Math.abs(T.y - w.y) < .6) { this.kapi1 = 1; if (I.ic === null && uz(I, w) < 1.5 && !this.son && !(this.iki && this.iki.m && this.iki.m.hal === 'gel')) { this.son = 'kazandi'; this.emit('kazandi', w); } }
    }
  }
  // --- kar topu: Tik iter, karda yuvarlandıkça büyür, buzda durmadan kayar; Işıl parlayınca erir
  zemin(x, z, p) { if (!p) return ''; const l = this.yerel(p, x, z); return this.kare(p, l.lx + p.ox, l.lz + p.oz) || ''; }
  karGit(b, dx, dz) {
    const x = b.x + dx, z = b.z + dz, R = Math.min(.42, b.r * .7), dol = (X, Z) => { for (let k = 0; k < 8; k++) if (this.bak(X + Math.cos(k * .785) * R, Z + Math.sin(k * .785) * R, b.y + .3, 'kutu').engel) return true; return false; }, m = this.bak(x, z, b.y + .3, 'kutu');
    if (m.engel || !m.p || this.zemin(x, z, m.p) === ':' || Math.abs(m.h - b.y) > .35 || (dol(x, z) && !dol(b.x, b.z)) || this.kar.some((q) => q !== b && !q.hal && Math.hypot(q.x - x, q.z - z) < q.r + b.r && Math.hypot(q.x - x, q.z - z) < uz(q, b))) return false;
    b.x = x; b.z = z; b.y = m.h; b.p = m.p; return true;
  }
  // çevrim içinde topları Tik'i oynatan taraf yürütür, öteki yalnız izler
  karYaz() { const r = (a) => Math.round(a * 1000) / 1000; return { r: this.kar.map((b) => [r(b.x), r(b.z), r(b.y), r(b.r), r(b.vx), r(b.vz), b.hal, r(b.t), b.o ?? -1]), v: this.nes.filter((o) => (o.t === 'oyuk' || o.t === 'oluk') && o.vur).map((o) => o.id) }; }
  karOku(a) {
    this.karUzak = 1; for (const i of a.v || []) if (!this.nes[i].vur) { this.nes[i].vur = 1; const o = this.nes[i]; this.emit(o.t === 'oluk' ? 'carpildi' : 'doldu', o.t === 'oluk' ? { x: o.git[0], y: o.git[2] || 0, z: o.git[1] } : this.yer(o)); }
    a.r.forEach((q, i) => { const b = this.kar[i], u = Math.hypot(q[0] - b.x, q[1] - b.z), k = u > 2 || q[6] !== b.hal ? 1 : .35; b.x += (q[0] - b.x) * k; b.z += (q[1] - b.z) * k; b.y = q[2]; b.r = q[3]; b.vx = q[4]; b.vz = q[5]; b.hal = q[6]; b.t = q[7]; b.o = q[8]; });
  }
  karlar() {
    const T = this.tik;
    if (this.karUzak && T.uzak) { for (const b of this.kar) if (!b.hal) { b.x += b.vx * DT; b.z += b.vz * DT; b.vx *= .93; b.vz *= .93; } return; }
    for (const b of this.kar) {
      if (b.hal === 'don') { if ((b.t -= DT) <= 0) { Object.assign(b, { ...b.ev, r: b.r0, vx: 0, vz: 0, hal: '', p: null }); this.emit('kargeldi', b); } continue; }
      if (b.hal === 'oluk') { // olukta kendi kendine hızlanır, dibindeki duvara çarpar
        const o = this.nes[b.o], w = this.yer(o), u = Math.min(1, b.t += DT / 1.3), k = u * u, [X, Z, Y = 0] = o.git; b.vx = (X - w.x) * 2 * u / 1.3; b.vz = (Z - w.z) * 2 * u / 1.3; b.x = w.x + (X - w.x) * k; b.z = w.z + (Z - w.z) * k; b.y = w.y + (Y - w.y) * k - .5 * Math.sin(k * 3.1416);
        if (u >= 1) { const g = karBoy(b.r) >= (o.boy || 3); if (g) { o.vur = 1; this.taze = this.t; } this.emit(g ? 'carpildi' : 'dagildi', { x: X, y: Y, z: Z }); b.hal = 'don'; b.t = 1.6; } continue;
      }
      if (b.hal === 'yer') { const w = this.yer(this.nes[b.o]), x = T.x - b.x, z = T.z - b.z, d = Math.hypot(x, z) || .01, ov = b.r + .3 - d; b.x += (w.x - b.x) * .15; b.z += (w.z - b.z) * .15; b.y = w.y; if (ov > 0 && !T.uzak && Math.abs(b.y - T.y) < .8) this.yuru(T, x / d * ov, z / d * ov); continue; } // tablasına oturdu
      if (this.iki && this.iki.K.erir && b.r > .3) b.r -= this.iki.K.erir * DT; if (!b.p) b.p = this.bak(b.x, b.z, b.y + .3, 'kutu').p; const ch = this.zemin(b.x, b.z, b.p), buz = ch === '~', f = buz ? .997 : .82; b.vx *= f; b.vz *= f;
      const dx = b.x - T.x, dz = b.z - T.z, d = Math.hypot(dx, dz) || .01, ov = b.r + .3 - d;
      if (ov > 0 && Math.abs(b.y - T.y) < .8 && !T.uc) {
        const nx = dx / d, nz = dz / d, h = Math.hypot(T.vx, T.vz), ex = h > .4 ? T.vx / h : nx, ez = h > .4 ? T.vz / h : nz, on = ex * nx + ez * nz; let ux = nx, uz2 = nz;
        if (on > .5) { ux = .12 * nx + .88 * ex; uz2 = .12 * nz + .88 * ez; const l = Math.hypot(ux, uz2); ux /= l; uz2 /= l; const y = dx * -ez + dz * ex; if (!T.uzak) this.yuru(T, -ez * y * .16, ex * y * .16); const s = Math.max(1.4, h * (1.06 - .3 * Math.max(0, b.r - .35))); b.vx = ux * s; b.vz = uz2 * s; }
        if (!this.karGit(b, ux * ov, uz2 * ov) && !this.karGit(b, ux * ov, 0) && !this.karGit(b, 0, uz2 * ov) && !T.uzak) { this.yuru(T, -nx * ov, -nz * ov); if ((b.tk = (b.tk || 0) + DT) > .9) { b.tk = 0; b.itk = .45; } } // sıkışan top kısa süre sonra geriye, ortaya doğru yuvarlanır
      }
      if (b.itk > 0) { b.itk -= DT; const x = b.ev.x - b.x, z = b.ev.z - b.z, l = Math.hypot(x, z) || 1; b.vx = x / l * 3; b.vz = z / l * 3; }
      const s = Math.hypot(b.vx, b.vz); if (s > .03) {
        if (this.karGit(b, b.vx * DT, b.vz * DT)) { if (ch === ',' && b.r < 1) b.r = Math.min(1, b.r + s * DT * .13); }
        else { const vx = b.vx, vz = b.vz; if (this.karGit(b, vx * DT, 0)) b.vz = 0; else if (this.karGit(b, 0, vz * DT)) b.vx = 0; else b.vx = b.vz = 0; if (s > 2 && Math.hypot(b.vx, b.vz) < s * .5) this.emit('kartok', b); }
      }
      for (const o of this.nes) {
        if (o.t === 'plaka' && o.boy) { const w = this.yer(o); if (karBoy(b.r) >= o.boy && uz(w, b) < .6 && Math.abs(w.y - b.y) < .5) { b.hal = 'yer'; b.o = o.id; b.vx = b.vz = 0; this.emit('oturdu', w); break; } continue; } if ((o.t !== 'oyuk' && o.t !== 'oluk') || o.vur) continue; const w = this.yer(o); if (uz(w, b) > .5 || Math.abs(w.y - b.y) > .6) { if (b.uy === o.id) b.uy = -1; continue; }
        if (o.t === 'oluk') { if (!this.ac(o.kos)) continue; b.hal = 'oluk'; b.o = o.id; b.t = 0; this.emit('olukta', w); break; }
        const k = karBoy(b.r), g = o.boy || 2; if (k > g) { if (b.uy !== o.id) { b.uy = o.id; this.emit('buyuk', w); } continue; } if (k === g) { o.vur = 1; this.taze = this.t; this.emit('doldu', w); } else this.emit('kucuk', w); b.hal = 'don'; b.t = 1.4; b.y = -50; break;
      }
    }
  }
  // --- su ve buz: Tik soğutucusundan üfleyip dondurur, Işıl parlayıp çözer
  suKare(p, l) { return p.i + ',' + Math.round(l.lx + p.ox) + ',' + Math.round(l.lz + p.oz); }
  ufle(o) {
    if (o.ates > 0) return; o.ates = .4; this.taze = this.t; this.emit('ufle', { x: o.x, y: o.y, z: o.z, f: o.f });
    const on = (w, m, g) => { const u = uz(w, o); return Math.abs(w.y - o.y) < 2.4 && u < m && (u < .9 || Math.abs(aci(Math.atan2(w.x - o.x, -(w.z - o.z)) - o.f)) < g); };
    for (const p of this.par) {
      if (p.b.gay) { if (on(p, 3.6, .7)) { if (!p.gh) { p.gh = 1; this.emit('dondu2', p); } else if (p.gh === 2) { p.gh = 3; this.emit('dondu2', p); } } continue; }
      p.m.forEach((r, j) => [...r].forEach((c, i) => { if (c !== 'w') return; const w = { ...this.dunya(p, i - p.ox, j - p.oz), y: p.y }, k = p.i + ',' + i + ',' + j; if (on(w, 3.9, .3)) this.donuk.set(k, 9); }));
    }
    for (const k of this.nes) if (k.t === 'selale' && on(this.yer(k), 2.4, .7)) { if (!k.vur) this.emit('dondu2', this.yer(k)); k.vur = 10; }
  }
  coz(o) {
    this.taze = this.t; const T = this.tik, tk = T.p ? this.suKare(T.p, this.yerel(T.p, T.x, T.z)) : '';
    for (const k of this.donuk.keys()) { const [a, i, j] = k.split(',').map(Number), p = this.par[a]; if (k !== tk && uz(this.dunya(p, i - p.ox, j - p.oz), o) < 1.9) this.donuk.delete(k); }
    for (const k of this.nes) if (k.t === 'selale' && k.vur && uz(this.yer(k), o) < 2.2) { k.vur = 0; this.emit('cozuldu', this.yer(k)); }
    for (const p of this.par) if (p.b.gay && p.gh && uz(p, o) < 2.4) { p.gh = p.gh === 1 ? 2 : 1; p.gt = 5; this.emit(p.gh === 2 ? 'fiskirdi' : 'cozuldu', { x: p.x, y: p.y, z: p.z }); }
  }
  buzlar() {
    const I = this.isil, T = this.tik;
    for (const [k, v] of this.donuk) { const [a, i, j] = k.split(',').map(Number), p = this.par[a], y = I.ic === null && uz(this.dunya(p, i - p.ox, j - p.oz), I) < 1.1, q = v - DT * (y ? 2.2 : 1) * ((this.iki && this.iki.K.buz) || 1); if (q > 0) this.donuk.set(k, q); else this.donuk.delete(k); }
    for (const k of this.nes) if (k.t === 'selale' && k.vur) { k.vur = Math.max(0, k.vur - DT); if (!k.vur && uz(this.yer(k), I) < .8) k.vur = .3; }
    for (const p of this.par) if (p.b.gay) { if (p.gh === 2 && (p.gt -= DT) <= 0) { p.gh = 1; this.emit('indi2', p); } const h = p.gh > 1 ? 1 : 0; p.gk = Math.max(0, Math.min(1, (p.gk || 0) + (h ? DT / 1.1 : -DT / 1.6))); p.y = p.y0 + p.b.gay * p.gk * p.gk * (3 - 2 * p.gk); }
    if (!T.uzak && !T.uc) { const c = this.zemin(T.x, T.z, T.p); if (c === 'w' && !this.bak(T.x, T.z, T.y + .1, 'tik').p) { this.emit('suya', { x: T.x, y: T.y, z: T.z }); if (!this.kurtul2(T)) this.donTik(); } }
  }
  kurtul2(T) { if (this.yurek < 1) return false; const k = this.suKare(T.p, this.yerel(T.p, T.x, T.z)); this.kurtul(T); this.donuk.set(k, 5); return true; }
  // --- kızak: ikisi birden buzuldan aşağı kayar. Tik yön verir ve zıplar, Işıl öndeki ışıkları toplar ve buz perdelerini eritir
  pistX(s) { const a = Math.min(1, s / 14), b = Math.min(1, Math.max(0, (this.B.kizak.boy - s) / 14)); return (4.2 * Math.sin(s / 21) + 2.2 * Math.sin(s / 9.5)) * a * b; }
  pist(s, x = 0, y = 0) { const K = this.B.kizak; return { x: K.x + this.pistX(s) + x, y: K.y - K.egim * Math.max(0, Math.min(K.boy, s)) + y, z: K.z - s }; }
  kizakEylem(o) {
    const z = this.kz, K = this.B.kizak;
    if (o.ad === 'tik') { if (z.y < .05 && z.vy <= 0) { z.vy = 6.4; z.y = .06; this.emit('zipla', this.tik); } return; }
    o.parla = .5; this.taze = this.t; this.emit('parla', o); K.perde.forEach((s, i) => { if (!(z.kir >> i & 1) && s > z.s - 1 && s - z.s < 11) { z.kir |= 1 << i; this.emit('perde', this.pist(s, 0, 1)); } });
  }
  kizak(gt, gi) {
    const z = this.kz, K = this.B.kizak, T = this.tik, I = this.isil;
    if (z.h === 'bekle') { const k = this.nes.find((n) => n.t === 'kizak'), w = this.yer(k); if (uz(T, w) < 1.1 && Math.abs(T.y - w.y) < 1 && uz(I, w) < 2.6 && I.ic === null && !this.misafir) { z.h = 'in'; z.v = 3; this.emit('kizak', { ...z }); } return; }
    if (z.h !== 'in') return; const u = (v) => Math.max(-1, Math.min(1, v || 0));
    z.ser = Math.max(0, z.ser - DT); z.vx += (u(gt.x) * 6.6 - z.vx) * (z.y > .05 ? .03 : .085); z.x += z.vx * DT; if (Math.abs(z.x) > K.gen) { z.x = Math.sign(z.x) * K.gen; if (Math.abs(z.vx) > 2.5) this.emit('kenar', this.pist(z.s, z.x)); z.vx *= -.35; z.v *= .985; }
    const hed = ((gt.z || 0) > .4 ? 6 : (gt.z || 0) < -.4 ? 10.5 : 8.6) * ((this.iki && this.iki.K.kizak) || 1), s0 = z.s; z.v += (hed - z.v) * .018; z.s += z.v * DT; z.ix += u(gi.x) * 6.2 * DT; z.ix = Math.max(-K.gen, Math.min(K.gen, z.ix));
    z.vy -= 15 * DT; z.y += z.vy * DT; const bos = K.yarik.some(([s, b]) => z.s > s && z.s < s + b); if (z.y <= 0) { if (bos) { if (z.y < -1.6) { this.emit('dustu', this.pist(z.s, z.x)); Object.assign(z, { s: z.kr, v: 2, x: 0, vx: 0, y: 0, vy: 0, ser: 0 }); } } else if (z.y < -.5) { z.vy = Math.min(z.vy, -3); if (z.y < -1.6) { this.emit('dustu', this.pist(z.s, z.x)); Object.assign(z, { s: z.kr, v: 2, x: 0, vx: 0, y: 0, vy: 0 }); } } else { if (z.vy < -4) this.emit('kondu', this.pist(z.s, z.x)); z.y = 0; z.vy = 0; } }
    for (const [s, x] of K.tas) if (Math.abs(z.s - s) < .85 && Math.abs(z.x - x) < .95 && z.y < .9 && z.ser <= 0) { z.ser = .8; z.v = 2.6; z.vx = (z.x >= x ? 1 : -1) * 5; this.emit('carpti2', this.pist(s, x)); }
    K.perde.forEach((s, i) => { if (!(z.kir >> i & 1) && s0 < s - .6 && z.s >= s - .6) { z.s = s - .7; z.v = -5; this.emit('tosla2', this.pist(s, z.x)); } });
    K.isik.forEach(([s, x], i) => { if (!(z.al >> i & 1) && Math.abs(z.s + 1.4 - s) < .5 && Math.abs(z.ix - x) < 1.05) { z.al |= 1 << i; z.c++; this.emit('uyandi', this.pist(s, x, .5)); } });
    for (const s of K.kayit) if (z.s >= s && z.kr < s) z.kr = s;
    const a = this.pist(z.s, z.x, z.y), b = this.pist(z.s + 1.4, z.ix, .25), yon = Math.atan2(this.pistX(z.s + 1) - this.pistX(z.s) + z.vx / Math.max(4, z.v), 1); for (const [o, w] of [[T, a], [I, b]]) { o.x = w.x; o.y = w.y; o.z = w.z; o.vx = o.vz = 0; o.f = yon; } I.en = 1; this.bagla(T, T.p); this.bagla(I, I.p); if (T.hp) T.hp = null; if (I.hp) I.hp = null;
    if (z.s >= K.boy) { z.h = 'son'; const p = this.par.find((q) => q.b.varis); T.y = I.y = p.y; T.z = K.z - K.boy - .8; I.z = T.z + .3; I.x = T.x + (T.x > p.x ? -1 : 1); this.bagla(T, p); this.bagla(I, p); this.kayit = { p, lx: T.lx, lz: T.lz }; this.emit('kizak', { ...z }); }
  }
  // --- deniz: su yüksekliği sinyallere göre değişir; yüzen parçalar onunla iner kalkar
  deniz() {
    const D = this.B.su; if (!D) return; let h = D.y; for (const k in D.kat) if (this.ac(k)) h = Math.max(h, D.kat[k]);
    const f = h - this.su, v = (D.v || .8) * DT; if (Math.abs(f) > .001 && h !== this.suH) this.emit('su', { yon: Math.sign(f) }); this.suH = h; this.su += Math.max(-v, Math.min(v, f));
  }
  islan() {
    const T = this.tik, I = this.isil, D = this.nes[I.ic]; if (D && !I.uzak && this.su > D.p.y + D.h + .3) this.eylemIsil(I); if (I.ic === null && !this.den && I.y < this.su + .05) I.y += (this.su + .05 - I.y) * .2;
    if (T.uzak || this.den) return; T.suda = T.y < this.su - .34 ? (T.suda || 0) + DT : 0; if (T.suda < .7) return;
    T.suda = 0; this.emit('suya', T); const k = this.kurtul(T) ? T : { ...this.dunya(this.kayit.p, this.kayit.lx, this.kayit.lz), y: this.kayit.p.y }; this.kuru(k.x, k.z);
  }
  kuru(x, z) { // en yakın kuru kareye bırakır
    let e = 1e9, q = null; for (const p of this.par) { if (p.b.kay || p.b.kaya) continue; p.m.forEach((r, j) => [...r].forEach((ch, i) => { const n = p.b.n && p.b.n[ch]; if (ch === ' ' || ch === '#' || ch === 'I' || (n && KATI.has(n.t))) return; const y = p.y + (n ? n.h || 0 : YUK[ch] || 0), w = this.dunya(p, i - p.ox, j - p.oz), u = Math.hypot(w.x - x, w.z - z); if (y > this.su - .1 && u < e && !this.kutuVar(w.x, w.z, y)) { e = u; q = { p, lx: i - p.ox, lz: j - p.oz, y }; } })); }
    if (q) { const T = this.tik; Object.assign(T, { ...q, vx: 0, vz: 0, inv: 2 }); this.tasi(T); this.emit('geldi', T); } else this.donTik();
  }
  kurtul(o) { if (this.yurek < 1) return false; this.yurek--; o.yh = (o.yh || 0) + 1; o.inv = o === this.tik && this.cek === 'cicek' ? 5.2 : 2.6; this.emit('kurtuldu', o); return true; }
  carp(T) { this.emit('carpti', T); if (!T.uzak && !this.kurtul(T)) this.donTik(); }
  yukseklik(o) { const m = this.bak(o.x, o.z, o.y + .3, 'tik'); return m.p === o.p || (m.p && Math.abs(m.h - o.y) < .4) ? m.h : o.y; }
  donIsil() { const I = this.isil, T = this.tik; this.emit('dondu', { x: I.x, z: I.z, y: I.y }); I.x = T.x; I.z = T.z; I.y = T.y; this.bagla(I, T.p); I.vx = I.vz = 0; I.en = 1; this.emit('geldi', I); }
  donTik() { const T = this.tik, k = this.kayit; Object.assign(T, { p: k.p, lx: k.lx, lz: k.lz, vx: 0, vz: 0, inv: 2 }); this.tasi(T); T.y = k.p.y + .3; T.y = this.yukseklik(T); this.emit('geldi', T); }
  fuze() {
    for (const m of this.mermi) {
      m.t -= DT; if (m.p) { m.lx += m.ex * 10 * DT; m.lz += m.ez * 10 * DT; Object.assign(m, this.dunya(m.p, m.lx, m.lz)); m.y = m.p.y; } else { m.x += m.dx * 10 * DT; m.z += m.dz * 10 * DT; } const o = this.nes.find((k) => k.t === 'kristal' && !(k.diken && (k.vur || m.p !== this.sirt)) && uz(this.yer(k), m) < (k.diken ? .5 : .75) && Math.abs(k.p.y + k.h - m.y) < 1.3);
      if (o && o.kalk && !this.ac(o.kalk)) { m.t = 0; this.emit('zirh', m); continue; } else if (o) { m.t = 0; o.vur = 1; o.kal = o.sure || 0; this.emit('vurdu', this.yer(o)); continue; }
      const c = this.nes.find((k) => k.t === 'catlak' && !k.vur && uz(this.yer(k), m) < .8 && Math.abs(k.p.y - m.y) < 1); if (c) { m.t = 0; c.vur = 1; this.emit('yikildi', this.yer(c)); continue; }
      const G = this.boss; if (G && G.hal === 'kon' && uz(this.bas(), m) < 1.15) { m.t = 0; if (G.can === 5 && Math.abs(m.dx * Math.sin(G.f) - m.dz * Math.cos(G.f)) < .9) this.yarala(); else this.emit('zirh', m); continue; }
      const b = this.bak(m.x, m.z, m.y + .3, 'mermi'); if (b.engel || this.kutuVar(m.x, m.z, m.y)) { m.t = 0; this.emit('sek', m); }
    }
    this.mermi = this.mermi.filter((m) => m.t > 0);
  }
  golgeler() {
    const T = this.tik, I = this.isil;
    for (const g of this.golge) {
      if (g.yg) { this.yengec(g); continue; }
      if (g.can <= 0) { if ((g.bekle -= DT * (this.iki && this.iki.K.golge > 1 ? 2 : 1)) <= 0 && uz(g.ev, T) > 3) { g.can = 1; g.x = g.ev.x; g.z = g.ev.z; } continue; }
      const hk = (this.iki && this.iki.K.golge) || 1; if (g.kac > 0) g.kac -= DT; else g.can = Math.min(1, g.can + DT * .3);
      const y = I.ic === null ? uz(I, g) : 99; if (y < 1.9) this.erit(g, DT * 1.5); const h = uz(T, g); let hx = 0, hz = 0, v = 1.7;
      if (y < 2.6) { hx = g.x - I.x; hz = g.z - I.z; v = 2.4; } else if (h < 6 && T.inv <= 0) { hx = T.x - g.x; hz = T.z - g.z; } else { hx = g.ev.x - g.x; hz = g.ev.z - g.z; v = 1; if (Math.hypot(hx, hz) < .3) v = 0; }
      const l = Math.hypot(hx, hz) || 1, dx = hx / l * v * hk * DT, dz = hz / l * v * hk * DT, o = { ad: 'golge', y: g.y };
      for (const [a, b] of [[dx, dz], [dx, 0], [0, dz]]) { const m = this.bak(g.x + a, g.z + b, g.y, 'golge'); if (!m.engel && m.p && Math.abs(m.h - g.y) < .4 && !this.kutuVar(g.x + a, g.z + b, g.y)) { g.x += a; g.z += b; break; } }
      if (h < .62 && T.inv <= 0 && Math.abs(T.y - g.y) < .8) { g.can = 0; g.bekle = 12; this.carp(T); }
    }
  }
  // Yengeç ışığa yürür (gölgenin tersi). Su üstünü örtünce olduğu yerde uyur.
  yengec(g) {
    const T = this.tik, I = this.isil; g.uyku = this.su > g.y + .25; if (g.uyku) { g.v = 0; return; } if (g.kac > 0) g.kac -= DT;
    const i = uz(I, g), t = uz(T, g); let h = g.ev, v = 1.3, dur = .15; if (g.kac > 0) v = 2; else if (i < 7.5 && !(I.ic === null && I.en < 1)) { h = I; v = 2.1; dur = .95; } else if (t < 3 && T.inv <= 0 && Math.abs(T.y - g.y) < .6) { h = T; v = 1.9; dur = .1; }
    const x = h.x - g.x, z = h.z - g.z, l = Math.hypot(x, z); g.v = l > dur ? v : 0;
    if (this.iki && this.iki.K.yengec) v *= this.iki.K.yengec; if (g.v) { const a = x / l * v * DT, b = z / l * v * DT; for (const [p, q] of [[a, b], [a, 0], [0, b]]) { const X = g.x + p, Z = g.z + q, e = this.bak(X + Math.sign(p) * .45, Z + Math.sign(q) * .45, g.y, 'golge'), m = this.bak(X, Z, g.y, 'golge'); if (!m.engel && !e.engel && m.p && Math.abs(m.h - g.y) < .12) { g.x = X; g.z = Z; break; } } g.f += aci(Math.atan2(x, -z) - g.f) * .1; }
    if (t < .95 && T.inv <= 0 && Math.abs(T.y - g.y) < .6) { g.kac = 3; this.carp(T); }
  }
  // --- boss: dev gece güvesi. G.x, G.z gövdenin ortası; G.y sırtın yüksekliği; başı 6 birim önde.
  // can 5: lambaya konar, başı yandan vurulur. can 4: ışının vardığı tüneğe konar, çan iner. can 3-1: sırtına çıkılır, uçarken üç diken sökülür. can 0: yuvasına iner.
  get faz() { const c = this.boss.can; if (this.bk) return c === 5 ? 0 : c === 4 ? 1 : c > 1 ? 2 : 3; if (this.agac) return c === 5 ? 0 : c > 2 ? 1 : c === 2 ? 2 : 3; if (this.kafa) return c > 3 ? 0 : c > 1 ? 1 : c ? 2 : 3; return c === 5 ? 0 : c === 4 ? 1 : c > 0 ? 2 : 3; }
  bas(G = this.boss) { return { x: G.x + Math.sin(G.f) * 6, z: G.z - Math.cos(G.f) * 6, y: 0 }; }
  siper(o) { // rüzgâr baştan kuyruğa eser; önünde boynuz plakası olan korunur
    const p = this.sirt, l = this.yerel(p, o.x, o.z);
    return p.m.some((r, j) => [...r].some((ch, i) => ch === '#' && Math.abs(i - p.ox - l.lx) < .8 && l.lz - j + p.oz > .3 && l.lz - j + p.oz < 4.5));
  }
  yarala() { const G = this.boss; G.can--; G.hal = 'sars'; G.sure = 2.2; if (this.isil.ic !== null && !this.isil.uzak) this.eylemIsil(this.isil); this.emit('guveVur', { ...G }); }
  can() { const G = this.boss; this.emit('can', this.yer(this.nes.find((o) => o.tunek))); if (G.can === 4 && G.hal === 'kon') this.yarala(); }
  yem() { // güveyi çeken ışık: Işıl'ın girdiği lamba ya da ışının vardığı tünek
    const G = this.boss, D = this.nes[this.isil.ic]; let o = null;
    if (G.can === 5 && D && D.t === 'lamba') o = D; if (G.can === 4) o = this.nes.find((k) => k.tunek && k.isik); if (!o) return null;
    const w = this.yer(o), [a, b] = o.kon; return { x: w.x + a * 7.3, z: w.z + b * 7.3, f: Math.atan2(-a, b) };
  }
  guve() {
    const G = this.boss, B = this.B.boss, T = this.tik, I = this.isil, p = this.sirt, E = B.ev[Math.min(1, this.faz)], y = this.yem(); G.sure -= DT;
    const git = (x, z, Y, v, f) => { const dx = x - G.x, dz = z - G.z, l = Math.hypot(dx, dz), k = Math.min(1, v * DT / (l || 1)); G.x += dx * k; G.z += dz * k; G.y += (Y - G.y) * .05; G.f += aci((f !== undefined && l < 5 ? f : l > .3 ? Math.atan2(dx, -dz) : G.f) - G.f) * .07; return l; };
    const hal = (h, s) => { G.hal = h; G.sure = s; this.emit('guve', { ...G }); };
    if (G.can < 4 && G.can > 0) { const n = 3 - this.nes.filter((o) => o.diken && o.vur).length; if (n < G.can) { G.can = n; this.emit('guveVur', { ...G }); if (!n) hal('in', 9); } }
    if (G.hal === 'sars') { git(E.x, E.z - 17, 3, 9); G.f += DT * 3; if (G.sure <= 0) hal(this.faz === 2 ? 'cok' : 'gez', 5); }
    else if (G.hal === 'cok') { if (git(B.iskele.x, B.iskele.z, 0, 9, 0) < .05 && Math.abs(G.y) < .03) { G.x = B.iskele.x; G.z = B.iskele.z; G.f += aci(-G.f) * .1; if (Math.abs(aci(G.f)) < .01) { G.y = G.f = 0; hal('yat', 1.4); } } }
    else if (G.hal === 'yat') { if (T.p !== p || I.p !== p) G.sure = 1.4; else if (G.sure <= 0) { G.tur = 0; this.kayit = { p, lx: 0, lz: 4 }; hal('uc', 3); } }
    else if (G.hal === 'uc' || G.hal === 'in') { // fenerin çevresinde uçuş
      const R = B.tur, in_ = G.hal === 'in', son = (Math.floor(((G.tur || 0) - Math.PI) / 6.2832 + (G.hedef ? 0 : 1)) * 6.2832) + Math.PI; if (in_ && !G.hedef) G.hedef = son - G.tur < .5 ? son + 6.2832 : son;
      const kalan = in_ ? G.hedef - G.tur : 9, v = in_ ? Math.min(17, .25 + kalan * 20) : 6.5; G.v = (G.v || 0) + (v - (G.v || 0)) * (in_ && kalan < .7 ? .2 : .012); G.tur += Math.min(kalan, G.v * DT / R);
      G.x = B.iskele.x - R + Math.cos(G.tur) * R; G.z = B.iskele.z - Math.sin(G.tur) * R; G.f = -G.tur; const Y = in_ && kalan < .6 ? Math.max(0, kalan * 10) : 6 + Math.sin(G.tur * 5) * .8; G.y += (Y - G.y) * (in_ && kalan < .6 ? .12 : .012);
      if (in_) { G.es = 0; if (kalan < .002 && G.y < .03) { G.y = 0; G.tur = G.hedef; G.x = B.iskele.x - 2 * R; G.z = B.iskele.z; G.f = -G.hedef; hal('yuva', 0); } }
      else if (G.sure <= 0) { G.es = G.es ? 0 : 1; G.sure = G.es ? 2.6 : 3.2; this.emit(G.es ? 'ruzgar' : 'dindi', { ...G }); }
    } else if (G.hal === 'yuva') { const D = this.nes[I.ic]; if (D && D.t === 'yuva' && !this.son) { this.son = 'kazandi'; this.emit('kazandi', this.yer(D)); } }
    else if (y && G.hal !== 'dalis') { // ışığa gel
      if (G.hal === 'gez') hal('gel', 9);
      if (G.hal === 'gel') { if (git(y.x, y.z, 2.2, 9.5, y.f) < .15 && Math.abs(aci(y.f - G.f)) < .02) hal('kon', 5); }
      else { git(y.x, y.z, 1.9, 2, y.f); if (G.can === 5 && G.sure <= 0) { hal('gez', 4); if (I.ic !== null && !I.uzak) this.eylemIsil(I); this.emit('cirpti', { ...G }); } }
    } else if (G.hal === 'gel' || G.hal === 'kon') hal('gez', 3.5);
    else if (G.hal === 'gez') { G.aci += DT * .5; git(E.x + Math.sin(G.aci) * 13, E.z - 17 + Math.cos(G.aci) * 3, 4, 8); if (G.sure <= 0) { if (uz(T, E) < 10 && T.inv <= 0 && this.t > 7) { G.hx = T.x; G.hz = T.z; G.hf = Math.atan2(T.x - G.x, -(T.z - G.z)); G.vur = 0; hal('dalis', 1.9); } else G.sure = 1; } }
    else if (G.hal === 'dalis') { // yerdeki halka kapanınca başını oraya indirir
      const u = G.sure > .45; git(G.hx - Math.sin(G.hf) * (u ? 9 : 6), G.hz + Math.cos(G.hf) * (u ? 9 : 6), u ? 5.5 : 2, u ? 12 : 14, G.hf); if (!u) G.y += (2 - G.y) * .12;
      if (G.sure <= 0 && !G.vur) { G.vur = 1; this.emit('indi', { x: G.hx, y: 0, z: G.hz }); if (!T.uzak && T.inv <= 0 && uz(T, { x: G.hx, z: G.hz }) < 1.5) { this.carp(T); } }
      if (G.sure <= -.8) hal('gez', 6.5);
    }
    this.sirtla();
    if (G.es && !T.uzak && T.p === p && !this.siper(T)) { const s = 6 * DT; T.esti = .2; this.yuru(T, -Math.sin(G.f) * s, Math.cos(G.f) * s); }
  }
  sirtla() { const G = this.boss, p = this.sirt; const dy = G.y - p.y; p.x = G.x; p.z = G.z; p.y = G.y; for (const o of [this.tik, this.isil]) if (o.p === p && p.acik) { o.y += dy; if (o.zemin !== undefined) o.zemin += dy; } p.rot = p.hedef = -G.f; p.acik = ['yat', 'uc', 'in', 'yuva'].includes(G.hal); }
  // --- ikinci boss: dipteki ahtapot. Ateş yok; kollarına batık gemilerin zincirleri dolanmış, beş kilidin her biri bir can.
  // can 5-4: kol Tik'in durduğu sütuna iner, Işıl mengeneyi kapatır, Tik kilidi açar. can 3-2: gemide Tik zıpkının başına geçip zincire atar, Işıl gemiyi uzağa sürerken Tik asılır; gerilim dolunca zincir kopar.
  // can 1: deniz boşalır, Işıl kollara parlayıp kaldırtır, Tik son kilide varır. can 0: dev ikisini avucunda yuvasına çıkarır.
  // hx, hz: vuruşun yeri (gemide güverteye göre). hedef: güvertedeki vuruşa kalan süre. es: tutulan mengene, zincir ya da kalkan kol. v: gerilim, kolun havada kalacağı süre ya da yükseliş.
  // nis: Tik zıpkının başında. zaci: namlunun yönü. ok: zıpkının aldığı yol, eksiyse geri sarılıyor.
  ahtapotKur(B) {
    this.kafa = 1; this.gemi = this.par.find((p) => p.b.gemi); this.el = this.par.find((p) => p.b.el);
    this.boss = { can: 5, hal: 'uyku', sure: 2, x: B.ev.x, z: B.ev.z - 9, y: 0, f: 0, hx: 0, hz: 0, hf: 0, es: -1, aci: 0, tur: 0, v: 0, hedef: 4.5, nis: 0, zaci: 0, ok: 0 };
  }
  hal(h, s) { const G = this.boss; G.hal = h; G.sure = s; this.emit('ahtapot', { ...G }); }
  vurus(b) { if ((this.kafa || this.agac || this.bk || this.kb || this.tb) && this.t - (this.sonVur || -9) < 1.5) return; this.sonVur = this.t; this.emit('guveVur', { ...b }); }
  kopar(h = 'sars', s = 2.4) { const G = this.boss; G.can--; G.v = 0; G.nis = G.ok = 0; this.vurus(G); this.hal(h, s); }
  // Tik yerdeki kolun içinden ve ahtapotun üstünden geçemez; dışarı doğru her zaman çıkabilir
  kolUzak(x, z, y) {
    const G = this.boss, B = this.B.boss; let u = 9; if (['yerde', 'tut'].includes(G.hal) && y > -1 && z < G.hz + 1.6) u = Math.abs(x - G.hx);
    if (y < -4 && G.hal !== 'kalk') { u = Math.min(u, Math.hypot(x - G.x, z - G.z) - 2.6); if (G.can) B.kol.forEach((k, i) => { if (!(G.es === i && G.v > 0)) u = Math.min(u, Math.abs(z - k.z)); }); }
    return u;
  }
  kolEngel(o, x, z) { if (!this.kafa) return false; const u = this.kolUzak(x, z, o.y); return u < .72 && u < this.kolUzak(o.x, o.z, o.y); }
  kancaYeri() { const G = this.boss, g = this.gemi; return this.B.boss.zincir.findIndex((c, i) => !(G.tur >> i & 1) && Math.hypot(c.x - g.x, c.z - g.z) < 7); }
  // Zıpkın saplıyken kol iner: gemi zincire bağlı kaldığı için kaçış yana doğrudur. Açık olan yanın yönü
  kacYon() {
    const G = this.boss, g = this.gemi, c = this.B.boss.zincir[G.es]; if (!c) return { x: 0, z: 0 }; const x = g.x - c.x, z = g.z - c.z, u = Math.hypot(x, z) || 1, s = g.b.sur; let en = -99, o = null;
    for (const y of [-1, 1]) { const a = z / u * y, b = -x / u * y, X = g.x + a * 3, Z = g.z + b * 3; let p = Math.min(9, Math.hypot(X - G.x, Z - G.z)) + .8 * Math.sign(g.vx * a + g.vz * b); if (X < s.x[0] + g.ox || X > s.x[1] + g.ox || Z < s.z[0] + g.oz || Z > s.z[1] + g.oz || this.cakisir(g, X, Z)) p -= 20; if (p > en) { en = p; o = { x: a, z: b }; } } return o;
  }
  zipkin() { return this.yer(this.nes.find((n) => n.t === 'kanca')); }
  // Namlunun ucu hangi zinciri gösteriyor? Yoksa -1
  nisanda() { const G = this.boss, w = this.zipkin(), a = Math.sin(G.zaci), b = -Math.cos(G.zaci); return this.B.boss.zincir.findIndex((c, i) => { const x = c.x - w.x, z = c.z - w.z, u = x * a + z * b; return !(G.tur >> i & 1) && u > 0 && u < 8 && Math.abs(x * b - z * a) < .95; }); }
  zipkinAdim() { // Tik zıpkının başındayken çubuk yürütmez: önce nişan alır, zıpkın saplanınca zinciri asılır
    const G = this.boss, T = this.tik, g = this.gemi, q = this.tg || { x: 0, z: 0 }, w = this.zipkin(), c = this.B.boss.zincir; if (!['acik', 'cek'].includes(G.hal)) { G.nis = G.ok = 0; return; }
    if (G.hal === 'cek') { const k = c[G.es]; if (k) G.zaci += aci(Math.atan2(k.x - w.x, -(k.z - w.z)) - G.zaci) * .3; }
    else if (G.nis && !G.ok && Math.hypot(q.x, q.z) > .3) { let y = Math.atan2(q.x, -q.z); c.forEach((k, i) => { const x = k.x - w.x, z = k.z - w.z, e = Math.atan2(x, -z); if (!(G.tur >> i & 1) && Math.hypot(x, z) < 8 && Math.abs(aci(e - y)) < .6) y = e; }); /* tuşlar yalnız sekiz yön verir; zincire yakın yön zincire oturur */ const d = aci(y - G.zaci); const h = (this.nisanda() >= 0 ? .7 : 1.8) * DT; G.zaci = aci(G.zaci + Math.max(-h, Math.min(h, d))); }
    if (G.ok > 0) {
      G.ok += 15 * DT; const x = w.x + Math.sin(G.zaci) * G.ok, z = w.z - Math.cos(G.zaci) * G.ok, i = c.findIndex((k, j) => !(G.tur >> j & 1) && Math.hypot(k.x - x, k.z - z) < 1.4);
      if (this.misafir) G.ok = Math.min(8, G.ok); // saplandı mı, ev sahibi söyler
      else if (i >= 0) { G.es = i; G.v = G.ok = 0; G.hedef = 3.4; this.hal('cek', 0); }
      else if (G.ok > 8) { G.ok = -8; this.emit('iska', { x, y: 0, z }); }
    } else if (G.ok < 0) G.ok = Math.min(0, G.ok + 9 * DT);
    if (!G.nis || T.uzak) return; if (T.p !== g) { G.nis = 0; return; }
    const l = this.yerel(g, w.x - Math.sin(G.zaci) * .95, w.z + Math.cos(G.zaci) * .95); T.lx += (l.lx - T.lx) * .25; T.lz += (l.lz - T.lz) * .25; T.vx = T.vz = 0; this.tasi(T); T.f = G.zaci;
  }
  // Tik'in boss'a özel eylemleri. sor: yalnız yapılabilir mi diye bakar
  kolEylem(o, sor) {
    const G = this.boss, y = (k) => uz(this.yer(k), o) < 1.75 && Math.abs(k.p.y + k.h - o.y) < .8;
    if (G.hal === 'tut') { const k = this.nes.filter((n) => n.t === 'mengene')[G.es]; if (k && y(k)) { if (!sor) { k.al = 1; if (this.isil.ic !== null && !this.isil.uzak) this.eylemIsil(this.isil); this.kopar(); } return 'Kilidi aç'; } }
    if (G.hal === 'acik') { const k = this.nes.find((n) => n.t === 'kanca'); if (G.nis) { const u = this.kancaYeri() >= 0; if (!sor) { this.taze = this.t; if (!G.ok) { if (u) { const w = this.zipkin(); this.B.boss.zincir.forEach((c, i) => { const x = c.x - w.x, z = c.z - w.z, e = Math.atan2(x, -z); if (!(G.tur >> i & 1) && Math.hypot(x, z) < 8 && Math.abs(aci(e - G.zaci)) < .4) G.zaci = e; }); /* çevrim içi gecikme ya da sallanan gemi yeşil yanmış atışı boşa çıkarmasın */ G.ok = .6; this.emit('zipkin', this.yer(k)); } else G.nis = 0; } } return G.ok ? 'Sarıyor' : u ? 'At' : 'Bırak'; } if (y(k) && G.hedef >= 1.4) { if (!sor) { G.nis = 1; this.taze = this.t; this.emit('basina', this.yer(k)); } return 'Nişan al'; } }
    if (G.hal === 'cek') { const k = this.nes.find((n) => n.t === 'kanca'); if (G.nis) { if (!sor) { this.taze = this.t; if (this.t - (this.basT || -9) > .1) { this.basT = this.t; if (this.gemiCek) G.v = Math.min(.99, G.v + .012); this.emit('cekti', this.yer(k)); } } return 'Çek'; } if (y(k)) { if (!sor) { G.nis = 1; this.taze = this.t; } return 'Tut'; } }
    if (G.hal === 'dip') { const k = this.nes.find((n) => n.t === 'kilit'); if (y(k)) { if (!sor) { G.es = -1; this.kopar('el', 2); } return 'Kilidi aç'; } }
    return '';
  }
  sev(o) { // kuma oturmuş kolun ucunda parlayınca kol kalkar
    const G = this.boss; if (G.hal !== 'dip') return; const i = this.B.boss.kol.findIndex((k) => Math.hypot(k.x - o.x, k.z - o.z) < 2.7); if (i < 0) return; G.es = i; G.v = 7; this.emit('sevdi', { x: this.B.boss.kol[i].x, z: this.B.boss.kol[i].z, y: -6, i });
  }
  elTasi() { // avuç: önce denizle birlikte yükselir, sonra yuvaya yanaşır
    const G = this.boss, p = this.el, v = G.hal === 'kalk' ? G.v : G.hal === 'yuva' ? 1 : 0, k = (a, b) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    p.acik = ['el', 'kalk', 'yuva'].includes(G.hal); p.y = p.y0 + (this.B.boss.yuva.y - p.y0) * k(0, .72); p.z = p.z0 + (this.B.boss.yuva.z - p.z0) * k(.6, 1);
  }
  ahtapot() {
    const G = this.boss, B = this.B.boss, T = this.tik, I = this.isil, g = this.gemi, C = B.orta; G.sure -= DT;
    const yuz = (x, z, y, v) => { const a = x - G.x, b = z - G.z, l = Math.hypot(a, b), k = Math.min(1, v * DT / (l || 1)); G.x += a * k; G.z += b * k; G.y += (y - G.y) * .02; return l; }, vur = (kisi) => { if (!T.uzak && T.inv <= 0 && kisi) { this.carp(T); return true; } return false; };
    G.f += aci(Math.atan2(T.x - G.x, T.z - G.z) - G.f) * .03; this.zipkinAdim();
    if (G.hal === 'uyku') { if (G.sure <= 0 && !this.misafir) this.hal('dogus', 4.6); return; }
    if (G.hal === 'dogus') { if (G.sure < 1.7) yuz(B.ev.x, B.ev.z, 0, 7); if (G.sure <= 0 && !this.misafir) { G.x = B.ev.x; G.z = B.ev.z; this.hal('bekle', 2.4); } return; }
    if (G.hal === 'sars') { if (G.sure <= 0) this.hal(G.can > 3 ? 'bekle' : G.can === 3 ? 'gec' : G.can === 2 ? 'acik' : 'girdap', G.can > 3 ? 2.5 : 0); }
    else if (G.hal === 'bekle') { if (G.sure <= 0) { G.hx = Math.max(B.sinir[0], Math.min(B.sinir[1], Math.round(T.x * 2) / 2)); G.hz = Math.max(1.5, T.z); this.hal('nisan', G.tur ? 1.25 : 1.6); } }
    else if (G.hal === 'nisan') { if (G.sure <= 0) { vur(Math.abs(T.x - G.hx) < .85 && T.z < G.hz + 1.6); this.emit('indi', { x: G.hx, y: 0, z: G.hz }); this.hal('yerde', 1.9); } }
    else if (G.hal === 'yerde') {
      const M = this.nes.filter((n) => n.t === 'mengene'), i = M.findIndex((m) => { const w = this.yer(m); return !m.al && Math.abs(w.x - G.hx) < 1.1 && w.z < G.hz + 1.6 && this.sig['m' + (M.indexOf(m) + 1)]; });
      if (i >= 0) { G.hx = this.yer(M[i]).x; G.es = i; this.hal('tut', 9); } else if (G.sure <= 0) { const iki = G.can === 4 && !G.tur; G.tur = iki ? 1 : 0; this.hal('bekle', iki ? .5 : 3); }
    } else if (G.hal === 'tut') { // zinciri çeker; ışık çıkarsa ya da süre dolarsa kurtulur
      const m = this.nes.filter((n) => n.t === 'mengene')[G.es]; if (!this.sig['m' + (G.es + 1)] || G.sure <= 0) { if (I.ic !== null && !I.uzak) this.eylemIsil(I); G.es = -1; this.emit('kurtuldu2', { x: G.hx, y: 0, z: 3 }); this.hal('bekle', 3); }
    } else if (G.hal === 'gec') { // gemiye binmelerini bekler
      G.tur = 0; const l = yuz(C.x, C.z, 0, 7); if (l < .5 && T.p === g && I.p === g) { this.kayit = { p: g, lx: 0, lz: 1 }; G.hedef = 5; G.es = -1; this.hal('acik', 0); }
    } else if (G.hal === 'acik' || G.hal === 'cek') {
      yuz(C.x, C.z, 0, 7); let a = g.x - C.x, b = g.z - C.z, l = Math.hypot(a, b) || 1; a /= l; b /= l; const it = (x, z) => { const s = g.b.sur, X = Math.max(s.x[0] + g.ox, Math.min(s.x[1] + g.ox, g.x + x)), Z = Math.max(s.z[0] + g.oz, Math.min(s.z[1] + g.oz, g.z + z)); if (!this.cakisir(g, X, g.z)) g.x = X; if (!this.cakisir(g, g.x, Z)) g.z = Z; };
      if (G.hal === 'acik') { const dur = this.demir || (G.nis && !G.tur); if (l < 17 && !dur) it((-b * 1.15 - a * .5) * DT, (a * 1.15 - b * .5) * DT); if (G.nis && G.tur) { const s = Math.cos(this.t * 1.5) * 1.9 * DT; it(-b * s, a * s); } /* ikinci zincirde dev gemiyi sağa sola sallar */ if (l < 6.2) { g.vx = a * 7; g.vz = b * 7; it(a * .12, b * .12); if (!(G.vur > 0)) { G.vur = 1.5; this.emit('savrul', { x: g.x, y: 0, z: g.z }); } } G.vur = (G.vur || 0) - DT; }
      else { // halat: gemi dışarı giderken Tik de asılınca gerilir
        const c = B.zincir[G.es], x = g.x - c.x, z = g.z - c.z, u = Math.hypot(x, z), m = Math.hypot(c.x - C.x, c.z - C.z), px = (c.x - C.x) / m, pz = (c.z - C.z) / m, q = this.tg || { x: 0, z: 0 }; if (this.demir) { // tek kişilik: Tik asılırken gemi devden uzaklaşana dek kayanın çevresinde kayar, sonra düz çeker; kuzey kapalı, hep güneyden
          const n = u || 1, f = Math.atan2(x, z) - Math.atan2(px, pz), yakin = Math.hypot(g.x - C.x, g.z - C.z) < 8.5, r = !yakin || u < 5 ? 2.6 : .4; let vx, vz;
          if (Math.hypot(q.x, q.z) > .3) { const k = Math.max(1, Math.hypot(q.x, q.z)), e = Math.min(0, (q.x * x + q.z * z) / n / k) * (u < 5.6 ? 1 : 0); const d = u < 5.6 ? 1.6 : 0; vx = (q.x / k - x / n * e) * 4.8 + x / n * d; vz = (q.z / k - z / n * e) * 4.8 + z / n * d; } // çubuk gemiyi doğrudan sürer, yalnız kayaya bindirmez
          else { const t = yakin ? -Math.sign(f) * Math.min(3, Math.abs(f) * 6) : 0; vx = x / n * r + z / n * t; vz = z / n * r - x / n * t; }
          this.dv = this.dv || { x: 0, z: 0 }; this.dv.x += (vx - this.dv.x) * .14; this.dv.z += (vz - this.dv.z) * .14; g.vx = this.dv.x; g.vz = this.dv.z; it(g.vx * DT, g.vz * DT);
        }
        if (l < 6.8) it(a * .07, b * .07); /* dev gemiyi kendinden iter, gemi dibine sıkışmaz */
        const cek = Math.max(g.vx * px + g.vz * pz, (g.vx * x + g.vz * z) / (u || 1)), sin = Math.max(7.2, u - 7 * DT); if (u > sin) { g.x = c.x + x / u * sin; g.z = c.z + z / u * sin; }
        // Tik için çubuğun yönü önemsizdir, tuşa basmak da sayılır. Kazanılan gerilim kendiliğinden azalmaz, yalnız kol çarpınca düşer. Dolunca zincir kendiliğinden kopar.
        const gemi = u > 4.8 && (this.demir || cek > .5 || (u > 6.4 && Math.hypot(g.vx, g.vz) > .5)), asil = !!G.nis && !(this.t < this.sersem) && (Math.hypot(q.x, q.z) > .25 || this.t - (this.basT || -9) < .5 || this.yalniz === 'isil'), v0 = G.v; this.gemiCek = gemi; G.gergin = gemi && asil; G.yarim = asil ? 1 : gemi ? 2 : 0;
        if (G.gergin) G.v = Math.min(this.misafir ? .99 : 1, G.v + .13 * DT); if (v0 < .75 && G.v >= .75) this.emit('gerildi', { x: g.x, y: 1, z: g.z });
        if (G.v >= 1 && !this.misafir) { this.kopuk = G.es; G.tur |= 1 << G.es; G.hedef = 5; G.es = -1; this.kopar(); }
      }
      // kol güverteye iner: Tik'in durduğu sıraya
      const e = G.hedef; G.hedef -= DT; if (G.hal === 'acik' && G.nis && e >= 1.4) G.hedef = Math.max(1.8, G.hedef); if (e >= 1.4 && G.hedef < 1.4) { G.hz = T.p === g ? Math.max(-3, Math.min(3, T.lz)) : 0; if (G.hal === 'cek') { G.hx = T.p === g ? T.x : g.x; G.hz += g.z; } /* zıpkın saplıyken kol denizdeki sabit bir noktaya iner */ this.emit('kalkti', { x: g.x, y: 1, z: g.z }); }
      if (G.hedef <= 0 && G.hal === 'cek') {
        const u = Math.hypot(T.x - G.hx, T.z - G.hz), v = T.p === g && u < 1.35, de = Math.abs(g.x - G.hx) < 1.9 && Math.abs(g.z - G.hz) < 3.7; this.emit('indi', { x: G.hx, y: de ? g.y : this.su, z: G.hz, bos: !de }); vur(v);
        if (v) { G.v = Math.max(0, G.v - .25); this.sersem = this.t + 1; } else if (G.nis) { G.v = Math.min(.99, G.v + .08); this.emit('siyirdi', { x: G.hx, y: 0, z: G.hz }); } G.hedef = 4.2;
      } else if (G.hedef <= 0) { this.emit('indi', { x: g.x, y: g.y, z: g.z + G.hz }); const v = T.p === g && Math.abs(T.lz - G.hz) < .85; vur(v); if (v) G.nis = 0; G.hedef = 5.5; }
    } else if (G.hal === 'girdap') { // deniz boşalır, gemi dibe oturur
      G.es = -1; if (!T.uzak && T.p !== g) this.donTik(); if (!I.uzak && I.ic === null && I.p !== g) this.donIsil(); yuz(C.x, B.dip.z, -6, 5); const a = B.iner.x - g.x, b = B.iner.z - g.z, l = Math.hypot(a, b), k = Math.min(1, 3.2 * DT / (l || 1)); g.x += a * k; g.z += b * k; g.vx = g.vz = 0; if (l < .02 && this.su < -6.3) { g.x = B.iner.x; g.z = B.iner.z; G.x = C.x; G.z = B.dip.z; if (I.ic !== null && !I.uzak) this.eylemIsil(I); this.kayit = { p: g, lx: 0, lz: 1 }; this.hal('dip', 0); }
    } else if (G.hal === 'dip') { G.y += (-6 - G.y) * .05; if (G.v > 0) { G.v -= DT; const k = B.kol[G.es]; if (k && G.v < .15 && !(G.v > 0 && Math.abs(T.z - k.z) > 1)) G.v = Math.abs(T.z - k.z) < 1 ? .15 : 0; } }
    else if (G.hal === 'el') { if (T.p === this.el && I.p === this.el && G.sure <= 0) { G.v = 0; this.hal('kalk', 0); } }
    else if (G.hal === 'kalk') { G.v = Math.min(1, G.v + DT / 13); if (G.v >= 1) this.hal('yuva', 0); }
    else if (G.hal === 'yuva') { const D = this.nes[I.ic]; if (D && D.t === 'yuva' && !this.son) { this.son = 'kazandi'; this.emit('kazandi', this.yer(D)); } }
    this.elTasi();
  }
  // --- üçüncü boss: Ağlayan Söğüt. Vurulmaz, avutulur.
  // can 5: ardından gelen kararmadan kaçılır. can 4-3: mırıldandığı ninni çiçeklerle geri çalınır, ikincisinde yerde bir kök döner. can 2: hıçkırığı rüzgâr olur, Tik Işıl'a siper olur. can 1: Tik sarılır, Işıl kalbine girer.
  // hx: kararmanın vardığı x. tur: doğru çalınan nota. aci: dönen kökün yönü ya da rüzgârın evresi. es: esiyor. nis: Tik sarılıyor. v: açılma. hedef: son notadan beri geçen süre.
  sogutKur(B) { this.agac = 1; this.boss = { can: 5, hal: 'agla', sure: 4.5, x: B.ev.x, z: B.ev.z, y: 0, f: 0, hx: B.on, hz: 0, hf: 0, es: 0, aci: 1.2, tur: 0, v: 0, hedef: 0, nis: 0, zaci: 0, ok: 0 }; }
  shal(h, s) { const G = this.boss; G.hal = h; G.sure = s; this.emit('sogut', { ...G }); }
  avut(s = 3) { const G = this.boss; G.can--; G.tur = G.hedef = G.es = 0; this.vurus(G); this.shal('sars', s); }
  get ezgi() { return this.B.boss.ezgi[this.boss.can === 4 ? 0 : 1]; }
  static get NOTA() { return .85; }
  // Söğüt söylerken o an parlayan çiçek, yoksa -1
  get soylenen() { const G = this.boss; if (G.hal !== 'soyle') return -1; const u = this.ezgi.length * Oyun.NOTA - G.sure, i = Math.floor(u / Oyun.NOTA); return u < 0 || u / Oyun.NOTA - i > .75 ? -1 : this.ezgi[i] ?? -1; }
  calgi(kim, o) { const y = kim === 'tik' ? 1.45 : 1.9; return this.nes.filter((n) => n.t === 'nota' && n.kim === kim && uz(this.yer(n), o) < y).sort((a, b) => uz(this.yer(a), o) - uz(this.yer(b), o))[0]; }
  cal(kim, o) {
    const G = this.boss, n = this.calgi(kim, o); if (!n || !['soyle', 'dinle'].includes(G.hal)) return false; n.cal = this.t; this.taze = this.t; const d = G.hal === 'dinle', iyi = d && this.ezgi[G.tur] === n.no;
    this.emit('nota', { ...this.yer(n), no: n.no, iyi: !d || iyi, d }); if (!d || this.misafir) return true;
    G.hedef = 0; if (!iyi) { G.tur = 0; this.shal('yanlis', 1.5); } else if (++G.tur >= this.ezgi.length) this.avut(3.2); return true;
  }
  sogutEylem(o, sor) {
    const G = this.boss; if (G.hal === 'kovuk') { const k = this.nes.find((n) => n.t === 'yuva'); if (uz(this.yer(k), o) < 1.9) { if (!sor) { G.nis = G.nis ? 0 : 1; this.taze = this.t; o.vx = o.vz = 0; this.emit(G.nis ? 'sarildi' : 'birakti', o); } return G.nis ? 'Bırak' : 'Sarıl'; } return ''; }
    if (['soyle', 'dinle'].includes(G.hal) && this.calgi('tik', o)) { if (!sor) this.cal('tik', o); return 'Çal'; } return '';
  }
  // Rüzgârda Işıl, Tik'in arkasındaysa korunur
  siperde() { const T = this.tik, I = this.isil, a = I.z - T.z; return a > .2 && a < 2.6 && Math.abs(I.x - T.x) < 1.15; }
  // Rüzgârla yuvarlanan diken topları: her birinin sırası ve evresi sabittir
  toplar() { const G = this.boss, Y = this.B.boss.yol; if (G.hal !== 'esinti') return []; return [0, 1, 2].map((k) => { const u = (G.aci * .19 + k / 3) % 1, n = Math.floor(G.aci * .19 + k / 3); return { x: Y.x + [-1.5, 1.4, -.2, 1.6, -1.2, .5][(n * 2 + k) % 6], z: Y.z[0] + (Y.z[1] - Y.z[0]) * u, u }; }); }
  savur(T, x, z) { T.vx = x; T.vz = z; T.sersem = .45; T.inv = T === this.tik && this.cek === 'cicek' ? 2.6 : 1.3; this.emit('savurdu', T); }
  sogut() {
    const G = this.boss, B = this.B.boss, T = this.tik, I = this.isil, A = this.par.find((p) => p.b.meydan), ev = !this.misafir; G.sure -= DT; if (T.sersem > 0) { T.sersem -= DT; if (!T.uzak && !T.uc) this.yuru(T, T.vx * DT * .6, T.vz * DT * .6); }
    const git = (x, z, v) => { const a = x - G.x, b = z - G.z, l = Math.hypot(a, b), k = Math.min(1, v * DT / (l || 1)); G.x += a * k; G.z += b * k; };
    if (G.hal === 'agla') { if (ev && (G.sure <= 0 || T.x > 3)) this.shal('kovala', 0); }
    else if (G.hal === 'kovala') {
      const u = T.x - G.hx, v = u > 11 ? 4.4 : u > 7 ? 2.5 : u > 4 ? 1.9 : 1.25; G.hx = Math.min(B.dur, G.hx + v * (this.yalniz ? .85 : 1) * DT); git(G.hx - 1.2, B.ev.z, 6);
      if (T.x < G.hx && !T.uc) { if (!T.uzak && T.inv <= 0) this.carp(T); if (ev) G.hx = Math.min(G.hx, T.x - 7); }
      if (!I.uzak && I.ic === null && I.x < G.hx - .3) this.donIsil();
      if (ev && T.p === A && I.p === A) { this.kayit = { p: A, lx: T.lx, lz: T.lz }; this.avut(4); }
    } else git(B.kok.x, B.kok.z, 7);
    if (G.hal === 'sars' && G.sure <= 0 && ev) { if (G.can > 2) this.shal('soyle', this.ezgi.length * Oyun.NOTA + .9); else this.shal(G.can === 2 ? 'esinti' : 'kovuk', 0); }
    if (G.hal === 'yanlis' && G.sure <= 0 && ev) this.shal('soyle', this.ezgi.length * Oyun.NOTA + .5);
    if (G.hal === 'soyle' && G.sure <= 0 && ev) { G.tur = G.hedef = 0; this.shal('dinle', 0); }
    if (G.hal === 'dinle') G.hedef += DT;
    if (G.can === 3 && ['soyle', 'dinle', 'yanlis'].includes(G.hal)) { // dönen kök: Tik üstünden itkiyle geçer
      G.aci = aci(G.aci + .75 * DT); const x = T.x - (A.x), z = T.z - (A.z), r = Math.hypot(x, z), e = aci(Math.atan2(z, x) - G.aci); if (!T.uzak && !T.uc && T.inv <= 0 && r > .6 && r < B.kolboy && Math.abs(e) * r < .5) this.savur(T, -z / r * 7, x / r * 7);
    }
    if (G.hal === 'esinti') {
      G.aci += DT; const c = G.aci % 5, es = c > 2.1 ? 1 : 0; if (es !== G.es) { G.es = es; this.emit(es ? 'hickirik' : 'dindi', { ...G }); }
      const yol = (o) => Math.abs(o.x - B.yol.x) < 3.6 && o.z < A.z - 7.4 && o.z > B.yol.z[0] - .5; if (es && !T.uzak && !T.uc && yol(T)) { this.yuru(T, 0, 2.9 * DT); T.esti = .2; }
      if (es && !I.uzak && I.ic === null && yol(I) && !this.siperde()) { I.en -= DT * .75; I.z += 3.6 * DT; this.bagla(I, I.p); I.savruk = .2; if (I.en <= 0) this.donIsil(); }
      for (const q of this.toplar()) if (!T.uzak && T.inv <= 0 && !T.uc && Math.hypot(q.x - T.x, q.z - T.z) < .85) this.savur(T, (T.x - q.x) * 3, 7);
      if (ev && this.sig.kk) { if (!I.uzak && uz(I, T) > 4) this.donIsil(); this.avut(2.6); }
    }
    if (G.hal === 'kovuk') { const D = this.nes[I.ic]; if (ev && G.nis && D && D.t === 'yuva') { G.can = 0; G.v = 0; this.vurus(G); this.shal('acil', 0); } }
    if (G.hal === 'acil') { G.nis = 1; G.v = Math.min(1, G.v + DT / 5); if (G.v >= 1 && ev && !this.son) { this.son = 'kazandi'; this.emit('kazandi', this.yer(this.nes.find((n) => n.t === 'yuva'))); } }
  }
  // --- dördüncü boss: Buz Kıran. Düşman değil: "dur" emri hiç gelmediği için çalışmayı bırakmamış son makine.
  // can 5: gölde kendi rotasında gider. Işıl önüne su birikintisi açar, palet suya batınca Tik dondurur; iki palet de donunca durur.
  // can 4: içine girilir, üç silindirin ısısı yeşilde tutulur (Tik soğutur, Işıl ısıtır). can 3-2: güvertesinden iki dev kolla çatlayan buzul tutulur.
  // can 1: büyük çatlağın iki ucuna birlikte dikilinir. can 0: durur.
  // hx, hz, ok: birikintinin yeri ve kalan süresi (güvertede ok: açılan delik sayısı). es: donan paletler (1 sol, 2 sağ). zaci: batan yan. tur: rota sırası ya da onarılan delik. v: yeşilde kalma, su basıncı, kapanış. nis: çatlağın uçları (Tik*10+Işıl). l: silindir ısıları ya da güvertedeki beş şerit (+ su, - buz tıkacı).
  kiranKur(B) { this.bk = 1; this.boss = { can: 5, hal: 'uyan', sure: 5.5, x: B.ev[0], z: B.ev[1], y: -3.4, f: Math.PI, hx: 0, hz: 0, hf: 0, es: 0, aci: 0, tur: 0, v: 0, hedef: 0, nis: 0, zaci: 0, ok: 0, l: 0 }; }
  kiranHal(h, s = 0) { const G = this.boss; G.hal = h; G.sure = s; this.kiranGec(); this.emit('kiran', { ...G }); }
  kiranDin(s = 3) { const G = this.boss; G.can--; this.vurus(G); this.kiranHal('sars', s); }
  // Yeni yere geçiş: herkes kendi karakterini taşır
  kiranGec() {
    const G = this.boss, id = { ic: 'mk', guv: 'gv' }[G.hal]; if (!id || this.kiranYer === id) return; this.kiranYer = id; const p = this.par.find((q) => q.id === id);
    for (const [o, x] of [[this.tik, -1], [this.isil, 1]]) if (!o.uzak) { if (o.ic !== null) o.ic = null; Object.assign(o, { p, lx: x, lz: id === 'mk' ? 2 : 0, vx: 0, vz: 0, sersem: 0, en: 1, uc: null }); this.tasi(o); o.y = o.zemin = p.y; o.inv = 1.5; }
    this.kayit = { p, lx: -1, lz: id === 'mk' ? 2 : 0 };
  }
  // Makineye göre konum: on ileri, yan sağ
  kiranGore(o) { const G = this.boss, x = o.x - G.x, z = o.z - G.z, s = Math.sin(G.f), c = Math.cos(G.f); return { on: x * s - z * c, yan: x * c + z * s }; }
  kiranNokta(on, yan) { const G = this.boss, s = Math.sin(G.f), c = Math.cos(G.f); return { x: G.x + s * on + c * yan, z: G.z - c * on + s * yan }; }
  get rota() { const R = this.B.boss.rota; return R[this.boss.tur % R.length]; }
  silindir(k) { const p = this.par.find((q) => q.id === 'mk'); return { x: p.x + (k - 1) * 4.5, z: p.z - 3, y: p.y }; }
  serit(o) { return Math.max(0, Math.min(4, Math.round(o.x / 2) + 2)); }
  // İçerideki tokmaklar: yer ve evre. u .72'de yere vurur
  tokmaklar() { const p = this.par.find((q) => q.id === 'mk'), a = this.boss.aci; return [[-2.25, -1, 0], [2.25, -1, 0], [-2.25, 1.4, .5], [2.25, 1.4, .5]].map(([x, z, e]) => ({ x: p.x + x, z: p.z + z, y: p.y, u: (a / 3.4 + e) % 1 })); }
  kiranTik(o, sor) {
    const G = this.boss, h = G.hal, ev = !this.misafir; if (!['gez', 'bat', 'zorla', 'ic', 'guv'].includes(h)) return !sor; if (sor) return h === 'guv' ? 'Dondur' : 'Üfle';
    if (o.ates > 0) return true; o.ates = .45; this.taze = this.t;
    if (h === 'guv') { const k = this.serit(o), v = G.l[k] > 0; this.emit('kolTik', { i: k, v }); if (ev && v) this.kiranKapat(k); return true; }
    this.emit('ufle', { x: o.x, y: o.y, z: o.z, f: o.f });
    if (h === 'ic') { const k = [0, 1, 2].sort((a, b) => uz(this.silindir(a), o) - uz(this.silindir(b), o))[0]; if (uz(this.silindir(k), o) < 2.7) { this.emit('isi', { ...this.silindir(k), d: -1 }); if (ev) G.l[k] = Math.max(-1, G.l[k] - .45); } return true; }
    const w = { x: G.hx, z: G.hz }, g = this.kiranGore(o), yani = h === 'bat' && Math.abs(g.on) < 6 && g.yan * G.zaci > 0 && Math.abs(g.yan) < 6.5, u = yani ? 0 : uz(w, o); // batan paletin yanında durmak yeter
    if (h === 'bat' && (yani || u < 3.9)) { const q = yani ? this.kiranNokta(Math.max(-3, Math.min(3, g.on)), G.zaci * 2.4) : w; o.f = Math.atan2(q.x - o.x, -(q.z - o.z)); }
    if (G.ok <= 0 || u > 3.9 || (h !== 'bat' && u > 1 && Math.abs(aci(Math.atan2(w.x - o.x, -(w.z - o.z)) - o.f)) > .85)) return true;
    this.emit('dondu2', { ...w, y: 0 }); if (!ev) return true; G.ok = 0; if (h !== 'bat') return true; // erken üflenirse yalnız birikinti donar
    G.es |= G.zaci < 0 ? 1 : 2; this.emit('palet', this.kiranNokta(0, G.zaci * 2.4)); if (G.es === 3) this.kiranDin(3.4); else this.kiranHal('zorla', this.yalniz ? 30 : 24); return true;
  }
  kiranIsil(o) {
    const G = this.boss, h = G.hal, ev = !this.misafir; if ((o.bkc || 0) > this.t) return; o.bkc = this.t + .4;
    if ((h === 'gez' || h === 'zorla') && Math.hypot(o.x, o.z) < 9.6) { this.emit('birikinti', { x: o.x, y: 0, z: o.z }); if (ev) { G.hx = o.x; G.hz = o.z; G.ok = this.yalniz ? 16 : 8; } }
    if (h === 'ic') { const k = [0, 1, 2].sort((a, b) => uz(this.silindir(a), o) - uz(this.silindir(b), o))[0]; if (uz(this.silindir(k), o) < 2.7) { this.emit('isi', { ...this.silindir(k), d: 1 }); if (ev) G.l[k] = Math.min(1, G.l[k] + .45); } }
    if (h === 'guv') { const k = this.serit(o), v = G.l[k] < 0; this.emit('kolIsil', { i: k, v }); if (ev && v) this.kiranKapat(k); }
  }
  kiranKapat(k) { const G = this.boss; this.emit('kapandi', { i: k, d: Math.sign(G.l[k]) }); G.l[k] = 0; G.tur++; G.v = Math.max(0, G.v - .07); }
  // Güvertede öteki karakterin kendi işi: yalnız oynarken yönetilmeyen karakter için
  kiranEs(kim) {
    const G = this.boss, o = this[kim], y = kim === 'tik' ? 1 : -1; let k = -1, b = 0; if (G.hal === 'catlak') k = kim === 'tik' ? Math.floor(G.nis / 10) : G.nis % 10; else if (G.hal === 'guv') G.l.forEach((v, i) => { if (v * y > Math.max(.3, b)) { b = v * y; k = i; } }); if (k < 0) return { x: 0, z: 0 };
    const d = (k - 2) * 2 - o.x; return { x: Math.abs(d) < .15 ? 0 : Math.max(-1, Math.min(1, d * 1.6)) * .8, z: 0, a: G.hal === 'guv' && Math.abs(d) < .5 };
  }
  itele(o, on, yan) { // gövdenin içinde kalan dışarı itilir
    const g = this.kiranGore(o), a = on - Math.abs(g.on), b = yan - Math.abs(g.yan); if (a <= 0 || b <= 0) return; const w = a < b ? this.kiranNokta(Math.sign(g.on || 1) * on, g.yan) : this.kiranNokta(g.on, Math.sign(g.yan || 1) * yan), p = this.par.find((q) => q.id === 'gol'); o.x = w.x; o.z = w.z; this.bagla(o, p);
  }
  kiran() {
    const G = this.boss, B = this.B.boss, T = this.tik, I = this.isil, ev = !this.misafir, h = G.hal, yal = !!this.yalniz; G.sure -= DT; if (T.sersem > 0) { T.sersem -= DT; if (!T.uzak && !T.uc) this.yuru(T, T.vx * DT * .6, T.vz * DT * .6); }
    if (G.can === 5 || (G.can === 4 && !this.kiranYer)) for (const o of [T, I]) if (!o.uzak && o.ic === null && h !== 'uyan') this.itele(o, 4.3, 3.25);
    if (h === 'uyan') { G.y += (0 - G.y) * (G.sure < 3.6 ? .03 : 0); if (G.sure <= 0) { G.y = 0; if (ev) this.kiranHal('gez'); } return; }
    if (h === 'gez') {
      const [x, z] = this.rota, a = x - G.x, b = z - G.z, l = Math.hypot(a, b), e = aci(Math.atan2(a, -b) - G.f), v = yal ? 1.7 : 2.1; if (l < .25) { if (ev) G.tur++; } else if (Math.abs(e) > .05) { G.f += Math.sign(e) * Math.min(Math.abs(e), .85 * DT); G.v = 0; } else { G.f += e * .1; G.x += Math.sin(G.f) * v * DT; G.z -= Math.cos(G.f) * v * DT; G.v = 1; }
      const t = this.kiranGore(T); if (!T.uzak && T.inv <= 0 && t.on > 3.6 && t.on < 6.1 && Math.abs(t.yan) < 2.8) { const s = Math.sign(t.yan || 1), c = Math.cos(G.f), n = Math.sin(G.f); this.savur(T, (c * s + n * .7) * 8, (n * s - c * .7) * 8); }
    }
    if (G.ok > 0 && G.can === 5) { if (h !== 'bat') G.ok -= DT; if (ev && (h === 'gez' || h === 'zorla')) { const p = this.kiranGore({ x: G.hx, z: G.hz }), s = Math.sign(p.yan), d = h === 'zorla' ? 2.1 : 1.35; if (Math.abs(p.on) < 3.7 && Math.abs(Math.abs(p.yan) - 2.4) < d && !(G.es & (s < 0 ? 1 : 2))) { G.zaci = s; G.hedef = h === 'zorla' ? G.sure : 0; this.kiranHal('bat', yal ? 9 : 5); } } }
    if (h === 'bat' && G.sure <= 0 && ev) { G.ok = 0; if (G.es && G.hedef > 4) this.kiranHal('zorla', G.hedef); else { G.es = 0; this.kiranHal('gez'); } }
    if (h === 'zorla' && G.sure <= 0 && ev) { G.es = 0; this.kiranHal('gez'); }
    if (h === 'sars' && G.sure <= 0 && ev) { if (G.can === 4) this.kiranHal('ambar'); else if (G.can === 3) this.kiranGuverte(); else if (G.can === 2) { this.kiranDalga(); this.kiranHal('guv'); } else if (G.can === 1) { G.tur = 0; G.aci = 0; G.v = .25; G.nis = B.uc[0]; G.l = [0, 0, 0, 0, 0]; this.kiranHal('catlak'); } }
    if (h === 'ambar' && ev) { const w = this.kiranNokta(-5.4, 0); if (uz(T, w) < 2 && uz(I, w) < 2.4) { G.l = [.95, -.85, .6]; G.v = G.aci = 0; this.kiranHal('gir', 1.3); } }
    if (h === 'gir' && G.sure <= 0 && ev) this.kiranHal('ic');
    if (h === 'ic') {
      const e0 = this.tokmaklar(); G.aci += DT; const e1 = this.tokmaklar(); e1.forEach((q, i) => { if (e0[i].u < .72 && q.u >= .72) { this.emit('tokmak', q); for (const o of [T, I]) if (!o.uzak && uz(o, q) < 1.15 && o.inv <= 0) { if (o === T) this.savur(T, (T.x - q.x || .3) * 5, 5); else { I.en = .3; I.inv = 1; this.emit('savurdu', I); } } } });
      if (ev) { G.l = G.l.map((v, k) => Math.max(-1, Math.min(1, v + (Math.sin(G.aci * .33 + k * 2.1 + 1) > 0 ? 1 : -1) * (yal ? .04 : .075) * DT))); const y = G.l.every((v) => Math.abs(v) < .36); G.v = Math.max(0, Math.min(1, G.v + (y ? DT / 3.5 : -DT / 5))); if (G.v >= 1) { G.v = 0; this.kiranDin(3.2); } }
    }
    if (h === 'guv' && ev) {
      const n = B.dalga[3 - G.can], top = n.d.length; G.hedef -= DT; if (G.hedef <= 0 && G.ok < top) { const [k, y] = n.d[G.ok]; if (!G.l[k]) { G.l[k] = .16 * y; G.ok++; G.hedef = n.ara * (yal ? 1.35 : 1); this.emit('delik', { i: k, y }); } }
      let s = 0; G.l = G.l.map((v) => { if (!v) return 0; s += Math.abs(v); return Math.sign(v) * Math.min(1, Math.abs(v) + .1 * DT); }); this.kiranBasinc(s ? s * .05 * (yal ? .75 : 1) : -.05); if (G.ok >= top && !s && this.boss.hal === 'guv') this.kiranDin(2.6);
    }
    if (h === 'catlak') {
      const a = Math.floor(G.nis / 10), b = G.nis % 10, t = this.serit(T) === a, i = this.serit(I) === b; G.hx = +t; G.hz = +i; if (ev) { G.aci = Math.max(0, G.aci + (t && i ? DT / 1.9 : -DT / 4)); this.kiranBasinc(t && i ? -.02 : t || i ? .03 : .055); if (G.aci >= 1) { G.aci = 0; G.tur++; this.emit('dikildi', { n: G.nis }); if (G.tur >= B.uc.length) { G.can = 0; G.v = 0; this.vurus(G); this.kiranHal('acil'); } else G.nis = B.uc[G.tur]; } }
    }
    if (h === 'acil') { G.v = Math.min(1, G.v + DT / 6); if (G.v >= 1 && ev && !this.son) { this.son = 'kazandi'; this.emit('kazandi', T); } }
  }
  kiranBasinc(h) { const G = this.boss; G.v = Math.max(0, G.v + h * DT); if (G.v < 1) return; G.v = .45; G.aci = 0; if (G.hal === 'guv') G.l = G.l.map((v) => v && Math.sign(v) * .16); this.emit('tasti', { x: 0, y: 5.2, z: -15 }); for (const o of [this.tik, this.isil]) if (!o.uzak) o.inv = 1; }
  kiranDalga() { const G = this.boss; G.l = [0, 0, 0, 0, 0]; G.tur = G.ok = 0; G.hedef = 1.4; G.v = 0; }
  kiranGuverte() { const G = this.boss, D = this.B.boss.dur; this.kiranDalga(); G.x = D[0]; G.z = D[1]; G.f = 0; G.y = 0; G.es = 0; this.kiranHal('guv'); }
  kiranFark(b) { // konuk, ev sahibinin dünyasında olanları farktan görür
    const G = this.boss, h = G.hal; if (Array.isArray(b.l) && Array.isArray(G.l) && h === 'guv') { let kap = 0; b.l.forEach((v, i) => { if (v && !G.l[i]) this.emit('delik', { i, y: Math.sign(v) }); if (!v && G.l[i]) { kap = 1; this.emit('kapandi', { i, d: Math.sign(G.l[i]) }); } }); if (!kap && b.l.some((v, i) => Math.abs(v) < Math.abs(G.l[i]) - .1)) this.emit('tasti', { x: 0, y: 5.2, z: -15 }); }
    if (h === 'catlak' && b.nis !== G.nis) this.emit('dikildi', { n: G.nis });
  }
  // --- yer kabuğu: Tik toprağı kazar, Işıl parlayınca topraktaki kökler görünür. Kök kesilirse tünel kapanır.
  topBul(p, l) { for (const e of [-1e-3, 1e-3]) for (const f of [-1e-3, 1e-3]) { const q = this.tp.get(p.i + ',' + Math.round(l.lx + p.ox + e) + ',' + Math.round(l.lz + p.oz + f)); if (q) return q; } return null; }
  toprakta(x, z, y) { for (const p of this.par) { if (Math.abs(p.y - y) > 1) continue; const q = this.topBul(p, this.yerel(p, x, z)); if (q) return q; } return null; }
  topYer(q) { return { ...this.dunya(q.p, q.k - q.p.ox, q.j - q.p.oz), y: q.p.y }; }
  kaziHedef(o) { for (const e of [0, .5, -.5]) for (const u of [.55, .95]) { const q = this.toprakta(o.x + Math.sin(o.f + e) * u, o.z - Math.cos(o.f + e) * u, o.y); if (q && !q.ac) return q; if (!q && u < .9) break; } return null; }
  kazi(o) {
    if (o.ates > 0) return; o.ates = .3; const q = this.kaziHedef(o); if (o.uzak) return; if (!q) { this.emit('bosKazi', o); return; }
    const w = this.topYer(q); if (!q.kok) { q.ac = 1; q.t = 0; this.emit('kazdi', w); return; }
    this.emit('kokKesildi', w); q.gor = 5; if (!this.kurtul(o)) { this.kapat(q.p); this.donTik(); }
  }
  kapat(p) { this.emit('coktu', { x: p.x, y: p.y, z: p.z }); for (const q of this.tp.values()) if (q.p === p) q.ac = 0; }
  koksor(o) { let n = 0; for (const q of this.tp.values()) if (uz(this.topYer(q), o) < 3.7) { if (q.kok && q.gor <= .5) n++; q.gor = 6.5; } if (n) this.emit('kokler', { ...o, n }); }
  toprak() {
    const T = this.tik; for (const q of this.tp.values()) { if (q.gor > 0) q.gor -= DT; const k = q.p.b.kapan; if (!q.ac || !k || T.uzak) continue; q.t += DT; const w = this.topYer(q); if (Math.max(Math.abs(w.x - T.x), Math.abs(w.z - T.z)) < .85) q.t = Math.min(q.t, k - 1.2); if (q.t > k) { q.ac = 0; this.emit('kapandi2', w); } }
    const I = this.isil; if (!I.uzak && I.ic === null) { const q = this.toprakta(I.x, I.z, I.y); if (q && !q.ac) this.donIsil(); } // toprak üstüne kapanınca Tik'in yanına çıkar
  }
  kazYaz() { let s = '', n = 0, v = 0; for (const q of this.tp.values()) { v |= q.ac << n++; if (n === 5) { s += v.toString(32); n = v = 0; } } return n ? s + v.toString(32) : s; }
  kazOku(s) { if (typeof s !== 'string') return; let kap = null; for (const q of this.tp.values()) { const a = parseInt(s[q.i / 5 | 0] || '0', 32) >> q.i % 5 & 1; if (a !== q.ac) { if (a) this.emit('kazdi', this.topYer(q)); else if (!q.p.b.kapan) kap = q.p; q.ac = a; q.t = 0; } } if (kap) this.emit('coktu', { x: kap.x, y: kap.y, z: kap.z }); }
  // --- magma: Işıl tavandaki kristale girince ondan ışık ip sarkar; Tik ipe tutunur, sallanır, bırakınca uçar
  asili() { const n = this.nes[this.isil.ic]; return n && n.t === 'asma' ? this.yer(n) : null; }
  ipTut(o, sor) {
    if (sor) { if (o.ip) return 'Bırak'; const a = this.asili(); return a && !o.at && uz(a, o) < 6.2 ? 'Tutun' : ''; }
    if (o.uzak) return true; if (o.ip) { this.ipBirak(o); return true; } const a = this.asili(); if (o.at) return true; if (!a || uz(a, o) > 6.2) { this.emit('ipYok', o); return true; }
    const L = Math.hypot(a.x - o.x, a.z - o.z, a.y - o.y - 1); o.ip = { L, h: Math.min(L, a.y - o.y - 1.35), vx: 0, vy: 0, vz: 0, ax: a.x, az: a.z }; o.vx = o.vz = 0; this.emit('tutundu', { x: o.x, y: o.y, z: o.z }); return true;
  }
  ipBirak(o) { const i = o.ip; o.ip = null; o.at = { vx: i.vx * 1.08, vy: Math.min(6.5, i.vy + 1.6), vz: i.vz * 1.08 }; this.emit('birakti', { x: o.x, y: o.y, z: o.z }); }
  ipAdim(o) { // ip yalnız gergin olunca çeker; tutunma noktası gövdenin 1 birim üstüdür
    const g = this.tg || { x: 0, z: 0 }, l = Math.max(1, Math.hypot(g.x, g.z)), gx = g.x / l, gz = g.z / l;
    if (o.ip) {
      const i = o.ip, a = this.asili(); if (!a) { this.ipBirak(o); return; } i.L += (i.h - i.L) * .05; i.vy -= 13 * DT; i.vx += gx * 5.2 * DT; i.vz += gz * 5.2 * DT; for (const k of ['vx', 'vy', 'vz']) i[k] *= .9975;
      let x = o.x + i.vx * DT, y = o.y + 1 + i.vy * DT, z = o.z + i.vz * DT, dx = x - a.x, dy = y - a.y, dz = z - a.z; const d = Math.hypot(dx, dy, dz) || 1; if (d > i.L) { const k = i.L / d; dx *= k; dy *= k; dz *= k; const nx = dx / i.L, ny = dy / i.L, nz = dz / i.L, vr = (i.vx - (a.x - i.ax) / DT) * nx + i.vy * ny + (i.vz - (a.z - i.az) / DT) * nz; if (vr > 0) { i.vx -= vr * nx; i.vy -= vr * ny; i.vz -= vr * nz; } }
      if (dy > -.8) { dy = -.8; i.vy = Math.min(0, i.vy); } i.ax = a.x; i.az = a.z; x = a.x + dx; z = a.z + dz; y = a.y + dy - 1; const m = this.bak(x, z, y + .9, 'tik'); if (m.p && m.h > y) { y = m.h; if (i.vy < 0) i.vy = 0; } else if (m.engel) { x = o.x; z = o.z; i.vx *= -.3; i.vz *= -.3; }
      o.x = x; o.y = y; o.z = z; Object.assign(o, this.yerel(o.p, x, z)); const v = Math.hypot(i.vx, i.vz); if (v > .6) o.f += aci(Math.atan2(i.vx, -i.vz) - o.f) * .06; return;
    }
    const c = o.at; c.vy -= 13 * DT; c.vx += (gx * 3 - c.vx * .1) * DT; c.vz += (gz * 3 - c.vz * .1) * DT; let x = o.x + c.vx * DT, z = o.z + c.vz * DT; const y = o.y + c.vy * DT, B = this.bak(x, z, Math.max(y, o.y) + .1, 'tik'); if (B.engel) { x = o.x; z = o.z; c.vx = c.vz = 0; }
    let m = this.bak(x, z, o.y + .12, 'tik'); if (c.vy < 0 && !m.p) for (let k = 0; k < 12 && !m.p; k++) { const e = k * .5236, r = .95, q = this.bak(x + Math.cos(e) * r, z + Math.sin(e) * r, o.y + .12, 'tik'); if (q.p && y <= q.h && o.y > q.h - .5) { m = q; x += Math.cos(e) * r; z += Math.sin(e) * r; } } // kenara yetişen eliyle tutunur
    if (c.vy < 0 && m.p && y <= m.h) { o.x = x; o.z = z; o.y = o.zemin = m.h; o.at = null; o.vx = c.vx * .35; o.vz = c.vz * .35; this.bagla(o, m.p); this.emit('kondu', { x, y: m.h, z }); return; }
    o.x = x; o.y = y; o.z = z; Object.assign(o, this.yerel(o.p, x, z)); if (y < (this.B.lav ?? -5) + .3) this.yandi(o);
  }
  yandi(o) { o.ip = o.at = null; this.emit('lav', { x: o.x, y: o.y, z: o.z }); this.donTik(); }
  // lav fıskiyesi: u 0-.2 kabarır, .2-.5 fışkırır
  fiskiye(k) { const [x, z, T = 3.4, f = 0] = this.B.fis[k], u = (this.t / T + f) % 1; return { x, z, u, v: u > .2 && u < .5 ? Math.min(1, (u - .2) * 14, (.5 - u) * 10) : 0 }; }
  magma() {
    const T = this.tik; for (const p of this.par) if (p.b.batar) { const u = T.p === p && !T.ip && !T.at ? 1 : 0; p.y = Math.max(p.y0 - 9, Math.min(p.y0, p.y + (u ? -p.b.batar : 1.1) * DT)); if (u && !T.uzak && p.y < (this.B.lav ?? -5) + .4) { this.yandi(T); p.y = p.y0; } }
    if (T.uzak || !(T.ip || T.at)) return; (this.B.fis || []).forEach((_, k) => { const f = this.fiskiye(k); if ((T.ip || T.at) && f.v > .3 && Math.hypot(f.x - T.x, f.z - T.z) < .95) this.yandi(T); });
  }
  // --- çekirdek: dünyanın kalbi. aci: vuruşun evresi (0 vuruş), hf: vuruş aralığı, hz: sancı, v: ilerleme, ok: Tik matkabı tutuyor, es: bu vuruşta tutturanlar (1 Tik, 2 Işıl)
  kalpKur() { this.kb = 1; this.boss = { can: 5, hal: 'gel', sure: 5, x: 0, z: 0, y: 0, f: 0, hx: 0, hz: 0, hf: 2.5, es: 0, aci: 0, tur: 0, v: 0, hedef: 0, nis: 0, zaci: 0, ok: 0, l: 0 }; }
  kalpHal(h, s = 0) { const G = this.boss; Object.assign(G, { hal: h, sure: s, es: 0, ok: 0, v: 0, hz: 0 }); this.emit('kalp', { ...G }); }
  kalpDin(s = 3.4) { const G = this.boss; G.can--; this.vurus(G); this.kalpHal('sars', s); }
  matkap() { const m = this.B.boss.mat[this.boss.nis % this.B.boss.mat.length]; return { x: m[0], z: m[1], y: 0 }; }
  kalpEvre(o) { const G = this.boss; return G.hal === 'sok' ? 0 : o === this.tik ? 0 : .34; } // kendi anının evresi
  // Basışın kendi vuruşuna uzaklığı, saniye. Uzaktaki oyuncunun basışı geç gelir, ona pay bırakılır
  kalpFarki(o) { const G = this.boss, d = ((G.aci - this.kalpEvre(o)) % 1 + 1.5) % 1 - .5; return d * G.hf - (o.uzak ? .14 : 0); }
  kalpBas(o) {
    const G = this.boss, bit = o === this.tik ? 1 : 2, w = this.B.boss.yer[bit - 1];
    if (G.hal === 'ritim' || G.hal === 'sus') { if (Math.hypot(o.x - w[0], o.z - w[1]) > 1.7) return false; }
    if (G.hal === 'ritim') { const d = this.kalpFarki(o), iyi = Math.abs(d) < (o.uzak ? .36 : .24); this.emit('vurdu', { x: o.x, y: o.y, z: o.z, iyi, bit }); if (!this.misafir) { if (iyi) G.es |= bit; else G.zaci = 1; } return true; }
    if (G.hal === 'sus') { this.emit('vurdu', { x: o.x, y: o.y, z: o.z, iyi: 1, bit }); if (!this.misafir) { G[bit === 1 ? 'hx' : 'zaci'] = this.t; if (Math.abs(G.hx - G.zaci) < (o.uzak || this.tik.uzak || this.isil.uzak ? .8 : .5)) { G.can = 0; this.vurus(G); this.kalpHal('acil'); } } return true; }
    return false;
  }
  kalpTik(o, sor) {
    const G = this.boss; if (sor) { if (G.hal === 'sok') return G.ok ? 'Bırak' : uz(this.matkap(), o) < 1.7 ? 'Tut' : ''; return G.hal === 'ritim' ? 'Güm' : G.hal === 'sus' ? 'Birlikte' : ''; }
    if (G.hal === 'sok') { if (!G.ok && uz(this.matkap(), o) > 1.7) return true; if (!this.misafir) { G.ok = G.ok ? 0 : 1; } this.don0 = null; this.emit(G.ok ? 'tuttu' : 'birakti2', this.matkap()); return true; }
    this.kalpBas(o); return true;
  }
  kalpIsil(o) { const G = this.boss; if (G.hal !== 'sok') { this.kalpBas(o); return; } if (uz(this.matkap(), o) > 3.6) return; const iyi = Math.abs(this.kalpFarki(o)) < (o.uzak ? .42 : .3); this.emit('oksadi', { x: o.x, y: o.y, z: o.z, iyi }); if (!this.misafir && iyi) G.es |= 2; }
  kalp() {
    const G = this.boss, B = this.B.boss, T = this.tik, ev = !this.misafir, h = G.hal; G.sure -= DT; if (T.sersem > 0) { T.sersem -= DT; if (!T.uzak) this.yuru(T, T.vx * DT * .6, T.vz * DT * .6); }
    const e = G.aci; if (h !== 'sus') { G.hf = h === 'ritim' ? 2.3 - 1.05 * G.v : h === 'acil' ? 1.05 : [2.6, 2.6, 2.6, 2.1, 2.35, 2.6][G.can]; G.aci += DT / G.hf; if (G.aci >= 1) { G.aci -= 1; this.emit('atti', { can: G.can }); } }
    const gecti = (k) => e < k && G.aci >= k;
    if (h === 'gel' || h === 'sars') { if (G.sure <= 0 && ev) this.kalpHal(G.can > 2 ? 'sok' : G.can === 2 ? 'ritim' : 'sus'); return; }
    if (h === 'sok') {
      if (G.ok) { const m = this.matkap(); if (!T.uzak) { const u = uz(m, T) || 1; if (u > 1.2) this.yuru(T, (m.x - T.x) / u * .04, (m.z - T.z) / u * .04); T.f += aci(Math.atan2(m.x - T.x, -(m.z - T.z)) - T.f) * .2; T.vx = T.vz = 0; } else if (uz(m, T) > 3 && ev) G.ok = 0; }
      const g = this.tg || { x: 0, z: 0 }; let d = 0; if (G.ok && Math.hypot(g.x, g.z) > .45) { const a = Math.atan2(g.x, g.z); if (this.don0 !== null && this.don0 !== undefined) { d = Math.abs(aci(a - this.don0)); } this.don0 = a; } this.donK = Math.min(1.6, (this.donK || 0) + d); const y = Math.min(this.donK, 7.5 * DT); this.donK -= y; this.don = y / DT;
      if (!ev) return; if (y) { G.v = Math.min(1, G.v + y / (this.yalniz ? 44 : 54)); G.f += y; const s = (G.aci > .5 ? G.aci - 1 : G.aci) * G.hf; if (s > -.04 && s < .3) G.hz += (T.uzak ? .5 : 1) * DT * 1.5; }
      if (gecti(.45)) { if (G.ok) G.hz = Math.max(0, G.hz + (G.es & 2 ? -.34 : .36)); else G.hz = Math.max(0, G.hz - .25); G.es = 0; }
      if (G.hz >= 1) { G.hz = .2; G.v *= .4; G.ok = 0; this.emit('kasildi', this.matkap()); const u = Math.hypot(T.x, T.z) || 1; if (!T.uzak) this.savur(T, T.x / u * 7, T.z / u * 7); return; }
      if (G.v >= 1) { this.emit('cikti2', this.matkap()); G.nis++; this.kalpDin(); }
    }
    if (h === 'ritim' && ev && gecti(.82)) { const tam = G.es === 3 && !G.zaci; if (tam) { G.tur++; G.v = Math.min(1, G.v + 1 / 11); this.emit('uyum', { n: G.tur }); } else { G.tur = 0; G.v = Math.max(0, G.v - .045); this.emit('kacti', { es: G.es }); } G.es = G.zaci = 0; if (G.v >= 1) { this.kalpDin(4.2); G.hx = -99; G.zaci = -9; } }
    if (h === 'acil') { G.v = Math.min(1, G.v + DT / 8); if (G.v >= 1 && ev && !this.son) { this.son = 'kazandi'; this.emit('kazandi', T); } }
  }
  // Tek kişilik oyunda öteki karakter kendi işini yapar. a: bu anda bassın
  kalpEs(kim) {
    const G = this.boss, o = this[kim], m = this.matkap(), h = G.hal, w = h === 'sok' ? (kim === 'tik' ? { x: m.x * 1.2, z: m.z * 1.2 } : { x: m.x * 1.3 - m.z * .22, z: m.z * 1.3 + m.x * .22 }) : { x: this.B.boss.yer[kim === 'tik' ? 0 : 1][0], z: this.B.boss.yer[kim === 'tik' ? 0 : 1][1] };
    const r = { x: 0, z: 0, a: false }, x = w.x - o.x, z = w.z - o.z, l = Math.hypot(x, z), R = Math.hypot(o.x, o.z), d = this.kalpFarki(o), an = Math.abs(d) < .06; if (!['sok', 'ritim', 'sus', 'sars'].includes(h)) return r;
    if (kim === 'tik' && G.ok) { const s = (G.aci > .5 ? G.aci - 1 : G.aci) * G.hf, a = this.t * 7; if (s < -.12 || s > .38) { r.x = Math.sin(a); r.z = Math.cos(a); } return r; }
    if (l > .35) { let tx = x / l, tz = z / l; if (R < 7.2 && l > 3) { const c = Math.sign(o.x * w.z - o.z * w.x) || 1; tx = -o.z / R * c + o.x / R * .35; tz = o.x / R * c + o.z / R * .35; } r.x = tx * Math.min(1, l); r.z = tz * Math.min(1, l); } // kalbin çevresinden dolaşır
    if (l < 1.1) r.a = h === 'sok' ? (kim === 'tik' ? !G.ok : an) : h === 'ritim' ? an : h === 'sus' ? this.t - (kim === 'tik' ? G.zaci : G.hx) < .4 : false; return r;
  }
  kalpFark(b, a, yeni) { // konuk: vuruşun evresi başa sarabilir, düz ortalanmaz
    const G = this.boss, f = b.hal === 'sus' ? 0 : aci((a.b[BOSS_AG.indexOf('aci')] - G.aci) * 2 * Math.PI) / (2 * Math.PI); b.aci = ((G.aci + f * .15) % 1 + 1) % 1; if (yeni) b.v = a.b[BOSS_AG.indexOf('v')]; else if (b.hal === 'ritim' && b.tur !== G.tur) this.emit(b.tur > G.tur ? 'uyum' : 'kacti', { n: b.tur }); else if (b.hal === 'sok' && G.ok && !b.ok && b.hz < G.hz - .3) { this.emit('kasildi', this.matkap()); const T = this.tik, u = Math.hypot(T.x, T.z) || 1; if (!T.uzak) this.savur(T, T.x / u * 7, T.z / u * 7); }
    if (yeni) this.kalpYeni = 1;
  }
  // --- Bekçi: kalbin kapısındaki taş dev. can 3 merdiven, 2 kulaklar, 1 göz göze, 0 barış.
  // at: hx,hz,v gri taşın yeri ve uçuşu, ok 1 havada 2 Tik'te; aci,hf,zaci Işıl'ı kovalayan kor taş; tur dizilen basamak, es sonuncusu kaynamadı, hedef dağılmasına kalan
  // kulak: nis açılan yer, ok 1 nişan 2 Işıl havada; bak: tur 0 kapalı 1 açılıyor 2 açık; yumruk: tur kaçıncı iniş
  bekciKur() { this.tb = 1; this.tik.guc = .5; this.boss = { can: 3, hal: 'gel', sure: 5.5, x: 0, z: -13.5, y: 0, f: 0, hx: 0, hz: 0, hf: 0, es: 0, aci: 0, tur: 0, v: 0, hedef: 0, nis: 0, zaci: 0, ok: 0, l: 5 }; }
  bekciHal(h, s = 0) { const G = this.boss; Object.assign(G, { hal: h, sure: s, es: 0, ok: 0, v: 0, zaci: 0, hedef: 0, nis: 0, l: h === 'at' ? 5 : 0, tur: h === 'sars' || h === 'cik' || h === 'kulak' ? 5 : 0 }); this.bekciGec(); this.emit('bekci', { ...G }); }
  bekciDin(s = 3) { const G = this.boss; G.can--; this.vurus(G); this.bekciHal('sars', s); }
  bekciGec() { // hâl değişince herkes kendi karakterini taşır
    if (this.boss.hal !== 'ufur') return; const a = this.par.find((p) => p.id === 'alan');
    for (const [o, x] of [[this.tik, -1.3], [this.isil, 1.3]]) if (!o.uzak) { o.fir = null; o.sersem = 0; this.ucur(o, { x, z: 7.4, p: a, y: 0 }, 1.5, 2.6); }
  }
  basamak(k) { const p = this.par.find((q) => q.id === 'b' + k); return { x: p.x0, z: p.z0, y: p.y0 + p.b.kay.y }; }
  // Açılacak yerler: sol kulak, sağ kulak, göz kapakları. Baş ağır ağır sallanır
  kulakYer(n = this.boss.nis) { const s = .7 * Math.sin(this.boss.aci * .9), k = [[-3.2, 7.3, -12], [3.2, 7.3, -12], [0, 8.7, -10.7]][Math.min(2, n)]; return { x: k[0] + s, y: k[1], z: k[2] }; }
  ortulu(a = this.boss.aci) { return this.boss.nis > 0 && Math.sin(a * 1.1) > .25; } // dev eliyle orayı kapatmış
  bekciAvuc() { return { x: 0, z: -3.2, y: 0 }; }
  tasDus() { const G = this.boss, T = this.tik; this.emit('parcalandi', { x: G.hx, y: 0, z: G.hz }); if (!T.uzak && !T.uc && T.inv <= 0 && Math.hypot(T.x - G.hx, T.z - G.hz) < .85) { const u = Math.hypot(T.x - G.hx, T.z - G.hz) || 1; this.savur(T, (T.x - G.hx) / u * 5, (T.z - G.hz) / u * 5); } }
  korDus() {
    const G = this.boss, T = this.tik, I = this.isil, w = { x: G.aci, z: G.hf }; this.emit('kor', { ...w, y: 0 }); const t = uz(T, w) < 1.9 && T.y < 1 && T.inv <= 0;
    if (t && !T.uzak) { const u = uz(T, w) || 1; this.savur(T, (T.x - w.x) / u * 6, (T.z - w.z) / u * 6); } if (!I.uzak && I.ic === null && uz(I, w) < 1.3) I.en = Math.max(.15, I.en - .45);
    if (this.misafir) return; if (t && G.ok === 2) { G.ok = 0; G.sure = 1.4; this.emit('dusurdu', T); } if (G.tur > 0 && uz(this.basamak(G.tur), w) < 2.5) this.dagit();
  }
  dagit() { const G = this.boss, b = this.basamak(G.tur), T = this.tik; this.emit('dagildi', b); if (!T.uzak && T.p.id === 'b' + G.tur) this.donTik(); G.tur--; G.es = 0; }
  kipir(bit) { const G = this.boss; this.emit('kipirdadi', { bit }); if (this.misafir) return; G.tur = Math.max(0, G.tur - 1); G.sure = 3.9; }
  geri(o) { this.emit('yakalandi', { x: o.x, y: o.y, z: o.z, kim: o.ad }); if (o.uzak || o.uc) return; const m = this.bak(o.x, 7.6, .3, 'tik'); this.ucur(o, { x: Math.max(-7, Math.min(7, o.x)), z: Math.min(7.6, o.z + 5.2), p: m.p || o.p, y: 0 }, .8, 1.1); }
  bekciTik(o, sor) {
    const G = this.boss, h = G.hal, I = this.isil, ev = !this.misafir;
    if (h === 'at') {
      if (G.ok === 1) { const y = Math.hypot(o.x - G.hx, o.z - G.hz) < (o.uzak ? 1.6 : 1.25) && o.y < .5; if (sor) return y && G.v > .5 ? 'Yakala' : ''; if (y && G.v > (o.uzak ? .68 : .74)) { this.emit('yakaladi', o); if (ev) G.ok = 2; } return true; }
      if (G.ok === 2) { const y = !G.es && G.tur < 5 && uz(this.basamak(G.tur + 1), o) < 2.35; if (sor) return y ? 'Yerleştir' : ''; if (y) { this.emit('kondu3', this.basamak(G.tur + 1)); if (ev) { G.ok = 0; G.tur++; G.es = 1; G.hedef = 10; G.sure = 1.2; G.nis++; } } return true; }
      return sor ? '' : true;
    }
    if (h === 'kulak') {
      if (G.ok === 0) { const y = o.p.id === 'omuz' && I.ic === null && !I.uc && !I.fir && uz(I, o) < 2.2; if (sor) return y ? 'Işıl’ı al' : ''; if (y) { this.emit('nisan2', o); if (!o.uzak) { o.f = 0; o.guc = .5; } if (ev) { G.ok = 1; G.sure = 0; } } return true; }
      if (G.ok === 1) { if (sor) return 'Fırlat'; this.emit('firlat', o); if (ev) { G.ok = 2; G.sure = 2.7; if (!I.uzak) this.firBas(); } return true; } return sor ? '' : true;
    }
    if (h === 'yumruk') { if (sor) return G.ok ? 'Kaç!' : 'Aleti bırak'; if (!G.ok) { this.emit('birakti3', o); if (ev) { G.ok = 1; G.tur = 0; G.sure = 3.9; } } else if (G.sure < 3.3) this.kipir(1); return true; }
    if (h === 'dokun') { if (sor) return G.es & 1 ? '' : 'Dokun'; this.emit('dokundu', o); if (ev) G.es |= 1; return true; }
    return sor ? '' : true;
  }
  bekciIsil(o) {
    const G = this.boss, h = G.hal, ev = !this.misafir;
    if (h === 'at' && G.es && uz(this.basamak(G.tur), o) < (o.uzak ? 3.3 : 2.8)) { this.emit('kaynadi', this.basamak(G.tur)); if (ev) G.es = 0; }
    if (h === 'kulak' && G.ok === 2) { const k = this.kulakYer(), d = Math.hypot(k.x - o.x, k.y - o.y - .6, k.z - o.z); if (d > (o.uzak ? 3 : 2.1)) return; if (this.ortulu()) { this.emit('kapali', k); return; } this.emit('acildi2', { ...k, n: G.nis }); if (ev) { G.nis++; G.ok = 0; if (G.nis > 2) this.bekciDin(3.6); } }
    if (h === 'yumruk' && G.ok && G.sure < 3.3) this.kipir(2); if (h === 'dokun') { this.emit('dokundu', o); if (ev) G.es |= 2; }
  }
  firBas() { const I = this.isil, T = this.tik, f = T.f; I.ic = null; I.uc = null; I.fir = { t: 0, vx: Math.sin(f) * 3.6, vz: -Math.cos(f) * 3.6, vy: 8.2 + 3.6 * (T.guc ?? .5) }; I.x = T.x; I.z = T.z; I.y = T.y + 1.3; this.bagla(I, T.p); }
  // yay çizgisi: nişan alırken gösterilir, uçuşla aynı hesap
  yay(t) { const T = this.tik, g = T.guc ?? .5; return { x: T.x + Math.sin(T.f) * 3.6 * t, y: T.y + 1.3 + (8.2 + 3.6 * g) * t - 4.5 * t * t, z: T.z - Math.cos(T.f) * 3.6 * t }; }
  bekci(gi) {
    const G = this.boss, T = this.tik, I = this.isil, ev = !this.misafir, h = G.hal, d = (v, a, b) => Math.max(a, Math.min(b, v)); G.sure -= DT; if (T.sersem > 0) { T.sersem -= DT; if (!T.uzak && !T.uc) this.yuru(T, T.vx * DT * .6, T.vz * DT * .6); }
    if (I.fir && !I.uzak) {
      const F = I.fir; F.t += DT; F.vx = d(F.vx + (gi.x || 0) * 7 * DT, -4.4, 4.4); F.vz = d(F.vz + (gi.z || 0) * 7 * DT, -4.4, 4.4); F.vy -= 9 * DT; I.x += F.vx * DT; I.z += F.vz * DT; I.y += F.vy * DT; this.bagla(I, I.p); I.en = 1; I.vx = F.vx; I.vz = F.vz; if (Math.hypot(F.vx, F.vz) > .3) I.f = Math.atan2(F.vx, -F.vz);
      if (F.t > .25 && (G.ok !== 2 || (F.vy < 0 && I.y < 2.2) || F.t > 2.6)) { I.fir = null; const p = this.par.find((q) => q.id === 'omuz'); I.vx = I.vz = 0; this.ucur(I, { x: d(T.x + (T.x > 0 ? -1.1 : 1.1), -3.8, 3.8), z: -7.9, p, y: p.y }, .75, .9); }
    }
    if (h === 'gel') { if (G.sure <= 0 && ev) this.bekciHal('at', 1); return; }
    if (h === 'sars') { if (G.sure <= 0 && ev) this.bekciHal(G.can === 2 ? 'cik' : 'ufur', 2.2); return; }
    if (h === 'at') {
      if (G.ok === 1) { G.v += DT / 2.3; if (G.v >= (T.uzak ? 1.3 : 1) && ev) { G.ok = 0; G.sure = 1.1; G.nis++; this.tasDus(); } }
      else if (G.ok === 0 && G.sure <= 0 && ev && T.p.id === 'alan' && G.tur < 5) { const a = 6.283 * ((G.nis * .618 + .13) % 1), r = 2 + 1.3 * ((G.nis * .37) % 1); let x = T.x + Math.sin(a) * r, z = T.z + Math.cos(a) * r; if (x > 5 || x < -7) x = T.x - Math.sin(a) * r; if (z > 6.5 || z < -3) z = T.z - Math.cos(a) * r; Object.assign(G, { ok: 1, v: 0, hx: d(x, -7, 5), hz: d(z, -3, 6.5) }); this.emit('atti2', { x: G.hx, y: 0, z: G.hz }); }
      if (G.zaci > 0) { G.zaci += DT / 3; if (G.zaci < .74) { const x = d(I.x, -8, 8), z = d(I.z, -4, 8), l = Math.hypot(x - G.aci, z - G.hf), k = Math.min(1, 4.6 * DT / (l || 1)); G.aci += (x - G.aci) * k; G.hf += (z - G.hf) * k; } if (G.zaci >= 1 && ev) { this.korDus(); G.zaci = 0; G.l = 4.2; } }
      else if (ev && (G.tur > 0 || G.ok === 2) && (G.l -= DT) <= 0) { G.zaci = .001; G.aci = d(I.x, -8, 8); G.hf = d(I.z, -4, 8); this.emit('kor0', { x: G.aci, y: 0, z: G.hf }); }
      if (G.es) { G.hedef -= DT; if (G.hedef <= 0 && ev) this.dagit(); } else if (G.tur === 5 && ev) this.bekciDin();
      return;
    }
    if (h === 'cik') { if (ev && T.p.id === 'omuz' && uz(I, T) < 4) this.bekciHal('kulak'); return; }
    if (h === 'kulak') {
      G.aci += DT; if (G.ok === 1 && !T.uzak) { const g = this.tg || { x: 0, z: 0 }; T.f = d(aci(T.f) + g.x * 1.3 * DT, -1.35, 1.35); T.guc = d((T.guc ?? .5) - g.z * .75 * DT, 0, 1); T.vx = T.vz = 0; }
      if (G.ok === 1 && !I.uzak && I.ic === null) { I.x += (T.x - I.x) * .2; I.z += (T.z - I.z) * .2; I.vx = I.vz = 0; this.bagla(I, T.p); I.y += (T.y + 1.15 - I.y) * .2; }
      if (G.ok === 2 && G.sure <= 0 && ev) G.ok = 0; return;
    }
    if (h === 'ufur') { if (G.sure <= 0 && ev) this.bekciHal('bak', 1.9); return; }
    const kip = (o, e) => !o.uc && Math.hypot(o.vx, o.vz) > (o.uzak ? .8 : e);
    if (h === 'bak') {
      if (!ev) return; if (G.tur === 2) { G.v += DT; for (const [o, b] of [[T, 1], [I, 2]]) if (!(G.es & b) && G.v > (o.uzak ? .45 : .14) && kip(o, .55)) { G.es |= b; this.geri(o); } }
      const A = this.bekciAvuc(); if (G.tur !== 2 && uz(T, A) < 1.9 && uz(I, A) < 2.1 && !T.uc && !I.uc) { this.bekciHal('yumruk'); return; }
      if (G.sure <= 0) { G.tur = (G.tur + 1) % 3; G.v = 0; G.es = 0; if (G.tur === 0) G.l++; G.sure = G.tur === 1 ? .62 : G.tur === 2 ? [1.7, 2.3, 1.5][G.l % 3] : [1.9, 1.2, 2, 1, 1.6, 1.3][G.l % 6]; this.emit('goz', { n: G.tur }); } return;
    }
    if (h === 'yumruk') { // yumruk iner, inmez: kıpırdamayan kazanır
      if (!G.ok) return; if (G.sure < 3.3) { if (!T.uzak && kip(T, .5)) { T.vx = T.vz = 0; this.kipir(1); } else if (!I.uzak && kip(I, .5)) { I.vx = I.vz = 0; this.kipir(2); } else if (ev && (kip(T, .8) || kip(I, .8))) this.kipir(3); }
      if (G.sure <= 0 && ev) { G.tur++; if (G.tur > 2) this.bekciHal('dokun'); else G.sure = 3.3; } return;
    }
    if (h === 'dokun') { if (G.es === 3 && ev) { G.can = 0; this.vurus(G); this.bekciHal('acil'); } return; }
    if (h === 'acil') { G.v = Math.min(1, G.v + DT / 7); if (G.v >= 1 && ev && !this.son) { this.son = 'kazandi'; this.emit('kazandi', T); } }
  }
  // yumruğun yerden yüksekliği: kalkar, düşer, her seferinde biraz daha yakında durur
  yumrukY() { const G = this.boss; if (G.hal !== 'yumruk' || !G.ok) return 7.4; const e = 3.3 - Math.min(3.3, G.sure), alt = [3.9, 3, 2.15][Math.min(2, G.tur)]; return e < 1.5 ? 7.4 + .8 * Math.sin(e / 1.5 * 1.57) : e < 1.72 ? 8.2 + (alt - 8.2) * ((e - 1.5) / .22) ** 2 : alt + .1 * Math.exp(-(e - 1.72) * 6) * Math.sin((e - 1.72) * 40); }
  // Tek kişilik oyunda öteki karakter kendi işini yapar
  bekciEs(kim) {
    const G = this.boss, h = G.hal, T = this.tik, I = this.isil, o = this[kim], r = { x: 0, z: 0, a: false }, git = (x, z, e = .25) => { const a = x - o.x, b = z - o.z, l = Math.hypot(a, b); if (l > e) { const k = Math.min(1, l * 1.6 + .15); r.x = a / l * k; r.z = b / l * k; } return l <= e + .1; };
    const C = [[7.5, -.6], [7.5, -2.5], [7.5, -4.5], [7.5, -6.5], [7.5, -8.5], [5.5, -8.5], [0, -7.9]], n = T.p.id === 'omuz' ? 6 : +(/^b(\d)$/.exec(T.p.id) || [0, 0])[1], kat = (t) => { if (n === t && n) return git(...C[t]); if (n === 0 && (T.x < 6.7 || T.z > .3)) { git(...C[0], .3); return false; } if (n === t) return git(...C[0], .35); git(...C[n < t ? n + 1 : n - 1], .1); return false; };
    if (h === 'at' && kim === 'tik') {
      if (T.sersem > 0) return r; if (G.ok === 2) { if (kat(G.tur) && !G.es) r.a = true; else if (uz(this.basamak(Math.min(5, G.tur + 1)), T) < 1.9 && !G.es) r.a = true; } else if (n) kat(0); else if (G.ok === 1) { git(G.hx, G.hz, .3); r.a = G.v > .82 && Math.hypot(T.x - G.hx, T.z - G.hz) < 1.1; } else if (G.zaci > .5 && Math.hypot(T.x - G.aci, T.z - G.hf) < 2.6) git(T.x + (T.x - G.aci), T.z + (T.z - G.hf)); else git(3, 1, 1.5);
    } else if (h === 'at') {
      if (G.zaci > 0) git(-6, 4, .4); else if (G.es) { const b = this.basamak(G.tur); git(b.x - 1.3, b.z + .4, .7); r.a = uz(b, I) < 2.5; } else git(-2, 3, 1.2);
    } else if (h === 'cik' || (h === 'sars' && G.can === 2)) { if (kim === 'tik') kat(6); else if (I.z > -6 && I.x < 5) git(6.6, -6, .5); else git(1.2, -7.8, .3); }
    else if (h === 'kulak') {
      const k = this.kulakYer(), kx = k.x * .62;
      if (kim === 'tik') { if (G.ok === 0) r.a = git(kx, -7.9, .35) && uz(I, T) < 2; else if (G.ok === 1) { const s = .7 * Math.sin((G.aci + 1.1) * .9) - .7 * Math.sin(G.aci * .9), f = Math.atan2(k.x + s - T.x, -(k.z - T.z)), D = Math.hypot(k.x + s - T.x, k.z - T.z), t = D / 3.6, g = ((k.y - .6 - T.y - 1.3 + 4.5 * t * t) / t - 8.2) / 3.6, e = aci(f - T.f), u = Math.max(0, Math.min(1, g)) - (T.guc ?? .5); r.x = Math.max(-1, Math.min(1, e * 5)); r.z = Math.max(-1, Math.min(1, -u * 5)); r.a = Math.abs(e) < .07 && Math.abs(u) < .08 && !this.ortulu(G.aci + 1) && !this.ortulu(G.aci + 1.35); } }
      else if (I.fir || (G.ok === 2 && I.uzak)) { git(k.x, k.z, .1); r.a = Math.hypot(k.x - I.x, k.y - I.y - .6, k.z - I.z) < 1.8 && !this.ortulu(); } else if (G.ok === 0) git(T.x + (T.x > 0 ? -1 : 1), -7.9, .3);
    } else if (h === 'bak') { const A = this.bekciAvuc(); if (G.tur === 0 && G.sure > .22 && !o.uc) git(A.x + (kim === 'tik' ? -.7 : .8), A.z, .3); }
    else if (h === 'yumruk') r.a = kim === 'tik' && !G.ok; else if (h === 'dokun') r.a = !(G.es & (kim === 'tik' ? 1 : 2));
    return r;
  }
  bekciFark(b) { // konuk: aynı hâl içindeki değişimler
    const G = this.boss, T = this.tik, I = this.isil; if (b.hal !== G.hal) return;
    if (b.hal === 'at') { b.v = b.ok === 1 && G.ok === 1 && Math.abs(b.v - G.v) < .2 ? G.v : b.ok === 1 ? b.v : 0; if (b.ok === 1 && G.ok !== 1) this.emit('atti2', { x: b.hx, y: 0, z: b.hz }); if (G.ok === 1 && b.ok === 0) this.tasDus(); if (!G.zaci && b.zaci) { G.aci = b.aci; this.emit('kor0', { x: b.aci, y: 0, z: b.hf }); } if (G.zaci && !b.zaci) this.korDus(); if (b.tur < G.tur) { this.emit('dagildi', this.basamak(G.tur)); if (!T.uzak && T.p.id === 'b' + G.tur) this.donTik(); } if (G.es && !b.es && b.tur === G.tur && !I.uzak) G.es = 0; }
    if (b.hal === 'kulak') { if (b.ok === 2 && G.ok !== 2 && !I.uzak) this.firBas(); if (b.ok === 1 && G.ok !== 1 && !T.uzak) { T.f = 0; T.guc = .5; } if (Math.abs(b.aci - G.aci) < .4) b.aci = G.aci + (b.aci - G.aci) * .1; }
    if (b.hal === 'bak') { if (b.tur !== G.tur) this.emit('goz', { n: b.tur }); for (const [o, k] of [[T, 1], [I, 2]]) if (b.es & k && !(G.es & k)) this.geri(o); }
  }
  // --- ağ: konumlar parçaya göre yollanır, böylece hareketli zeminde kayma olmaz
  kisiYaz(o) { const r = (a) => Math.round(a * 1000) / 1000; return [o.p.i, r(o.lx), r(o.lz), r(o.y), r(o.f), o.ic, r(o.en), r(o.vx), r(o.vz), o.yh || 0, o.uc ? 1 : 0, o.ad === 'tik' ? (this.B.kaz ? this.kazYaz() : this.B.ip ? (o.ip ? 1 : o.at ? 2 : 0) : this.tb ? r(o.guc ?? .5) : 0) : 0]; }
  kisiOku(o, a) { const p = this.par[a[0]], ic = o.ic; o.uzak = 1; o.hp = { p, lx: a[1], lz: a[2], y: a[3], f: a[4] }; o.ic = a[5]; o.en = a[6]; o.vx = a[7]; o.vz = a[8]; if (a[9] > (o.yh || 0)) { this.yurek = Math.max(0, this.yurek - 1); this.emit('kurtuldu', o); } o.yh = a[9] || 0; if (o.ad === 'tik' && this.B.kaz) this.kazOku(a[11]); if (o.ad === 'tik' && this.B.ip) o.ipU = a[11]; if (o.ad === 'tik' && this.tb) o.guc = a[11]; if (ic !== o.ic) this.emit(o.ic === null ? 'cikti' : 'girdi', o); }
  uzakYurut(o) { const h = o.hp; if (!h || o.ic !== null) return; const w = this.dunya(h.p, h.lx, h.lz), u = Math.hypot(w.x - o.x, w.z - o.z), k = u > 3 ? 1 : .2; o.x += (w.x - o.x) * k; o.z += (w.z - o.z) * k; o.y += (h.y - o.y) * .3; o.f += aci(h.f - o.f) * .25; this.bagla(o, h.p); }
  yaz() {
    const r = (a) => Math.round(a * 1000) / 1000;
    return { t: r(this.t), p: this.par.filter((p) => p.b.kay || p.b.don || p.b.sur || p.b.ray || p.b.tirtil).map((p) => p.b.tirtil ? [p.i, r(p.x), r(p.z), r(p.rot), p.td, p.th] : [p.i, r(p.x), r(p.z), r(p.rot), r(p.hedef), r(p.k)]), n: this.nes.map((o) => (o.t === 'ayna' ? o.yon : o.t === 'tohum' || o.t === 'mantar' ? r(o.kal || 0) : o.t === 'kristal' ? (o.sure ? r(o.kal || 0) : o.vur || 0) : o.t === 'iz' || o.t === 'catlak' || o.t === 'kabuk' || o.t === 'oyuk' || o.t === 'oluk' ? o.vur || 0 : o.t === 'kol' ? +!!o.cek : o.t === 'plaka' || o.t === 'alici' ? +!!o.a : o.al || 0)), k: this.kutu.map((k) => [k.p.i, k.lx, k.lz, k.h]), r: this.karYaz().r, g: this.golge.map((g) => [r(g.x), r(g.z), r(g.can), r(g.bekle)]), b: this.boss ? BOSS_AG.map((k) => { const v = this.boss[k]; return typeof v === 'number' ? r(v) : v || 0; }) : 0, d: this.B.dondur ? [[...this.donuk].map(([k, v]) => [k, r(v)]), this.par.filter((p) => p.b.gay).map((p) => [p.gh || 0, r(p.gt || 0), r(p.gk || 0)]), this.nes.filter((o) => o.t === 'selale').map((o) => r(o.vur || 0))] : 0, z: this.kz ? KIZ.map((k) => (typeof this.kz[k] === 'number' ? r(this.kz[k]) : this.kz[k])) : 0, c: this.toplanan, h: this.yurek, w: r(this.su), i: this.iki ? this.ikiYaz() : 0, o: this.onc ? this.onceYaz() : 0, y: [this.kayit.p.i, this.kayit.lx, this.kayit.lz], s: this.son };
  }
  oku(a) {
    this.misafir = 1; // çevrim içi konuk: zincirin koptuğuna ev sahibi karar verir
    const taze = this.t - (this.taze || -9) < .7;
    for (const [i, x, z, rot, h, k] of a.p) { const p = this.par[i]; if (p.b.tirtil) { const u = Math.hypot(x - p.x, z - p.z), q = u > 1.5 ? 1 : .2; p.x += (x - p.x) * q; p.z += (z - p.z) * q; p.rot = p.hedef = p.rot + aci(rot - p.rot) * q; p.td = h; p.th = k; continue; } if (p.b.sur || p.b.ray) { const u = Math.hypot(x - p.x, z - p.z), q = p.b.ray && !this.isil.uzak && this.isil.ic !== null && u < 1.5 ? .02 : u > 1.5 ? 1 : .25; p.x += (x - p.x) * q; p.z += (z - p.z) * q; } if (!taze) { p.hedef = h; if (Math.abs(p.rot - rot) > 1) p.rot = rot; } if (Math.abs(p.k - k) > .25) p.k = k; }
    this.nes.forEach((o, i) => { const v = a.n[i]; if (taze && (o.t === 'ayna' || o.t === 'kol')) return; if (o.t === 'tohum' || o.t === 'mantar') { if (!taze && Math.abs((o.kal || 0) - v) > .3) o.kal = v; return; } if (taze && o.t === 'kabuk') return; if (o.t === 'ayna') o.yon = v; else if (o.t === 'kristal') { if (o.sure) o.kal = v; else o.vur = v; } else if (o.t === 'kol') o.cek = !!v; else if (o.t === 'iz' || o.t === 'catlak' || o.t === 'kabuk' || o.t === 'oyuk' || o.t === 'oluk') { if (v && !o.vur) this.emit({ iz: 'iz', kabuk: 'kirildi', oyuk: 'doldu', oluk: 'carpildi' }[o.t] || 'yikildi', o.t === 'oluk' ? { x: o.git[0], y: o.git[2] || 0, z: o.git[1] } : this.yer(o)); if (v || this.tik.uzak || (o.t !== 'oyuk' && o.t !== 'oluk')) o.vur = v; } else if (o.t === 'plaka' || o.t === 'alici') { if (o.kalici) o.a = !!v; } else { if (v && !o.al) { if (o.t === 'yetenek') this.yt[o.kim] = 1; this.emit(o.t, { ...this.yer(o), g: o.g, kim: o.kim }); } o.al = v; } });
    a.k.forEach((q, i) => { const k = this.kutu[i]; if (k.p.i !== q[0] || k.lx !== q[1] || k.lz !== q[2]) { const w = this.yer(k); k.ox = w.x; k.oz = w.z; k.s = 0; k.p = this.par[q[0]]; k.lx = q[1]; k.lz = q[2]; k.h = q[3]; } });
    if (a.d && !taze) { this.donuk = new Map(a.d[0]); this.par.filter((p) => p.b.gay).forEach((p, i) => { const [h, t, k] = a.d[1][i]; p.gh = h; p.gt = t; if (Math.abs((p.gk || 0) - k) > .2) p.gk = k; }); this.nes.filter((o) => o.t === 'selale').forEach((o, i) => { o.vur = a.d[2][i]; }); }
    if (a.z) { const z = this.kz, q = Object.fromEntries(KIZ.map((k, i) => [k, a.z[i]])), u = q.h !== z.h || Math.abs(q.s - z.s) > 4 ? 1 : .15; for (const k of ['s', 'x', 'y', 'ix']) q[k] = z[k] + (q[k] - z[k]) * u; if (q.h !== z.h) this.emit('kizak', { ...q }); q.kir |= z.kir; q.al |= z.al; Object.assign(z, q); }
    if (a.r && this.tik.uzak) this.karOku({ r: a.r });
    a.g.forEach((q, i) => { const g = this.golge[i]; const u = Math.hypot(q[0] - g.x, q[1] - g.z) > 1.5 ? 1 : .3; g.x += (q[0] - g.x) * u; g.z += (q[1] - g.z) * u; g.can = q[2]; g.bekle = q[3]; });
    if (a.b && this.boss) { // akan değerler yumuşatılır, durum değişimi olduğu gibi alınır
      const G = this.boss, b = Object.fromEntries(BOSS_AG.map((k, i) => [k, a.b[i]])), u = Math.hypot(b.x - G.x, b.z - G.z) > 5 ? 1 : .25, yeni = b.hal !== G.hal || b.can !== G.can; if (b.can < G.can) { this.kopuk = G.es; this.vurus(b); }
      for (const k of ['x', 'z', 'y', 'tur', 'v', 'aci']) b[k] = G[k] + (b[k] - G[k]) * u; if (this.tb) { b.v = a.b[BOSS_AG.indexOf('v')]; this.bekciFark(b); } if (this.kafa || this.bk || this.kb || this.tb) b.tur = a.b[BOSS_AG.indexOf('tur')]; if (this.kb) this.kalpFark(b, a, yeni); if (this.bk && !yeni) this.kiranFark(b); b.f = G.f + aci(b.f - G.f) * u; if (yeni && G.hal === 'kon' && !this.isil.uzak && this.isil.ic !== null && this.nes[this.isil.ic].t === 'lamba') this.eylemIsil(this.isil); if (yeni) G.vur = b.sure <= 0 ? 1 : 0; else if (Math.abs(b.sure - G.sure) < .3) b.sure = G.sure; if (this.kafa && !yeni) { for (const k of ['hedef', 'v']) if (Math.abs(b[k] - G[k]) < .3 && b[k] < 1) b[k] = G[k]; if (taze) { b.nis = G.nis; if (b.ok >= 0) b.ok = G.ok; } if (!this.tik.uzak && G.nis) b.zaci = G.zaci; } if (this.kafa && b.hal !== G.hal) { this.emit('ahtapot', b); if ((b.hal === 'sars' && b.can > 2) || b.hal === 'dip') if (!this.isil.uzak && this.isil.ic !== null) this.eylemIsil(this.isil); } if (this.agac && b.hal !== G.hal) this.emit('sogut', b); const gec = this.bk && b.hal !== G.hal, gec2 = this.tb && b.hal !== G.hal; Object.assign(G, b); if (gec2) { this.bekciGec(); this.emit('bekci', { ...G }); } if (this.kalpYeni) { this.kalpYeni = 0; this.emit('kalp', { ...G }); } if (gec) { if (G.hal === 'zorla' || (G.hal === 'sars' && G.can === 4)) this.emit('palet', this.kiranNokta(0, G.zaci * 2.4)); this.kiranGec(); this.emit('kiran', { ...G }); } if (this.kafa) this.elTasi(); else if (!this.agac && !this.bk && !this.kb && !this.tb) this.sirtla();
    }
    if (this.iki && a.i) this.ikiOku(a.i); if (this.onc && a.o) this.onceOku(a.o); if (a.w !== undefined && Math.abs(a.w - this.su) > .25) this.su = a.w; this.yurek = a.h || 0; this.toplanan = a.c; if (this.tik.uzak || !this.B.bahce) this.kayit = { p: this.par[a.y[0]], lx: a.y[1], lz: a.y[2] }; if (a.s && !this.son) { this.son = a.s; this.emit('kazandi', this.tik); }
  }
}
if (typeof module !== 'undefined') module.exports = { Oyun, karBoy, DT, YUK, KATI, GIRILIR, aci, uz };
