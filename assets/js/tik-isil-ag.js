// Tik ile Işıl: çevrim içi oda. Dart ve Crude Buster ile aynı yöntem: Supabase Realtime yayını, veritabanına yazma yok.
// Oda kuran dünyanın sahibidir; iki taraf da kendi karakterini yürütür ve yerini yollar.
window.TikIsilAg = (function () {
  'use strict';
  const HARF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const kod = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), (v) => HARF[v % HARF.length]).join('');
  function kur({ durum, veri }) {
    let kanal = null, ist = null, acik = false, ev = false, es = false, oda = null, bekle = 0;
    const istemci = () => (window.ConviviumBackend && window.ConviviumBackend.getClient ? window.ConviviumBackend.getClient() : null);
    function kapat() { clearTimeout(bekle); if (kanal) { try { kanal.unsubscribe(); if (ist && ist.removeChannel) ist.removeChannel(kanal); } catch (e) { /* kapanmış olabilir */ } } kanal = null; acik = es = false; oda = null; }
    function baglan(k, evSahibi, kez = 0) {
      kapat(); ist = istemci(); oda = k; ev = evSahibi;
      // bağlantı kitaplığı geç yüklenebilir: 8 saniye boyunca yeniden denenir
      if (!ist || typeof ist.channel !== 'function') { if (kez > 15) { oda = null; durum('yok'); return null; } bekle = setTimeout(() => baglan(k, evSahibi, kez + 1), 500); durum('baglaniyor'); return k; }
      const c = kanal = ist.channel('tik-isil-' + k, { config: { broadcast: { self: false, ack: false }, presence: { key: (ev ? 'E' : 'M') + Math.random().toString(36).slice(2, 8) } } });
      c.on('broadcast', { event: 'v' }, (m) => { if (c === kanal) veri(m.payload); });
      const bak = () => { if (c !== kanal) return; const l = Object.keys(c.presenceState()), var2 = l.some((a) => a[0] === (ev ? 'M' : 'E')), dolu = l.filter((a) => a[0] === (ev ? 'E' : 'M')).length > 1; if (dolu && !es) { kapat(); durum('dolu'); return; } if (var2 !== es) { es = var2; durum(es ? 'geldi' : 'gitti'); } };
      c.on('presence', { event: 'sync' }, bak);
      durum('baglaniyor');
      c.subscribe((s) => { if (c !== kanal) return; if (s === 'SUBSCRIBED') { acik = true; c.track({ r: ev ? 'E' : 'M' }); durum(ev ? 'bekliyor' : 'katildi'); } else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') { durum('hata'); } });
      return k;
    }
    return { ac: () => baglan(kod(), true), katil: (k) => baglan(String(k).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5), false), kapat, yolla(p) { if (kanal && acik) kanal.send({ type: 'broadcast', event: 'v', payload: p }); }, get es() { return es; }, get ev() { return ev; }, get oda() { return oda; }, get acik() { return acik; } };
  }
  return { kur };
})();
