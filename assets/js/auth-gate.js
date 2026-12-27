(function() {
  'use strict';

  const script = document.currentScript;
  // Girissiz onur hatti: data-auth-mode="open" olan sayfa giris istemez.
  // Dusunmeyi gosteren hicbir sey duvarin arkasinda durmaz; giris yalnizca
  // KALICILIGI acar (oneri kaydi, oturum gecmisi, dashboard izi).
  const openMode = script?.dataset.authMode === 'open';
  const item = {
    key: script?.dataset.itemKey || document.body?.dataset.itemKey || location.pathname.replace(/^\//, '') || 'convivium',
    type: script?.dataset.itemType === 'game' ? 'game' : 'app',
    title: script?.dataset.itemTitle || document.title.replace(/\s*\|\s*Convivium\s*$/i, '') || 'Convivium'
  };
  const startedAt = Date.now();
  let sessionChecked = false;
  let sessionUser = null;
  let lastSessionWrite = 0;

  // Oturum hazir sinyali: acik sayfalar "kayit teklif edeyim mi?" diye
  // buna bakar. Ilk kontrol bitince BIR KEZ cozulur (session ya da null);
  // ayni anda window'a 'convivium:auth' olayi da atilir. Gec gelen kod
  // olayi kacirabilir, bu yuzden ready tercih edilmeli.
  let resolveReady;
  const ready = new Promise((resolve) => { resolveReady = resolve; });
  function announce(session) {
    resolveReady(session || null);
    try {
      window.dispatchEvent(new CustomEvent('convivium:auth', {
        detail: { session: session || null, user: session?.user || null, open: openMode }
      }));
    } catch (error) {
      // CustomEvent yoksa ready yine calisir.
    }
  }

  function lockPage() {
    document.documentElement.classList.add('auth-locking');
    if (!document.getElementById('auth-lock-style')) {
      const style = document.createElement('style');
      style.id = 'auth-lock-style';
      style.textContent = [
        'html.auth-locking body>*:not(#auth-required-gate){visibility:hidden!important;pointer-events:none!important}',
        'html.auth-locking #auth-required-gate{visibility:visible!important;pointer-events:auto!important}'
      ].join('');
      document.head.appendChild(style);
    }
  }

  function unlockPage() {
    document.documentElement.classList.remove('auth-locking');
  }

  function loginUrl() {
    const returnTo = `${location.pathname}${location.search}${location.hash}`;
    return `/account/auth.html?returnTo=${encodeURIComponent(returnTo)}`;
  }

  function setGateMessage(message) {
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', () => setGateMessage(message), { once: true });
      return;
    }

    let gate = document.getElementById('auth-required-gate');
    if (!gate) {
      gate = document.createElement('section');
      gate.id = 'auth-required-gate';
      gate.setAttribute('role', 'alert');
      gate.style.cssText = [
        'position:fixed',
        'inset:0',
        'z-index:2147483647',
        'display:grid',
        'place-items:center',
        'padding:24px',
        'background:rgba(0,0,0,0.94)',
        'color:#9fffb5',
        'font:16px/1.5 ui-monospace,Consolas,monospace',
        'text-align:center'
      ].join(';');
      document.body.appendChild(gate);
    }

    document.body.style.visibility = 'visible';
    document.body.style.pointerEvents = 'auto';
    // Mesaj hata metninden gelebilir: innerHTML degil textContent.
    const card = document.createElement('div');
    card.style.cssText = 'max-width:520px;border:1px solid #00ff00;padding:22px;background:#050505;box-shadow:0 0 18px rgba(0,255,0,.22)';
    const title = document.createElement('strong');
    title.style.cssText = 'display:block;color:#00ff00;font-size:1.1rem;margin-bottom:8px';
    title.textContent = 'Buraya girmek için üye olman gerekiyor';
    const text = document.createElement('p');
    text.style.cssText = 'margin:0 0 16px';
    text.textContent = message;
    const link = document.createElement('a');
    link.href = loginUrl();
    link.style.cssText = 'color:#000;background:#00ff00;padding:10px 14px;text-decoration:none;font-weight:700';
    link.textContent = 'Giriş Yap';
    card.append(title, text, link);
    gate.replaceChildren(card);
  }

  async function requireSession() {
    if (!window.ConviviumBackend || !window.ConviviumBackend.isConfigured()) {
      if (openMode) {
        // Backend yoksa acik sayfa yine calisir; yalniz kayit yapilmaz.
        sessionChecked = true;
        return null;
      }
      setGateMessage('Üyelik sistemi henüz ayarlanmamış, bu yüzden bu bölüm açılamıyor.');
      return null;
    }

    try {
      const session = await window.ConviviumBackend.getSession();
      sessionChecked = true;
      sessionUser = session?.user || null;
      if (!session) {
        if (openMode) return null;
        location.replace(loginUrl());
        return null;
      }

      unlockPage();
      // Gizlilik-dostu sayac (kimliksiz; oturum basina 1; tablo yoksa no-op).
      if (item.type === 'game') window.ConviviumBackend?.recordSiteEvent?.('game.start', item.key);
      if (document.body) {
        document.body.classList.add('auth-granted');
        document.body.dataset.authUser = session.user.email || session.user.id;
      } else {
        document.addEventListener('DOMContentLoaded', () => {
          document.body.classList.add('auth-granted');
          document.body.dataset.authUser = session.user.email || session.user.id;
        }, { once: true });
      }
      return session;
    } catch (error) {
      if (openMode) {
        sessionChecked = true;
        return null;
      }
      setGateMessage(error.message || 'Giriş yapıp yapmadığına bakamadık. Sayfayı yenileyip tekrar dene.');
      return null;
    }
  }

  async function recordSession(force = false) {
    if (!sessionChecked || !sessionUser || !window.ConviviumBackend?.saveAppSession) return;

    const now = Date.now();
    const duration = Math.max(0, Math.floor((now - startedAt) / 1000));
    if (!force && duration - lastSessionWrite < 20) return;
    lastSessionWrite = duration;

    try {
      await window.ConviviumBackend.saveAppSession({
        item_key: item.key,
        item_type: item.type,
        item_title: item.title,
        duration_seconds: duration,
        meta: { path: location.pathname }
      });
    } catch (error) {
      console.warn('[Convivium] Activity session could not be saved.', error);
    }
  }

  async function recordRecommendation(payload) {
    if (!window.ConviviumBackend?.saveAppRecommendation) return;
    try {
      return await window.ConviviumBackend.saveAppRecommendation({
        app_key: payload.app_key || item.key,
        app_title: payload.app_title || item.title,
        recommendation_title: payload.recommendation_title || payload.title,
        recommendation_summary: payload.recommendation_summary || payload.summary,
        recommendation_meta: payload.recommendation_meta || payload.meta || {}
      });
    } catch (error) {
      console.warn('[Convivium] Recommendation could not be saved.', error);
      return null;
    }
  }

  async function recordGameScore(payload) {
    if (!window.ConviviumBackend?.saveGameScore) return;
    // Girissiz oyun normaldir: oturum yoksa sunucuya gidip hata loglama.
    if (sessionChecked && !sessionUser) return;
    try {
      return await window.ConviviumBackend.saveGameScore({
        game_key: payload.game_key || item.key,
        initials: payload.initials,
        score: payload.score,
        duration_seconds: payload.duration_seconds,
        trace: payload.trace,
        best_streak: payload.best_streak
      });
    } catch (error) {
      console.warn('[Convivium] Game score could not be saved.', error);
      return null;
    }
  }

  window.ConviviumActivity = {
    item,
    requireSession,
    recordSession,
    recordRecommendation,
    recordGameScore,
    // Promise<session|null>: ilk oturum kontrolu bitince cozulur.
    ready,
    // Senkron bakis: kontrol bitmediyse ya da oturum yoksa null.
    getUser() {
      return sessionUser;
    },
    getElapsedSeconds() {
      return Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
    }
  };

  if (!openMode) lockPage();

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') recordSession(true);
  });
  window.addEventListener('pagehide', () => recordSession(true));
  function initGate() {
    requireSession().catch(() => null).then((session) => {
      announce(session);
      if (session) recordSession();
    });
  }

  initGate();
})();
