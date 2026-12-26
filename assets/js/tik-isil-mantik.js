// Tik ile Işıl: oyun kuralları. Çizimden bağımsız, sabit 1/60 adım.
// Dünya, serbestçe konan parçalardan oluşur. Her parça kendi haritasını taşır; kayabilir, dönebilir, sürülebilir.
// Eksenler: x sağ, z ekrana doğru (güney), y yukarı.
const DT = 1 / 60;
const YUK = { '.': 0, ',': 0, '=': 0, a: .25, b: .5, c: .75, 1: 1, d: 1.25, e: 1.5, f: 1.75, 2: 2, 3: 3, '#': 1.6, I: 0 };
const KATI = new Set(['ayna', 'kristal', 'fener', 'alici', 'kol', 'sus']);      // Tik'in içinden geçemediği nesneler
const GIRILIR = new Set(['soket', 'dumen', 'mil', 'fener']);                     // Işıl'ın içine girebildiği nesneler
const aci = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

class Oyun {
  constructor(B) {
    this.B = B; this.t = 0; this.ev = []; this.sig = {}; this.son = null; this.toplanan = 0;
    this.par = []; this.nes = []; this.kutu = []; this.golge = []; this.mermi = []; this.isin = [];
    B.parca.forEach((b, i) => {
      const en = Math.max(...b.m.map((r) => r.length));
      const p = { i, id: b.id || 'p' + i, b, ox: (en - 1) / 2, oz: (b.m.length - 1) / 2, rot: 0, hedef: 0, k: b.kay && b.kay.ters ? 1 : 0, vx: 0, vz: 0 };
      p.x0 = p.x = b.x + p.ox; p.z0 = p.z = b.z + p.oz; p.y0 = p.y = b.y || 0;
      p.rot = p.hedef = (b.rot || 0) * Math.PI / 2; p.m = b.m.map((r) => r.padEnd(en)); this.par.push(p);
      p.m.forEach((r, j) => [...r].forEach((ch, k) => {
        const n = b.n && b.n[ch]; if (!n) return;
        const o = { ...n, id: this.nes.length, p, lx: k - p.ox, lz: j - p.oz, h: n.h || 0 };
        if (o.t === 'tik' || o.t === 'isil') { this[o.t] = this.kisi(o.t, p, o.lx, o.lz, o.h); return; }
        if (o.t === 'kutu') { this.kutu.push({ id: this.kutu.length, p, lx: o.lx, lz: o.lz, h: o.h, s: 1 }); return; }
        if (o.t === 'golge') { const w = this.dunya(p, o.lx, o.lz); this.golge.push({ id: this.golge.length, ev: w, x: w.x, z: w.z, y: p.y + o.h, can: 1, bekle: 0 }); return; }
        if (o.t === 'ayna') o.yon = n.yon || 0;
        this.nes.push(o); if (o.t === 'parilti') this.toplam = (this.toplam || 0) + 1;
      }));
    });
    this.toplam = this.toplam || 0;
    this.kayit = { p: this.tik.p, lx: this.tik.lx, lz: this.tik.lz };
    for (const p of this.par) this.kos(p, 0);
    for (const o of [this.tik, this.isil]) this.tasi(o);
    this.sinyal();
  }
  kisi(ad, p, lx, lz, h) { return { ad, p, lx, lz, x: 0, z: 0, y: p.y + h, vx: 0, vz: 0, f: Math.PI, ic: null, en: 1, inv: 0, it: 0, a0: 0, ates: 0, u: 0 }; }
  emit(k, o = {}) { this.ev.push({ k, ...o }); }
  // --- koordinat
  dunya(p, lx, lz) { const c = Math.cos(p.rot), s = Math.sin(p.rot); return { x: p.x + c * lx + s * lz, z: p.z - s * lx + c * lz }; }
  yerel(p, x, z) { const c = Math.cos(p.rot), s = Math.sin(p.rot), a = x - p.x, b = z - p.z; return { lx: c * a - s * b, lz: s * a + c * b }; }
  yer(o) { return { ...this.dunya(o.p, o.lx, o.lz), y: o.p.y + (o.h || 0) }; }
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
    let h = -99, P = null, engel = false; const cik = kim === 'isil' ? 1.55 : .32;
    for (const p of this.par) {
      const l = this.yerel(p, x, z), ch = this.kare(p, l.lx + p.ox, l.lz + p.oz); if (!ch) continue;
      const n = p.b.n && p.b.n[ch]; let t = p.y + (n ? n.h || 0 : YUK[ch] || 0);
      if (p.b.kay && p.b.kay.gizli && p.k < .85) continue; // batık köprü daha basılacak yerde değil
      if (ch === 'I' && kim !== 'isil') t += 1.6;
      if (n && n.t === 'kalkan' && kim === 'isil' && !this.ac(n.s)) t += 3;
      if (n && KATI.has(n.t) && kim !== 'isil') t += 1;
      if (t > y + cik) { if (p.y - (p.b.kalin || .6) < y + 1) engel = true; } else if (t > h) { h = t; P = p; }
    }
    return { h, p: P, engel };
  }
  kutuVar(x, z, y, haric) { return this.kutu.find((k) => { if (k === haric) return false; const w = this.yer(k); return Math.abs(w.x - x) < .72 && Math.abs(w.z - z) < .72 && Math.abs(w.y - y) < .8; }); }
  sigar(o, x, z) {
    const kim = o.ad, m = this.bak(x, z, o.y, kim); if (m.engel) return null;
    if (kim !== 'isil' && (!m.p || m.h < o.y - .35)) return null;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, q = this.bak(x + Math.cos(a) * .27, z + Math.sin(a) * .27, kim === 'isil' ? o.y : m.h, kim); if (q.engel) return null;
    }
    if (kim === 'tik') { const k = this.kutuVar(x, z, m.h); if (k) return { kutu: k }; }
    return m;
  }
  yuru(o, dx, dz) {
    for (const [a, b] of [[dx, dz], [dx, 0], [0, dz]]) {
      if (!a && !b) continue; const m = this.sigar(o, o.x + a, o.z + b);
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
    const hx = w.x + d.x, hz = w.z + d.z, m = this.bak(hx, hz, w.y, 'kutu'); if (m.engel || !m.p || Math.abs(m.h - w.y) > .1 || this.kutuVar(hx, hz, w.y, k)) { this.emit('tok', w); return; }
    k.s = 0; k.ox = w.x; k.oz = w.z; const l = this.yerel(m.p, hx, hz); k.p = m.p; k.lx = Math.round(l.lx + m.p.ox) - m.p.ox; k.lz = Math.round(l.lz + m.p.oz) - m.p.oz; k.h = m.h - m.p.y; this.emit('it', w);
  }
  // --- parçaların hareketi
  kos(p, dt) {
    const b = p.b;
    if (b.kay) {
      const a = this.ac(b.kay.s); let h = a ? 1 : 0; if (b.kay.ters) h = 1 - h;
      if (b.kay.kapi && h < p.k && this.kapida(p)) h = p.k;
      const e = p.k; p.k += Math.max(-dt / (b.kay.sure || 1), Math.min(dt / (b.kay.sure || 1), h - p.k)); if ((e === 0 || e === 1) && p.k !== e) this.emit('kay', { x: p.x, z: p.z, y: p.y });
      const q = p.k * p.k * (3 - 2 * p.k); p.x = p.x0 + (b.kay.x || 0) * q; p.y = p.y0 + (b.kay.y || 0) * q; p.z = p.z0 + (b.kay.z || 0) * q;
    }
    if (b.don) { const f = p.hedef - p.rot; if (Math.abs(f) > 1e-4) { const s = Math.sign(f) * Math.min(Math.abs(f), dt * 1.9); p.rot += s; if (Math.abs(p.hedef - p.rot) < 1e-4) { p.rot = p.hedef; this.emit('oturdu', { x: p.x, z: p.z, y: p.y }); } } }
  }
  kapida(p) { return [this.tik, this.isil, ...this.kutu.map((k) => this.yer(k))].some((o) => { const l = this.yerel(p, o.x, o.z); return Math.abs(l.lx) < p.ox + .8 && Math.abs(l.lz) < p.oz + .8; }); }
  cakisir(p, x, z) {
    for (let j = 0; j < p.m.length; j++) for (let i = 0; i < p.m[j].length; i++) {
      if (p.m[j][i] === ' ') continue; const X = x + i - p.ox, Z = z + j - p.oz;
      for (const q of this.par) {
        if (q === p || Math.abs(q.y - p.y) > 1.5) continue; const l = this.yerel(q, X, Z), a = l.lx + q.ox, b = l.lz + q.oz;
        for (const e of [-.47, .47]) for (const f of [-.47, .47]) { const r = q.m[Math.round(b + f)], ch = r && r[Math.round(a + e)]; if (ch && ch !== ' ') return true; }
      }
    }
    return false;
  }
  sur(p, gx, gz, dt) {
    const s = p.b.sur, v = s.v || 3.4; p.vx += (gx * v - p.vx) * .08; p.vz += (gz * v - p.vz) * .08;
    let hx = p.vx * dt, hz = p.vz * dt;
    // bırakınca en yakın kareye oturur; iskeleye yanaşmak kolay olsun
    if (!gx && !gz && Math.abs(p.vx) < .5) hx = (Math.round(p.x - p.ox) + p.ox - p.x) * .12; if (!gx && !gz && Math.abs(p.vz) < .5) hz = (Math.round(p.z - p.oz) + p.oz - p.z) * .12;
    const d = (a, m, M) => Math.max(m, Math.min(M, a));
    const nx = d(p.x + hx, s.x[0] + p.ox, s.x[1] + p.ox); if (!this.cakisir(p, nx, p.z)) p.x = nx; else p.vx = 0;
    const nz = d(p.z + hz, s.z[0] + p.oz, s.z[1] + p.oz); if (!this.cakisir(p, p.x, nz)) p.z = nz; else p.vz = 0;
  }
  cevir(p, y) {
    if (Math.abs(p.hedef - p.rot) > .01) return; p.hedef += y * Math.PI / 2; this.taze = this.t; this.emit('cark', { x: p.x, z: p.z, y: p.y });
    for (const id of [].concat(p.b.don.bagli || [])) { const q = this.par.find((r) => r.id === id); if (q) q.hedef -= y * Math.PI / 2; }
  }
  // --- sinyaller
  sinyal() {
    const s = {}; const T = this.tik;
    for (const o of this.nes) {
      let a = false; const w = this.yer(o);
      if (o.t === 'plaka') { a = (uz(T, w) < .62 && Math.abs(T.y - w.y) < .5) || this.kutu.some((k) => k.s > .6 && uz(this.yer(k), w) < .5 && Math.abs(this.yer(k).y - w.y) < .5); if (o.kalici) a = a || !!o.a; }
      else if (o.t === 'soket') a = this.isil.ic === o.id;
      else if (o.t === 'kristal') { if (o.sure && o.kal > 0) { o.kal -= DT; a = o.kal > 0; } else a = !!o.vur && !o.sure; }
      else if (o.t === 'alici') { a = !!o.isik || !!(o.kalici && o.a); }
      else if (o.t === 'kol') a = !!o.cek;
      else continue;
      if (a !== !!o.a) { o.a = a; if (this.t) this.emit(a ? 'yandi' : 'sondu', { ...w, t: o.t }); }
      if (o.s) s[o.s] = s[o.s] || a;
    }
    this.sig = s;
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
      if (this.kutuVar(q.x, q.z, y) || this.par.some((p) => { const l = this.yerel(p, q.x, q.z), r = p.m[Math.round(l.lz + p.oz)], ch = r && r[Math.round(l.lx + p.ox)]; return ch && ch !== ' ' && !(p.b.n && p.b.n[ch]) && ch !== 'I' && p.y + (YUK[ch] || 0) > y + .55 && p.y - .6 < y; })) break;
    }
    this.isin.push({ ...q, y });
  }
  erit(g, k) { g.can -= k; g.kac = .3; if (g.can <= 0) { g.bekle = 14; this.emit('eridi', { x: g.x, z: g.z, y: g.y }); } }
  // --- eylemler
  eylemTik(o) {
    const n = this.nes.filter((k) => (k.t === 'ayna' || k.t === 'kol') && Math.abs(k.p.y + k.h - o.y) < .6 && uz(this.yer(k), o) < 1.35).sort((a, b) => uz(this.yer(a), o) - uz(this.yer(b), o))[0];
    if (n) { if (n.t === 'ayna') n.yon = (n.yon + 1) % 4; else n.cek = !n.cek; this.taze = this.t; this.emit(n.t, this.yer(n)); return; }
    if (!this.B.ates || o.ates > 0) return; o.ates = .35; let f = o.f, eb = .55;
    for (const k of this.nes) if (k.t === 'kristal') { const w = this.yer(k), u = uz(w, o), a = Math.atan2(w.x - o.x, -(w.z - o.z)), s = Math.abs(aci(a - o.f)); if (u < 11 && s < eb) { eb = s; f = a; } }
    this.mermi.push({ x: o.x, z: o.z, y: o.y, dx: Math.sin(f), dz: -Math.cos(f), t: 1.05 }); this.emit('ates', o);
  }
  yakin(o) { return this.nes.filter((k) => GIRILIR.has(k.t) && Math.abs(k.p.y + k.h - o.y) < 1.4 && uz(this.yer(k), o) < 1.25).sort((a, b) => uz(this.yer(a), o) - uz(this.yer(b), o))[0]; }
  eylemIsil(o) {
    if (o.ic !== null) { o.ic = null; o.en = 1; this.emit('cikti', o); return; }
    const n = this.yakin(o); if (n) { o.ic = n.id; o.vx = o.vz = 0; this.emit('girdi', this.yer(n)); return; }
    o.parla = .5; o.pn = (o.pn || 0) + 1; this.emit('parla', o); for (const g of this.golge) if (g.can > 0 && uz(g, o) < 3) this.erit(g, .6);
  }
  // --- bir adım. G: {tik:{x,z,a}, isil:{x,z,a}}; a her basışta artan sayaç
  step(G) {
    if (this.son) return; this.t += DT; const T = this.tik, I = this.isil;
    for (const p of this.par) this.kos(p, DT);
    const D = this.nes[I.ic], gi = G.isil || {}, gt = G.tik || {}, sx = gi.x || 0, sz = gi.z || 0;
    for (const p of this.par) if (p.b.sur) { const b = D && D.t === 'dumen' && D.p === p; this.sur(p, b ? sx : 0, b ? sz : 0, DT); }
    if (D && D.t === 'mil') { const y = Math.abs(sx) > .55 ? Math.sign(sx) : 0; if (y && !I.mil) this.cevir(D.hedef ? this.par.find((p) => p.id === D.hedef) : D.p, -y); I.mil = y; } else I.mil = 1;
    for (const o of [T, I]) { const r = o.p.rot; if (o.r0 !== undefined && o.r0p === o.p) o.f -= r - o.r0; o.r0 = r; o.r0p = o.p; if (o.ad === 'isil' && o.ic !== null) { const w = this.yer(D); o.p = D.p; o.lx = D.lx; o.lz = D.lz; o.x = w.x; o.z = w.z; o.y = o.zemin = w.y; } else { this.tasi(o); if (o.ad === 'tik') o.y = this.yukseklik(o); } }
    for (const [o, g, v] of [[T, gt, 3.5], [I, gi, 4.4]]) {
      o.inv -= DT; o.ates -= DT; if (o.parla > 0) o.parla -= DT; let x = g.x || 0, z = g.z || 0; const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; }
      if (o.uzak) { this.uzakYurut(o); if (o.ad === 'tik' && l > .3) { const m = this.sigar(o, o.x + x * .3, o.z + z * .3); if (m && m.kutu) this.it(o, m.kutu, x * .06, z * .06); } continue; } const dur = o.ad === 'isil' && o.ic !== null;
      if (!dur) { o.vx += (x * v - o.vx) * .22; o.vz += (z * v - o.vz) * .22; if (l > .15) o.f += aci(Math.atan2(x, -z) - o.f) * .25; if (Math.hypot(o.vx, o.vz) > .05) { if (!this.yuru(o, o.vx * DT, o.vz * DT)) { o.vx *= .6; o.vz *= .6; } } if (l < .1) o.it = 0; }
    }
    for (const [o, g] of [[T, gt], [I, gi]]) { const a = g.a || 0; if (a !== o.a0) { o.a0 = a; if (o.ad === 'tik') this.eylemTik(o); else if (o.uzak) { o.parla = .5; this.emit('parla', o); for (const q of this.golge) if (q.can > 0 && uz(q, o) < 3) this.erit(q, .6); } else this.eylemIsil(o); } }
    // Işıl boşlukta sönmeye başlar
    if (I.ic === null && !I.uzak) {
      const m = this.bak(I.x, I.z, I.y, 'isil'); I.ust = !!m.p && m.h > I.y - 6; if (I.ust) { I.y += (m.h - I.y) * .12; I.en = Math.min(1, I.en + DT * 2.4); } else { I.en -= DT / 1.9; if (I.en <= 0) this.donIsil(); }
    }
    for (const k of this.kutu) if (k.s < 1) k.s = Math.min(1, k.s + DT * 4.5);
    this.isinla(); this.sinyal(); this.fuze(); this.golgeler();
    for (const o of this.nes) {
      if (o.al) continue; const w = this.yer(o), y = (k) => uz(k, w) < .75 && Math.abs(k.y - w.y) < 1.1;
      if (o.t === 'parilti' && (y(T) || (I.ic === null && y(I)))) { o.al = 1; this.toplanan++; this.emit('parilti', w); }
      if (o.t === 'kayit' && y(T)) { for (const k of this.nes) if (k.t === 'kayit') k.al = 0; o.al = 1; this.kayit = { p: o.p, lx: o.lx, lz: o.lz }; this.emit('kayit', w); }
      if (o.t === 'cikis' && uz(T, w) < 1.3 && Math.abs(T.y - w.y) < .6) { this.kapi1 = 1; if (I.ic === null && uz(I, w) < 1.5 && !this.son) { this.son = 'kazandi'; this.emit('kazandi', w); } }
    }
  }
  yukseklik(o) { const m = this.bak(o.x, o.z, o.y + .3, 'tik'); return m.p === o.p || (m.p && Math.abs(m.h - o.y) < .4) ? m.h : o.y; }
  donIsil() { const I = this.isil, T = this.tik; this.emit('dondu', { x: I.x, z: I.z, y: I.y }); I.x = T.x; I.z = T.z; I.y = T.y; this.bagla(I, T.p); I.vx = I.vz = 0; I.en = 1; this.emit('geldi', I); }
  donTik() { const T = this.tik, k = this.kayit; Object.assign(T, { p: k.p, lx: k.lx, lz: k.lz, vx: 0, vz: 0, inv: 2 }); this.tasi(T); T.y = k.p.y + .3; T.y = this.yukseklik(T); this.emit('geldi', T); }
  fuze() {
    for (const m of this.mermi) {
      m.t -= DT; m.x += m.dx * 10 * DT; m.z += m.dz * 10 * DT; const o = this.nes.find((k) => k.t === 'kristal' && uz(this.yer(k), m) < .5 && Math.abs(k.p.y + k.h - m.y) < 1.3);
      if (o) { m.t = 0; o.vur = 1; o.kal = o.sure || 0; this.emit('vurdu', this.yer(o)); continue; }
      const b = this.bak(m.x, m.z, m.y + .3, 'mermi'); if (b.engel || this.kutuVar(m.x, m.z, m.y)) { m.t = 0; this.emit('sek', m); }
    }
    this.mermi = this.mermi.filter((m) => m.t > 0);
  }
  golgeler() {
    const T = this.tik, I = this.isil;
    for (const g of this.golge) {
      if (g.can <= 0) { if ((g.bekle -= DT) <= 0 && uz(g.ev, T) > 3) { g.can = 1; g.x = g.ev.x; g.z = g.ev.z; } continue; }
      if (g.kac > 0) g.kac -= DT; else g.can = Math.min(1, g.can + DT * .3);
      const y = I.ic === null ? uz(I, g) : 99; if (y < 1.9) this.erit(g, DT * 1.5); const h = uz(T, g); let hx = 0, hz = 0, v = 1.7;
      if (y < 2.6) { hx = g.x - I.x; hz = g.z - I.z; v = 2.4; } else if (h < 6 && T.inv <= 0) { hx = T.x - g.x; hz = T.z - g.z; } else { hx = g.ev.x - g.x; hz = g.ev.z - g.z; v = 1; if (Math.hypot(hx, hz) < .3) v = 0; }
      const l = Math.hypot(hx, hz) || 1, dx = hx / l * v * DT, dz = hz / l * v * DT, o = { ad: 'golge', y: g.y };
      for (const [a, b] of [[dx, dz], [dx, 0], [0, dz]]) { const m = this.bak(g.x + a, g.z + b, g.y, 'golge'); if (!m.engel && m.p && Math.abs(m.h - g.y) < .4 && !this.kutuVar(g.x + a, g.z + b, g.y)) { g.x += a; g.z += b; break; } }
      if (h < .62 && T.inv <= 0 && Math.abs(T.y - g.y) < .8) { g.can = 0; g.bekle = 12; this.emit('carpti', T); this.donTik(); }
    }
  }
  // --- ağ: konumlar parçaya göre yollanır, böylece hareketli zeminde kayma olmaz
  kisiYaz(o) { const r = (a) => Math.round(a * 1000) / 1000; return [o.p.i, r(o.lx), r(o.lz), r(o.y), r(o.f), o.ic, r(o.en), r(o.vx), r(o.vz)]; }
  kisiOku(o, a) { const p = this.par[a[0]], ic = o.ic; o.uzak = 1; o.hp = { p, lx: a[1], lz: a[2], y: a[3], f: a[4] }; o.ic = a[5]; o.en = a[6]; o.vx = a[7]; o.vz = a[8]; if (ic !== o.ic) this.emit(o.ic === null ? 'cikti' : 'girdi', o); }
  uzakYurut(o) { const h = o.hp; if (!h || o.ic !== null) return; const w = this.dunya(h.p, h.lx, h.lz), u = Math.hypot(w.x - o.x, w.z - o.z), k = u > 3 ? 1 : .2; o.x += (w.x - o.x) * k; o.z += (w.z - o.z) * k; o.y += (h.y - o.y) * .3; o.f += aci(h.f - o.f) * .25; this.bagla(o, h.p); }
  yaz() {
    const r = (a) => Math.round(a * 1000) / 1000;
    return { t: r(this.t), p: this.par.filter((p) => p.b.kay || p.b.don || p.b.sur).map((p) => [p.i, r(p.x), r(p.z), r(p.rot), r(p.hedef), r(p.k)]), n: this.nes.map((o) => (o.t === 'ayna' ? o.yon : o.t === 'kristal' ? (o.sure ? r(o.kal || 0) : o.vur || 0) : o.t === 'kol' ? +!!o.cek : o.t === 'plaka' || o.t === 'alici' ? +!!o.a : o.al || 0)), k: this.kutu.map((k) => [k.p.i, k.lx, k.lz, k.h]), g: this.golge.map((g) => [r(g.x), r(g.z), r(g.can), r(g.bekle)]), c: this.toplanan, y: [this.kayit.p.i, this.kayit.lx, this.kayit.lz], s: this.son };
  }
  oku(a) {
    const taze = this.t - (this.taze || -9) < .7;
    for (const [i, x, z, rot, h, k] of a.p) { const p = this.par[i]; if (p.b.sur) { const u = Math.hypot(x - p.x, z - p.z), q = u > 1.5 ? 1 : .25; p.x += (x - p.x) * q; p.z += (z - p.z) * q; } if (!taze) { p.hedef = h; if (Math.abs(p.rot - rot) > 1) p.rot = rot; } if (Math.abs(p.k - k) > .25) p.k = k; }
    this.nes.forEach((o, i) => { const v = a.n[i]; if (taze && (o.t === 'ayna' || o.t === 'kol')) return; if (o.t === 'ayna') o.yon = v; else if (o.t === 'kristal') { if (o.sure) o.kal = v; else o.vur = v; } else if (o.t === 'kol') o.cek = !!v; else if (o.t === 'plaka' || o.t === 'alici') { if (o.kalici) o.a = !!v; } else { if (v && !o.al) this.emit(o.t, this.yer(o)); o.al = v; } });
    a.k.forEach((q, i) => { const k = this.kutu[i]; if (k.p.i !== q[0] || k.lx !== q[1] || k.lz !== q[2]) { const w = this.yer(k); k.ox = w.x; k.oz = w.z; k.s = 0; k.p = this.par[q[0]]; k.lx = q[1]; k.lz = q[2]; k.h = q[3]; } });
    a.g.forEach((q, i) => { const g = this.golge[i]; const u = Math.hypot(q[0] - g.x, q[1] - g.z) > 1.5 ? 1 : .3; g.x += (q[0] - g.x) * u; g.z += (q[1] - g.z) * u; g.can = q[2]; g.bekle = q[3]; });
    this.toplanan = a.c; this.kayit = { p: this.par[a.y[0]], lx: a.y[1], lz: a.y[2] }; if (a.s && !this.son) { this.son = a.s; this.emit('kazandi', this.tik); }
  }
}
if (typeof module !== 'undefined') module.exports = { Oyun, DT, YUK, KATI, GIRILIR, aci, uz };
