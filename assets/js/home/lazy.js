/**
 * Convivium - talep uzerine modul yukleyici.
 *
 * Ilk yukte gerekmeyen terminal modulleri (oyunlar, koruyucu, radyo, chat
 * guvertesi, deb) index.html'deki <template id="home-lazy-modules"> icinde
 * surumlu adresleriyle bekler. Komut ilk kosuldugunda <script> eklenir;
 * ikinci cagri ayni Promise'i doner. Adres HTML'de durdugu icin ?v= surumu
 * sync/publish akisinin icinde kalir ve Service Worker precache'i ayni
 * adresi cevrimdisi da karsilar.
 *
 * Yukleme basarisiz olursa Promise false ile cozulur (terminal cokmez;
 * komut "unavailable" der) ve sonraki denemede yeniden istenir.
 * (c) 2026 Ersin Binal - https://ersinbinal.github.io
 */
(() => {
  'use strict';

  window.ConviviumHome = window.ConviviumHome || {};

  window.ConviviumHome.createLazyLoader = ({ manifestId = 'home-lazy-modules', doc = document } = {}) => {
    const sources = new Map();
    const manifest = doc.getElementById(manifestId);
    const root = manifest?.content || manifest;
    root?.querySelectorAll?.('[data-lazy][data-src]').forEach((node) => {
      sources.set(node.getAttribute('data-lazy'), node.getAttribute('data-src'));
    });

    const pending = new Map();

    const load = (name) => {
      if (pending.has(name)) return pending.get(name);
      const src = sources.get(name);
      if (!src) {
        console.error(`[home-lazy] bilinmeyen modul: ${name}`);
        return Promise.resolve(false);
      }
      const promise = new Promise((resolve) => {
        const script = doc.createElement('script');
        script.src = src;
        script.addEventListener('load', () => resolve(true), { once: true });
        script.addEventListener('error', () => {
          pending.delete(name);
          script.remove();
          console.error(`[home-lazy] ${name} yuklenemedi: ${src}`);
          resolve(false);
        }, { once: true });
        doc.head.appendChild(script);
      });
      pending.set(name, promise);
      return promise;
    };

    return {
      load,
      has: (name) => sources.has(name),
      names: () => [...sources.keys()]
    };
  };
})();
