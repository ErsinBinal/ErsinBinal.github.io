/**
 * Convivium - Ruya Gunlugu (Oracle'in gece defteri)
 * Site her gece "ruya gorur": dunun kimliksiz toplam sinyalleri
 * (site_events agregati) gunun tarihinden turetilen deterministik bir
 * grameria dokunur. Cron/AI yok; ayni gun herkes ayni ruyayi okur.
 * Istatistik RPC'si yoksa ruya yine dogar ama "soluk"tur (yalniz seed).
 *
 * Ruins baglantisi: yedi gun onceki ruya /ruins'e "asinmis kalinti"
 * olarak duser — kelimelerinin bir kismi deterministik olarak silinmistir.
 * Kalinti senkron uretilir (fetch yok), boylece cevrimdisi da calisir.
 *
 * createDreams(deps) fabrikasi ile kurulur; factory ag/DOM/storage'a
 * dogrudan erismez (fetchStats disaridan verilir).
 * (c) 2026 Ersin Binal - https://ersinbinal.github.io
 */
(() => {
  'use strict';

  const root = window.ConviviumHome = window.ConviviumHome || {};

  const mulberry32 = (seed) => {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  const seedOf = (dateKey) => Array.from(String(dateKey)).reduce(
    (hash, ch) => ((hash * 31) + ch.charCodeAt(0)) >>> 0, 17
  );

  // Olay anahtarlari -> ruya imgeleri (tekil/cogul dokuma icin).
  const IMAGERY = Object.freeze({
    'home.view': 'kapı aralandı',
    'articles.view': 'okuma odasında sayfa çevrildi',
    'command.first': 'ilk söz söylendi',
    'oracle.ask': 'soru soruldu',
    'game.start': 'oyun makinesi uyandı',
    'login.done': 'içeri girildi',
    'offline.node.solved': 'karanlıkta bir ışık yandı',
    'card.collect': 'kart toplandı'
  });

  const OPENERS = Object.freeze([
    'Site dün gece bir rüya gördü.',
    'Gece terminal kendi kendine konuştu.',
    'Işıklar sönünce arşiv derin bir nefes aldı.',
    'Dün gece ortalık sessizdi, rüya netti.',
    'Kapalı sekmelerin arasında bir rüya dolaştı.'
  ]);

  const TEXTURES = Object.freeze([
    'Koridorlar fosfor yeşiliydi.',
    'Atlas\'ın haritası tavana vuruyordu.',
    'Bir yerlerde bir radyo kendi kendine çalmaya başladı.',
    'Ekran koruyucudan bir uydu düştü, kimse görmedi.',
    'Rüyada kasanın kapısı kilitli değildi.',
    'Biri, eski modemin sesi hâlâ geliyor, dedi.',
    'Duvardaki yazılar yer değiştirmişti.'
  ]);

  const CLOSERS = Object.freeze([
    'Sabah olduğunda hiçbiri kaydedilmemişti, geriye bu satırlar kaldı.',
    'Site uyanırken bir satırı unuttu, belki de bunu.',
    'Rüya bitti. Terminal hâlâ açık.',
    'Bu rüya yarın başka bir şeye dönüşecek.'
  ]);

  function createDreams({ fetchStats, getDayKey } = {}) {
    if (typeof fetchStats !== 'function' || typeof getDayKey !== 'function') {
      throw new TypeError('createDreams: zorunlu fonksiyonlar eksik: fetchStats/getDayKey');
    }

    const dayOffset = (offset) => {
      const base = new Date(`${getDayKey()}T00:00:00Z`);
      base.setUTCDate(base.getUTCDate() + offset);
      return base.toISOString().slice(0, 10);
    };

    const pick = (rng, list) => list[Math.floor(rng() * list.length)];

    const weaveStats = (rng, rows) => {
      const known = (rows || [])
        .filter((row) => IMAGERY[row?.event_key] && Number(row.total) > 0)
        .sort((a, b) => Number(b.total) - Number(a.total))
        .slice(0, 3);
      if (!known.length) return null;
      return known.map((row) => {
        const count = Number(row.total);
        const image = IMAGERY[row.event_key];
        return count === 1
          ? `Bir kez ${image}.`
          : `${count} kez ${image}; ${pick(rng, ['sayan olmadı', 'kimse şaşırmadı', 'arşiv not aldı', 'sesi hâlâ duyuluyor'])}.`;
      });
    };

    const composeDream = (dateKey, statsRows) => {
      const rng = mulberry32(seedOf(dateKey));
      const lines = [pick(rng, OPENERS)];
      const woven = weaveStats(rng, statsRows);
      if (woven) {
        lines.push(...woven);
      } else {
        lines.push('Dün geceden pek bir şey kalmamış, rüya soluk ama görülmüş.');
        lines.push(pick(rng, TEXTURES));
      }
      lines.push(pick(rng, TEXTURES));
      lines.push(pick(rng, CLOSERS));
      return lines;
    };

    // Kalinti: yedi gun onceki ruyanin seed-only hali, deterministik asinmis.
    const erode = (dateKey, lines) => {
      const rng = mulberry32(seedOf(`${dateKey}#erode`));
      return lines.map((line) => line
        .split(' ')
        .map((word) => (word.length > 3 && rng() < 0.22 ? '▒'.repeat(Math.min(word.length, 6)) : word))
        .join(' '));
    };

    const relic = () => {
      const dateKey = dayOffset(-7);
      const lines = erode(dateKey, composeDream(dateKey, null));
      return {
        id: 'ruya-arsivi.log',
        dateKey,
        body: [
          `RÜYA ARŞİVİ // ${dateKey}`,
          '(kayıt silinmeye yüz tutmuş, sayılar okunmuyor)',
          '',
          ...lines
        ].join('\n')
      };
    };

    const dreamCommand = async () => {
      const dateKey = dayOffset(-1);
      let rows = null;
      let faded = false;
      try {
        rows = await fetchStats(dateKey);
      } catch {
        faded = true;
      }
      const lines = composeDream(dateKey, rows);
      return [
        `] RÜYA ${dateKey}`,
        '',
        ...lines.map((line) => `  ${line}`),
        '',
        faded ? '  (ziyaret sayılarına ulaşılamadı, rüya onlarsız kuruldu)' : '  (bu gece herkes aynı rüyayı görüyor)',
        '  arşivi: cd ruins -> cat ruya-arsivi.log',
        ']'
      ].join('\n');
    };

    return Object.freeze({ dreamCommand, relic, composeDream });
  }

  root.createDreams = createDreams;
})();
