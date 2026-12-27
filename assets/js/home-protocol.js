(() => {
      // Acilis perdesi (#page-loader) index.html'deki satir ici betikte
      // yonetilir: oturumda bir kez, DOMContentLoaded ile kapanir.
      document.body.classList.add('js');

      const stages = [...document.querySelectorAll('.stage[id]')];
      const railLinks = [...document.querySelectorAll('.rail-link')];
      const progress = document.querySelector('.rail-progress');
      const consoleLine = document.getElementById('console-line');
      const hudAccess = document.getElementById('hud-access'), hudRank = document.getElementById('hud-rank');
      const hudRoute = document.getElementById('hud-route');
      const microOracle = document.getElementById('micro-oracle');
      const accessChip = document.getElementById('access-chip');
      const accessChipButton = document.getElementById('access-chip-button');
      const commandShell = document.getElementById('command-shell');
      const commandInput = document.getElementById('command-input');
      const commandOutput = document.getElementById('command-output'), commandStatus = document.getElementById('command-status');
      const commandClose = document.getElementById('command-close');
      const titlebarPath = document.getElementById('command-titlebar-path');
      const commandSuggestions = document.getElementById('command-suggestions');
      const commandLaunch = document.getElementById('command-launch');
      const mobileCommandButton = document.getElementById('mobile-command-button');
      const soundToggle = document.getElementById('sound-toggle');
      const lastSignal = document.getElementById('last-signal');
      const recommendedRoute = document.getElementById('recommended-route');
      const canvas = document.getElementById('signal-map');
      const context = canvas ? canvas.getContext('2d') : null;
      const signals = [
        'noise floor calibrated',
        'index nodes listening',
        'oracle channel unstable',
        'lab protocols armed',
        'hidden room partially visible'
      ];
      const oracleLines = [
        'Neyden eminsen önce ondan şüphelen.',
        'Acele edersen neden başladığını unutursun.',
        'Cevap çok parlaksa soruyu bir daha oku.',
        'Bir sistemi anlamak istiyorsan ne yaptırdığına bak.',
        'Gizli kapılar menüde yazmaz.'
      ];
      const routeNames = ['ORIGIN', 'INDEX', 'LAB', 'TRACE', 'MAP', 'ARCHIVE', 'NOTES', 'HIDDEN'];
      const levels = ['GUEST', 'READER', 'OPERATOR', 'INITIATE'];
      const stateKey = 'convivium.protocol.state';
      const offlineNodeKey = 'convivium.offline.node';
      const defaultState = () => ({
        visits: 0,
        level: 0,
        opened: [],
        unlocked: [],
        commands: 0,
        commandLog: [],
        rituals: 0,
        offlineNode: false,
        easterTrail: [],
        inventory: [],
        discovered: [],
        aliases: {},
        debBond: 0,
        shards: 0,
        lastShardDay: ''
      });
      const readState = () => {
        try {
          const parsed = JSON.parse(localStorage.getItem(stateKey) || '{}');
          return { ...defaultState(), ...(parsed && typeof parsed === 'object' ? parsed : {}) };
        } catch {
          try {
            localStorage.removeItem(stateKey);
          } catch {
            // Ignore storage cleanup failures; the UI should still boot.
          }
          return defaultState();
        }
      };
      const oracleProxyEndpoint = (
        window.CONVIVIUM_ORACLE_ENDPOINT ||
        document.querySelector('meta[name="convivium-oracle-endpoint"]')?.content ||
        ''
      ).trim();
      const oracleProxyIsRelative = oracleProxyEndpoint.startsWith('/');
      const oracleProxyIsUsable = Boolean(oracleProxyEndpoint) &&
        !(location.hostname.endsWith('github.io') && oracleProxyIsRelative);
      const routes = window.ConviviumRoutes || {};
      const route = (key, fallback = '/') => routes[key] || fallback;
      const oracleWaitLines = [
        'oracle channel opening...',
        'sorun gitti, cevap bekleniyor...',
        'oracle hâlâ düşünüyor. bağlantı duruyor...',
        'cevap parça parça geliyor...',
        'biraz uzadı ama hâlâ çalışıyor...',
        'hâlâ hatta, cevabını bekliyorum...'
      ];
      const state = readState();
      state.visits = Number.isFinite(state.visits) ? state.visits : 0;
      state.level = Number.isFinite(state.level) ? state.level : 0;
      state.commands = Number.isFinite(state.commands) ? state.commands : 0;
      state.opened = Array.isArray(state.opened) ? state.opened : [];
      state.unlocked = Array.isArray(state.unlocked) ? state.unlocked : [];
      state.commandLog = Array.isArray(state.commandLog) ? state.commandLog.slice(-30) : [];
      state.rituals = Number.isFinite(state.rituals) ? state.rituals : 0;
      state.offlineNode = Boolean(state.offlineNode);
      state.easterTrail = Array.isArray(state.easterTrail) ? state.easterTrail.slice(-4) : [];
      state.inventory = Array.isArray(state.inventory) ? [...new Set(state.inventory)] : [];
      state.discovered = Array.isArray(state.discovered) ? [...new Set(state.discovered)] : [];
      state.aliases = (state.aliases && typeof state.aliases === 'object' && !Array.isArray(state.aliases)) ? state.aliases : {};
      state.debBond = Number.isFinite(state.debBond) ? state.debBond : 0;
      state.shards = Number.isFinite(state.shards) ? Math.max(0, state.shards) : 0;
      state.lastShardDay = typeof state.lastShardDay === 'string' ? state.lastShardDay : '';
      state.visits += 1;
      if (state.visits > 1) document.body.classList.add('returning-visitor');
      // Gizlilik-dostu sayac: kimliksiz sayfa gorunumu (oturumda 1; tablo yoksa no-op).
      window.ConviviumBackend?.recordSiteEvent?.('home.view', '/');
      let signalIndex = 0;
      let audioEnabled = window.ConviviumSFX?.enabled ?? false;
      let audioContext = null; // artık ConviviumSFX yönetiyor; eski kod uyumluluğu için bırakıldı
      let commandInFlight = false;
      let commandHistoryIndex = -1;
      let activeSuggestionIndex = 0;
      let currentSuggestions = [];
      let suggestionSelectionExplicit = false;
      let commandBootTimer = null;
      let commandBooted = false;
      let commandCloseTimer = null;
      let pendingOracleQuery = '';
      let lastFocusedElement = null;
      let powerMod = null;
      let vfsMod = null;
      let worldMod = null;
      let worldActionsMod = null;
      let economyMod = null;
      let shopMod = null;
      let ruinsMod = null;
      let tortuMod = null;
      let sigilMod = null;
      let izMod = null;
      let arsivMod = null;
      let okkamMod = null;
      let filizMod = null;
      let glossaryMod = null;
      let vizMod = null;
      let dreamsMod = null;
      let netMod = null;
      let navigatorMod = null;
      let uxMod = null;
      let transcript = '';
      // Terminal oyunlari + ekran koruyucu ayri modullerde yasar
      // (assets/js/home/pipe-90.js, outrun-86.js, screen-saver.js);
      // asagida bagimliliklariyla kurulup bu tutuculara atanir.
      let pipeMod = null;
      let outrunMod = null;
      let screenSaverMod = null;
      let presenceMod = null;
      let coopGateMod = null;
      let nightModeMod = null;
      let radioMod = null;
      let chatMod = null;
      let chatDeckMod = null;
      let selectedTheme = 'green';
      let restoringUserPreferences = false;
      let pointer = { x: window.innerWidth * 0.72, y: window.innerHeight * 0.22 };
      let nodes = [];
      const authState = {
        checked: false,
        granted: false,
        label: 'INITIATE',
        user: null
      };

      const persist = () => {
        try {
          localStorage.setItem(stateKey, JSON.stringify(state));
        } catch {
          // Storage can be blocked in private/corporate browsers; keep the shell interactive.
        }
      };

      const userPreferenceKey = () => {
        const id = authState.user?.id || authState.user?.email || '';
        return authState.granted && id ? `convivium.user.${id}.preferences` : '';
      };

      const readUserPreferences = () => {
        const key = userPreferenceKey();
        if (!key) return {};
        try {
          const parsed = JSON.parse(localStorage.getItem(key) || '{}');
          return parsed && typeof parsed === 'object' ? parsed : {};
        } catch {
          return {};
        }
      };

      const writeUserPreferences = (patch = {}) => {
        const key = userPreferenceKey();
        if (!key || restoringUserPreferences) return;
        try {
          localStorage.setItem(key, JSON.stringify({
            ...readUserPreferences(),
            ...patch,
            updatedAt: new Date().toISOString()
          }));
        } catch {
          // User scoped continuity is best-effort and should never block the public UI.
        }
      };

      const currentPreferenceSnapshot = () => {
        const bugyV4 = window.BugyV4?.getState?.();
        const bugyV3 = window.BugyV3?.getState?.();
        const bugyV2 = window.BugyV2?.getState?.();
        const deb = (window.DebCompanion || window.NovaCompanion)?.getState?.();
        return {
          audioEnabled,
          theme: selectedTheme,
          virtualCwd: vfsMod?.getCwd?.() || '/',
          screenSaverActive: Boolean(screenSaverMod?.isActive()),
          powerState: powerMod?.isOff() ? 'off' : 'ready',
          bugyEngine: bugyV4?.active ? 'v4' : bugyV3?.active ? 'v3' : bugyV2?.active ? 'v2' : localStorage.getItem('convivium.bugy.engine') || 'v1',
          bugyV4Skin: bugyV4?.skin || localStorage.getItem('convivium.bugy.v4.skin') || 'clippy',
          bugyV3Skin: bugyV3?.skin || localStorage.getItem('convivium.bugy.v3.skin') || 'classic',
          bugyV2Skin: bugyV2?.skin || localStorage.getItem('convivium.bugy.v2.skin') || 'classic',
          debActive: Boolean(deb?.active),
          debDetailOpen: Boolean(deb?.detailOpen)
        };
      };

      const persistUserPreferences = (patch = {}) => {
        writeUserPreferences({ ...currentPreferenceSnapshot(), ...patch });
      };

      const localAudioPreference = () => {
        try {
          const raw = localStorage.getItem('convivium.audio.enabled');
          if (raw !== 'true' && raw !== 'false') return null;
          const updatedAt = Number(localStorage.getItem('convivium.audio.updatedAt') || '0') || 0;
          return { enabled: raw === 'true', updatedAt };
        } catch {
          return null;
        }
      };

      const applyUserPreferences = () => {
        const prefs = readUserPreferences();
        if (!Object.keys(prefs).length) {
          persistUserPreferences();
          return;
        }

        restoringUserPreferences = true;
        try {
          const localAudio = localAudioPreference();
          if (localAudio) {
            setAudioEnabled(localAudio.enabled);
          } else if (typeof prefs.audioEnabled === 'boolean') {
            setAudioEnabled(prefs.audioEnabled);
          }
          if (prefs.theme) themeCommand(prefs.theme);
          if (prefs.crt) setCrt(true);
          if (prefs.virtualCwd) vfsMod?.restoreCwd?.(prefs.virtualCwd);

          if (prefs.bugyV4Skin) {
            localStorage.setItem('convivium.bugy.v4.skin', prefs.bugyV4Skin);
            window.BugyV4?.setSkin?.(prefs.bugyV4Skin);
          }
          if (prefs.bugyV3Skin) {
            localStorage.setItem('convivium.bugy.v3.skin', prefs.bugyV3Skin);
            window.BugyV3?.setSkin?.(prefs.bugyV3Skin);
          }
          if (prefs.bugyV2Skin) {
            localStorage.setItem('convivium.bugy.v2.skin', prefs.bugyV2Skin);
            window.BugyV2?.setSkin?.(prefs.bugyV2Skin);
          }
          // Canli secim (studio/terminal en son ne yazdiysa) snapshot'tan onceliklidir;
          // boylece admin panelinde secilen bugy ana sayfada geri ezilmez.
          const engine = localStorage.getItem('convivium.bugy.engine') || prefs.bugyEngine;
          if (engine) {
            localStorage.setItem('convivium.bugy.engine', engine);
            if (engine === 'v4') {
              window.BugyV2?.deactivate?.();
              window.BugyV3?.deactivate?.();
              window.BugyV4?.activate?.();
            } else if (engine === 'v3') {
              window.BugyV4?.deactivate?.();
              window.BugyV2?.deactivate?.();
              window.BugyV3?.activate?.();
            } else if (engine === 'v2') {
              window.BugyV4?.deactivate?.();
              window.BugyV3?.deactivate?.();
              window.BugyV2?.activate?.();
            } else if (engine === 'v1') {
              window.BugyV4?.deactivate?.();
              window.BugyV3?.deactivate?.();
              window.BugyV2?.deactivate?.();
              window.Bugy?.summon?.();
            }
          }
          if (prefs.debActive) {
            lazyMod('deb', debApi).then((deb) => {
              deb?.activate?.();
              if (prefs.debDetailOpen && !deb?.getState?.().detailOpen) deb?.toggleDetail?.();
            });
          }
          if (prefs.powerState === 'off') {
            powerMod?.restoreOff();
          } else if (prefs.screenSaverActive) {
            window.setTimeout(() => lazyMod('screen-saver', makeScreenSaver).then((mod) => mod?.command()), 120);
          }
        } finally {
          restoringUserPreferences = false;
        }
      };

      const setAudioEnabled = (enabled, shouldPulse = false) => {
        audioEnabled = Boolean(enabled);
        window.ConviviumSFX?.setEnabled?.(audioEnabled, shouldPulse);
        if (soundToggle) {
          soundToggle.textContent = audioEnabled ? 'audio on' : 'audio off';
          soundToggle.setAttribute('aria-pressed', String(audioEnabled));
        }
        persistUserPreferences({ audioEnabled });
      };

      const pulse = (frequency = 220, duration = 0.045) => {
        window.ConviviumSFX?.pulse?.(frequency, duration);
      };

      const audioCue = (name, options) => {
        window.ConviviumAudio?.play?.(name, options);
      };

      const updateAccess = () => {
        const localLevel = levels[Math.min(state.level, levels.length - 1)];
        document.body.classList.toggle('access-operator', state.level >= 2);
        document.body.classList.toggle('access-initiate', state.level >= 3);
        document.body.classList.toggle('auth-granted', authState.granted);
        document.body.classList.toggle('auth-pending', !authState.checked);
        if (hudAccess) hudAccess.textContent = authState.label;
        if (hudRank) hudRank.textContent = localLevel;
        if (accessChip) accessChip.textContent = authState.label;
        if (accessChipButton) {
          accessChipButton.setAttribute('aria-label', authState.granted
            ? `Access granted: ${authState.user?.email || localLevel}`
            : 'Üyelik: giriş sayfasına git');
          accessChipButton.title = authState.granted
            ? `Giriş yapıldı: ${authState.user?.email || 'user'}`
            : 'Giriş yapmak için tıkla';
        }
      };

      const updateAllGateButtons = () => {
        document.querySelectorAll('.journey-gate').forEach(updateGateButton);
      };

      const restoreUnlockedGates = () => {
        state.unlocked?.forEach(id => {
          const gate = document.getElementById(id);
          if (gate) {
            gate.classList.add('is-unlocked');
            updateGateButton(gate);
          }
        });
        state.opened?.forEach(id => document.getElementById(id)?.classList.add('is-visited'));
      };

      const loginHref = () => `${route('auth', '/account/auth.html')}?returnTo=${encodeURIComponent(`${location.pathname}${location.hash}`)}`;

      const requestLogin = () => {
        if (consoleLine) consoleLine.textContent = 'access initiate: login required';
        if (microOracle) microOracle.textContent = 'auth gate waiting';
        pulse(160, 0.08);
        location.href = loginHref();
      };

      const requireAccess = () => {
        if (authState.granted) return true;
        requestLogin();
        return false;
      };

      const refreshAuthState = async () => {
        authState.checked = false;
        authState.granted = false;
        authState.label = 'CHECKING';
        updateAccess();

        if (!window.ConviviumBackend || !window.ConviviumBackend.isConfigured()) {
          authState.checked = true;
          authState.label = 'INITIATE';
          updateAccess();
          updateAllGateButtons();
          return;
        }

        try {
          const session = await window.ConviviumBackend.getSession();
          authState.checked = true;
          authState.granted = Boolean(session);
          authState.user = session?.user || null;
          authState.label = session ? 'GRANTED' : 'INITIATE';
          if (session) {
            award(3);
            restoreUnlockedGates();
            applyUserPreferences();
            syncWorldStateFromCloud();
            if (consoleLine) consoleLine.textContent = 'access granted';
            if (microOracle) microOracle.textContent = session.user.email || 'authenticated';
          }
        } catch (error) {
          authState.checked = true;
          authState.granted = false;
          authState.label = 'INITIATE';
          if (consoleLine) consoleLine.textContent = 'auth check failed';
        }

        updateAccess();
        updateAllGateButtons();
        renderProtocolSurfaces();
      };

      const award = (amount = 1) => {
        const previousLevel = state.level;
        state.level = Math.min(levels.length - 1, Math.max(state.level, amount));
        persist();
        updateAccess();
        if (state.level > previousLevel) audioCue('system.unlock');
      };

      // Signal Shards ekonomisi: tek para birimi. Kazanim kucuk ve seyrek;
      // bakiye localStorage'da yasar, girisliyse world_state ile buluta tasinir.
      const awardShards = (amount = 1, reason = '') => economyMod?.award?.(amount, reason);
      const spendShards = (amount) => economyMod?.spend?.(amount) ?? false;

      // --- Faz 3: kalici world state senkronu (Supabase). Tamamen defansif:
      // backend yoksa / oturum yoksa / hata olursa localStorage davranisi aynen korunur.
      let worldSyncReady = false;
      let worldSaveTimer = null;

      const scheduleWorldSave = (immediate = false) => {
        const backend = window.ConviviumBackend;
        if (!worldSyncReady || !backend?.saveWorldState) return;
        if (worldSaveTimer) window.clearTimeout(worldSaveTimer);
        const run = () => {
          worldSaveTimer = null;
          backend.saveWorldState({
            unlocked: state.unlocked,
            inventory: state.inventory,
            discovered: state.discovered,
            level: state.level,
            shards: state.shards
          }).catch(() => { /* sessiz: bulut yazimi basarisizsa local state gecerli kalir */ });
        };
        if (immediate) run();
        else worldSaveTimer = window.setTimeout(run, 1500);
      };

      const syncWorldStateFromCloud = async () => {
        const backend = window.ConviviumBackend;
        if (!backend?.fetchWorldState) return;
        try {
          const remote = await backend.fetchWorldState();
          if (remote) {
            // Union merge: hicbir ilerleme kaybolmaz (local + bulut birlesir).
            state.unlocked = [...new Set([...(state.unlocked || []), ...(remote.unlocked || [])])];
            state.inventory = [...new Set([...(state.inventory || []), ...(remote.inventory || [])])];
            state.discovered = [...new Set([...(state.discovered || []), ...(remote.discovered || [])])];
            state.level = Math.max(Number(state.level) || 0, Number(remote.level) || 0);
            economyMod?.mergeRemoteBalance?.(remote.shards);
            persist();
            updateAccess();
            renderProtocolSurfaces();
          }
          worldSyncReady = true;
          scheduleWorldSave(true); // birlesik durumu buluta geri yaz.
        } catch {
          worldSyncReady = false; // sessiz fallback.
        }
      };

      economyMod = (() => {
        const createEconomy = window.ConviviumHome?.createEconomy;
        if (typeof createEconomy !== 'function') {
          console.error('[home-protocol] Economy module unavailable');
          return null;
        }
        try {
          return createEconomy({
            getBalance: () => state.shards,
            setBalance: (balance) => { state.shards = balance; },
            persist,
            scheduleWorldSave,
            playCoinAudio: () => audioCue('game.coin'),
            setStatus: (message) => {
              if (consoleLine) consoleLine.textContent = message;
            }
          });
        } catch (error) {
          console.error('[home-protocol] Economy module failed', error);
          return null;
        }
      })();

      const routeSuggestions = {
        0: 'Trace -> Oracle -> Dossier',
        1: 'Lab -> Map -> Archive',
        2: 'Dashboard -> Notes -> Ritual',
        3: 'Dossier -> Oracle -> Map',
        4: 'Archive -> Hidden -> Manifest',
        5: 'Notes -> Random -> Command',
        6: 'Signal -> Oracle -> Manifest',
        7: 'Universe-2 -> Offline Node'
      };

      const updateOsSnapshot = (step = 0, signal = '') => {
        if (lastSignal && signal) lastSignal.textContent = signal.replace(/^signal:\s*/i, '').slice(0, 34);
        if (recommendedRoute) recommendedRoute.textContent = routeSuggestions[Number(step)] || routeSuggestions[0];
      };

      const setActiveStep = (step) => {
        railLinks.forEach(link => {
          const active = link.dataset.step === String(step);
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'step');
          else link.removeAttribute('aria-current');
        });

        if (progress) {
          const max = Math.max(railLinks.length - 1, 1);
          progress.style.setProperty('--rail-progress', `${(Number(step) / max) * 100}%`);
        }

        if (hudRoute) hudRoute.textContent = routeNames[Number(step)] || 'ROUTE';
        updateOsSnapshot(step);
        if (Number(step) > state.level) award(Number(step));
      };

      const renderProtocolSurfaces = () => {
        const opened = new Set(['origin', ...(state.opened || [])]);
        const unlocked = new Set(state.unlocked || []);
        const openedOrder = ['origin', ...(state.opened || [])];
        const linked = new Set(openedOrder.slice(0, -1));
        document.querySelectorAll('[data-signal-node]').forEach(node => {
          const id = node.dataset.signalNode;
          const visible = opened.has(id) || unlocked.has(id);
          node.classList.toggle('is-visited', visible);
          node.classList.toggle('is-locked', id === 'hidden' && !unlocked.has('hidden'));
          node.classList.toggle('is-linked', linked.has(id));
          const label = node.querySelector('em');
          if (label && visible) label.textContent = id === 'hidden' && !unlocked.has('hidden') ? 'seen' : 'online';
        });
      };

      const updateGateButton = (gate) => uxMod?.syncGate(gate);
      const unlockGate = (gate, open = true) => {
        if (!gate) return;
        gate.classList.add('is-unlocked', 'is-visited');
        gate.classList.toggle('is-open', open);
        state.unlocked = [...new Set([...(state.unlocked || []), gate.id])];
        state.opened = [...new Set([...(state.opened || []), gate.id])];
        if ((state.unlocked || []).length >= 3) award(3);
        else award(Math.max(state.level, 1));
        persist();
        renderProtocolSurfaces();
        updateGateButton(gate);
        if (consoleLine) consoleLine.textContent = `${gate.id} access granted`;
        if (microOracle) microOracle.textContent = `${gate.id}: locked surface removed`;
        pulse(open ? 330 : 180);
      };

      uxMod = window.ConviviumHome?.createUx?.({
        commandShell, commandLaunch, mobileCommandButton, commandStatus,
        isUnlocked: gate => gate?.classList.contains('is-unlocked'), onSealedGate: () => { openCommand(); printTerminal('hidden: kapı kilitli. Sırayla signal, oracle ve manifest yaz, sonra unlock hidden.'); },
        onGateToggle: gate => {
          if (!gate.classList.contains('is-unlocked')) return unlockGate(gate, true);
          const open = !gate.classList.contains('is-open');
          gate.classList.toggle('is-open', open);
          updateGateButton(gate); pulse(open ? 280 : 170);
        }
      });
      uxMod?.bindGates();
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            setActiveStep(entry.target.dataset.step || 0);
            if (entry.target.id) {
              state.opened = [...new Set([...(state.opened || []), entry.target.id])];
              persist();
              renderProtocolSurfaces();
            }
          });
        }, { threshold: 0.14, rootMargin: '-8% 0px -18% 0px' });

        document.querySelectorAll('.stage').forEach(stage => observer.observe(stage));
      } else {
        document.querySelectorAll('.stage').forEach(stage => stage.classList.add('is-visible'));
      }

      if (consoleLine) {
        // Sayfa surekli kimildamamali: 2.8 sn'lik dongu sakin bir tempoya alindi.
        // HUD'daki Oracle slotu bir DURUM alanidir; aforizma dondurmez.
        // Aforizmalar sinyal konsolunda, sinyallerle donusumlu akar.
        const consoleLines = signals.flatMap((signal, index) => [
          signal,
          oracleLines[index % oracleLines.length]
        ]);
        let consoleIndex = 0;
        const prefersCalm = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
        if (!prefersCalm) {
          window.setInterval(() => {
            consoleIndex = (consoleIndex + 1) % consoleLines.length;
            consoleLine.textContent = consoleLines[consoleIndex];
            if (consoleIndex % 2 === 0) {
              signalIndex = (consoleIndex / 2) % signals.length;
              updateOsSnapshot(state.level, signals[signalIndex]);
            }
          }, 9000);
        }
      }

      const commandBootLines = () => [
        'CONVIVIUM DOS/86 initializing...',
        'FS: index / archive / notes / map mounted read-only',
        'NET: oracle proxy on standby',
        `USER: visitor level ${levels[state.level] || levels[0]}`,
        `STAT: opened public nodes ${state.opened.length}`,
        'SEC: secrets unavailable in browser runtime',
        'OK: terminal ready'
      ];
      const commandReadyText = () => [
        `] ${state.visits > 1 ? 'Seni tanıdım. Kaldığın yerden devam edebilirsin.' : 'Convivium\'a hoş geldin.'}`,
        '  look          neredesin, buradan nereye gidilir',
        '  open dossier  yazıları aç',
        `  ${state.visits > 1 ? 'next          henüz görmediğin bir sayfaya git' : 'basla         adım adım anlatayım'}`,
        `  yardım: help · kapat: Esc    ${levels[state.level] || levels[0]} · nodes ${state.opened.length}`
      ].join('\n');
      const renderCommandBoot = () => {
        if (!commandShell || !commandOutput || commandInFlight) return;
        if (terminalTypeTimer !== null) { window.clearInterval(terminalTypeTimer); terminalTypeTimer = null; }
        window.clearInterval(commandBootTimer);
        window.clearTimeout(commandCloseTimer);
        commandShell.classList.add('is-booting');
        commandShell.classList.remove('is-closing');
        commandOutput.textContent = '';
        const lines = commandBootLines();
        let index = 0;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const writeLine = () => {
          commandOutput.textContent = lines.slice(0, index + 1).join('\n');
          index += 1;
          if (index >= lines.length) {
            window.clearInterval(commandBootTimer);
            commandBootTimer = null;
            window.setTimeout(() => {
              if (!commandShell.classList.contains('is-open') || commandInFlight) return;
              commandBooted = true;
              transcriptReset(commandReadyText());
              commandShell.classList.remove('is-booting');
              // Adresle gelindiyse cikti YENIDEN TURETILIR (link icerik tasimaz).
              const pending = currentAddress();
              if (pending) runAddress(pending);
            }, 420);
          }
        };

        if (reduceMotion) {
          commandBooted = true;
          transcriptReset(commandReadyText());
          commandShell.classList.remove('is-booting');
          const pendingReduced = currentAddress();
          if (pendingReduced) runAddress(pendingReduced);
          return;
        }

        writeLine();
        commandBootTimer = window.setInterval(writeLine, 55);
      };
      const closeCommandWithMatrix = () => {
        if (!commandShell || !commandShell.classList.contains('is-open')) return;
        if (terminalTypeTimer !== null) { window.clearInterval(terminalTypeTimer); terminalTypeTimer = null; }
        window.clearInterval(commandBootTimer);
        window.clearTimeout(commandCloseTimer);
        outrunMod?.shutdown();
        commandShell.classList.remove('is-booting');
        commandShell.classList.add('is-closing');
        clearCommandSuggestions();
        if (commandInput) commandInput.disabled = true;
        if (commandOutput) {
          commandOutput.textContent = [
            '010101 exit vector accepted',
            '101001 command memory dissolving',
            '001101 display buffer falling',
            '111000 session closed'
          ].join('\n');
        }

        commandCloseTimer = window.setTimeout(() => {
          commandShell.classList.remove('is-open', 'is-closing');
          uxMod?.syncCommandShell(false);
          if (commandInput) {
            commandInput.disabled = false;
            commandInput.value = '';
          }
          if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') lastFocusedElement.focus();
        }, 620);
      };

      const openCommand = () => {
        if (!commandShell || !commandInput) return;
        audioCue('terminal.open');
        if (!commandShell.classList.contains('is-open')) lastFocusedElement = document.activeElement;
        window.clearTimeout(commandCloseTimer);
        commandShell.classList.add('is-open');
        commandShell.classList.remove('is-closing');
        uxMod?.syncCommandShell(true);
        renderCommandSuggestions(commandInput.value);
        commandInput.focus();
        if (outrunMod?.isActive()) {
          // Surus oyununa geri don: modu ac, donguyu yeniden baslat (kapaliyken durmustu).
          outrunMod.resume();
          pulse(260);
          return;
        }
        if (outrunMod?.isOver()) {
          outrunMod.showFinale();
          pulse(260);
          return;
        }
        if (pipeMod?.isActive()) {
          pipeMod.restore();
          pulse(260);
          return;
        }
        if (!commandBooted) renderCommandBoot();
        else if (!transcript) transcriptReset(commandReadyText());
        pulse(260);
      };

      const closeCommand = () => {
        if (!commandShell) return;
        audioCue('terminal.close');
        if (terminalTypeTimer !== null) { window.clearInterval(terminalTypeTimer); terminalTypeTimer = null; }
        window.clearInterval(commandBootTimer);
        window.clearTimeout(commandCloseTimer);
        outrunMod?.stopLoop(); // surus dongusunu durdur (durum korunur, acilinca devam eder)
        commandShell.classList.remove('is-open', 'is-booting', 'is-closing');
        uxMod?.syncCommandShell(false);
        clearCommandSuggestions();
        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') lastFocusedElement.focus();
      };

      // Talep uzerine moduller (assets/js/home/lazy.js): pipe, outrun, koruyucu,
      // radyo ve deb ilk komutta yuklenir. make() varsa yeniden yuklemez.
      const lazyLoader = window.ConviviumHome?.createLazyLoader?.() || null;
      if (!lazyLoader) console.error('[home-protocol] Lazy loader unavailable');
      const lazyMod = async (name, make) => make() || ((await lazyLoader?.load(name)) ? make() : null);
      const debApi = () => window.DebCompanion || window.NovaCompanion || null;
      // deb kendini localStorage'dan geri getirir; acik birakildiysa hemen yukle.
      try { if (localStorage.getItem('convivium.deb.active') === '1' || localStorage.getItem('convivium.nova.active') === '1') lazyMod('deb', debApi); } catch { /* depolama kapali */ }

      // Guc katmani (assets/js/home/power.js): shutdown / restart / boot ekrani.
      powerMod = window.ConviviumHome?.createPower?.({
        pulse,
        isAudioEnabled: () => audioEnabled,
        closeCommand,
        setCommandBusy: (busy) => setCommandBusy(busy),
        persistUserPreferences,
        clearCommandTimers: () => {
          window.clearTimeout(commandCloseTimer);
          window.clearInterval(commandBootTimer);
        },
        getLastFocused: () => lastFocusedElement,
        mobileCommandButton
      }) || null;
      if (!powerMod) console.error('[home-protocol] Power module unavailable');

      // Ekran koruyucu modulu (assets/js/home/screen-saver.js, tembel)
      const makeScreenSaver = () => screenSaverMod || (screenSaverMod = window.ConviviumHome?.createScreenSaver?.({
        pulse,
        persistUserPreferences,
        closeCommand,
        mobileCommandButton,
        getLastFocused: () => lastFocusedElement,
        setLastFocused: (el) => { lastFocusedElement = el; },
        // Ortak ekran koruyucu: presence gezginleri galakside uydu olur.
        getWanderers: () => presenceMod?.list?.() || []
      }) || null);

      const normalizeCommand = (value) => value
        .toLocaleLowerCase('tr-TR')
        .trim()
        .replace(/ı/g, 'i')
        .replace(/ğ/g, 'g')
        .replace(/ü/g, 'u')
        .replace(/ş/g, 's')
        .replace(/ö/g, 'o')
        .replace(/ç/g, 'c')
        .replace(/^[>\/\\]+/, '')
        .replace(/[._-]+/g, ' ')
        .replace(/[^\w\s?]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      const goTo = (href) => () => {
        location.href = href;
      };

      const scrollToSection = (id, label = id) => {
        const target = document.getElementById(id);
        if (!target) return `${label} not found`;
        target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        state.opened = [...new Set([...(state.opened || []), id])];
        persist();
        renderProtocolSurfaces();
        setActiveStep(target.dataset.step || 0);
        return `${label} selected`;
      };

      const scrollToOrigin = () => {
        return scrollToSection('origin', 'origin');
      };

      const quickSignals = [
        'signal: Karar vermekte zorlanıyorsan en küçük parçasını dene, gerisi gelir.',
        'signal: Yolun açık. İyi bir adımı uzun uzun açıklaman gerekmez.',
        'signal: Bir sistemin ne dediğine değil, ne yaptığına bak.',
        'signal: harita daha tamamlanmadı, eksik yeri sen bulacaksın.',
        'signal: Hızlı olmak iyidir, doğru soruyla uğraşıyorsan.'
      ];

      const fieldNoteLines = [
        'note: Fiyat, müşteriye neyi daha fazla ertelememesi gerektiğini sessizce söyler.',
        'note: Yapay zekâ güzel yazdığı için değil, aynı kararı elli kere vermekten kurtardığı için işe yarar.',
        'note: Oyun oynarken yaptığının sonucunu hemen görürsün. Menüler bunu pek beceremez.',
        'note: Her gün aynı saatte içilen bir kahve bile insanın kafasını toplar.'
      ];

      const ritualLines = [
        'ritual: Bir projeni aç, 90 saniye bak, düzelteceğin tek bir şey yaz.',
        'ritual: Bir yazı oku, sonra anlattığı fikri bir oyun kuralı gibi anlatmayı dene.',
        'ritual: Oracle\'a bir soru sor, cevabından yalnızca bir fiil seç.',
        'ritual: Panelini aç. Sayılara değil, hâlâ vermediğin kararlara bak.',
        'ritual: Kendine bir kahve seç. Demlenirken aklından geçeni tek cümleyle yaz.'
      ];

      const quoteLines = [
        'quote: "Bir sistemi, sana yaptırdıklarından tanırsın."',
        'quote: "Menü sandığın şey bazen bir kapıdır."',
        'quote: "İyi araç, karar vermeyi kolaylaştırandır."',
        'quote: "Her şey menüde yazmak zorunda değil."'
      ];

      const randomRoutes = [
        [route('dossier', '/pages/makaleler.html'), 'dossier'],
        [route('logic', '/games/cyberpunk-logic-game.html'), 'logic'],
        [route('signal', '/games/three-body-signal.html'), 'three body signal'],
        [route('ash', '/games/ash-runner.html'), 'ash runner'],
        [route('flow', '/games/neon-river.html'), 'neon river'],
        ['/tools/bartender.html', 'bartender'],
        ['/tools/barista.html', 'barista'],
        ['/oracle/', 'oracle room'],
        ['/tools/paradox-terminal.html', 'paradox terminal'],
        ['/tools/ekol-aynasi.html', 'ekol aynasi'],
        ['/tools/demir-at.html', 'demir at terazisi'],
        [route('dart', '/tools/dart-skorbord.html'), 'dart skorbord']
      ];

      const sample = (items) => items[Math.floor(Math.random() * items.length)];

      const registerProtocolStep = (step) => {
        state.easterTrail = [...(state.easterTrail || []), step].slice(-4);
        const trail = state.easterTrail.join('>');
        const progressCount = trail.endsWith('signal>oracle>manifest') ? 3 : trail.endsWith('signal>oracle') ? 2 : trail.endsWith('signal') ? 1 : 0;
        const feedback = document.querySelector('.sealed-feedback');
        if (feedback) feedback.textContent = `Kelimeler bekleniyor · ${progressCount}/3`; persist();
      };

      const hasEasterKey = () => {
        const trail = (state.easterTrail || []).slice(-3).join('>');
        return trail === 'signal>oracle>manifest';
      };
      const readOfflineNode = () => {
        try {
          const parsed = JSON.parse(localStorage.getItem(offlineNodeKey) || '{}');
          return parsed && typeof parsed === 'object' ? parsed : {};
        } catch {
          return {};
        }
      };

      const writeOfflineNode = (patch = {}) => {
        try {
          localStorage.setItem(offlineNodeKey, JSON.stringify({
            ...readOfflineNode(),
            ...patch,
            updatedAt: new Date().toISOString()
          }));
        } catch {
          // Offline node reward is best-effort; it should never block the terminal.
        }
      };

      const blackoutCommand = () => {
        const node = readOfflineNode();
        if (!node.solved) {
          return [
            'blackout: burada teslim edilecek bir şey yok.',
            'Çevrimdışı oda yalnızca internetin gerçekten kesildiğinde açılır.',
            'yolu: hidden -> Offline Node'
          ].join('\n');
        }

        state.offlineNode = true;
        state.opened = [...new Set([...(state.opened || []), 'hidden'])];
        award(Math.max(state.level, 3));
        if (consoleLine) consoleLine.textContent = 'blackout seed recovered';
        if (microOracle) microOracle.textContent = 'incubator custody granted';
        writeOfflineNode({ claimed: true, claimedAt: node.claimedAt || new Date().toISOString() });
        // GIZLI ODUL: Offline Node'u cozen kullaniciya Bugy yaratik HAKKI verilir.
        let firstClaim = false;
        try { firstClaim = localStorage.getItem('convivium.bugy.unlocked') !== '1'; } catch { /* yok say */ }
        try { localStorage.setItem('convivium.bugy.unlocked', '1'); } catch { /* yok say */ }
        if (firstClaim) window.ConviviumBackend?.recordSiteEvent?.('offline.node.solved', '/');
        return [
          'blackout packet / recovered',
          'code: blackout.seed',
          'internet kesildi ama site kaybolmadı, hafızasındakiyle açıldı.',
          '',
          '>> BİR YARATIK KAZANDIN.',
          firstClaim ? '   Artık kendi Bugy\'ni büyütebilirsin. Gizli ödülü buldun.'
                     : '   Bu hakkı zaten kazanmıştın.',
          '   Yazılar sayfasına git (/pages/makaleler.html), yumurtan seni orada bekliyor.'
        ].join('\n');
      };

      const unlockHiddenCommand = () => {
        const ritualKeyAccepted = hasEasterKey();
        registerProtocolStep('unlock');
        if (!ritualKeyAccepted && !state.unlocked?.includes('hidden')) return 'hidden: olmadı. Sıra şöyle: signal → oracle → manifest → unlock hidden';
        const gate = document.getElementById('hidden');
        gate?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        unlockGate(gate, true);
        const feedback = gate?.querySelector('.sealed-feedback');
        if (feedback) feedback.textContent = 'Kelimeler doğru · oda açık';
        award(3);
        return 'hidden layer unlocked / ritual key accepted';
      };

      const signalCommand = () => {
        registerProtocolStep('signal');
        const line = sample(quickSignals);
        if (consoleLine) consoleLine.textContent = line.replace(/^signal: /, '');
        if (microOracle) microOracle.textContent = 'signal captured';
        return line;
      };
      // Gece frekansinda oracle daha alcak sesle konusur.
      const nightOracleLines = [
        'Bu saatte sorular cevaplardan ağır gelir.',
        'Ses buraya zor geliyor. Duyulmak istiyorsan fısılda.',
        'Gece açılan kapıyı gündüz bulamayabilirsin.',
        'Uyumak da işin parçası, atlama.',
        'Şimdi yazdığın şeyi sabah başka türlü okuyacaksın.'
      ];

      const oracleCommand = () => {
        registerProtocolStep('oracle');
        const night = Boolean(nightModeMod?.isNight?.());
        const line = sample(night ? nightOracleLines : oracleLines);
        if (microOracle) microOracle.textContent = line;
        return `oracle: ${line}`;
      };

      const oracleStatusCommand = () => [
        `oracle proxy: ${oracleProxyIsUsable ? 'configured' : 'not configured'}`,
        `endpoint: ${oracleProxyEndpoint || 'empty'}`,
        `host: ${location.hostname || 'local'}`,
        'primary ai: Cloudflare Workers AI via Worker',
        'fallback ai: Pollinations inside Worker',
        'note: GitHub Pages cannot serve /api/oracle by itself',
        'next: deploy Worker, then set convivium-oracle-endpoint to its workers.dev URL'
      ].join('\n');

      const manifestCommand = () => {
        registerProtocolStep('manifest');
        return 'manifest: kaydedildi. Devam etmek için "unlock hidden" yaz ya da "open manifest" ile dosyayı aç.';
      };

      const cluesCommand = () => {
        const trail = (state.easterTrail || []).slice(-3);
        const missing = ['signal', 'oracle', 'manifest'].filter(step => !trail.includes(step));
        return [
          'hidden clues:',
          '1/3 signal',
          '2/3 oracle',
          '3/3 manifest',
          '',
          missing.length ? `missing: ${missing.join(', ')}` : 'ritual key ready: unlock hidden'
        ].join('\n');
      };

      const whoamiCommand = () => {
        const level = levels[Math.min(state.level, levels.length - 1)];
        const auth = authState.granted ? `granted / ${authState.user?.email || 'user'}` : authState.checked ? 'guest' : 'checking';
        const unlocked = new Set(state.unlocked || []);
        const threads = (unlocked.has('/vault') ? 1 : 0) + (unlocked.has('/core') ? 1 : 0);
        const inv = state.inventory || [];
        return [
          '] WHOAMI',
          '',
          `  üye     : ${auth}`,
          `  unvan   : ${rankTitle()}   (access: ${level})`,
          `  izler   : ${threads}/2 tamam`,
          `  çanta   : ${inv.length ? inv.join(', ') : 'boş'}`,
          `  shard   : ${state.shards}`,
          `  ziyaret : ${state.visits}   komut: ${state.commands}   sayfa: ${(state.opened || []).length}`,
          ']'
        ].join('\n');
      };

      const logCommand = () => {
        const commands = (state.commandLog || []).slice(-6).map(item => `cmd/${item}`).join('\n') || 'cmd/empty';
        const opened = (state.opened || []).slice(-6).map(item => `node/${item}`).join('\n') || 'node/origin';
        return `recent commands:\n${commands}\n\nrecent nodes:\n${opened}`;
      };

      const clearCommand = () => {
        transcriptReset();
        return '';
      };

      const ritualCommand = () => {
        state.rituals += 1;
        if (state.rituals >= 2) award(Math.max(state.level, 2));
        persist();
        if (!economyMod) return `${sample(ritualLines)}\n(shard hesabı şu an yüklenemedi)`;
        awardShards(1, 'ritual');
        return `${sample(ritualLines)}\n(+1 shard)`;
      };

      const noteCommand = () => {
        scrollToSection('notes', 'field notes');
        return sample(fieldNoteLines);
      };

      const randomCommand = () => {
        const [href, label] = sample(randomRoutes);
        location.href = href;
        return `random route: ${label}`;
      };

      // --- Kabuk cekirdegi (Dalga 9a): kalici /home VFS modulu + env ---
      // Icerik textContent ile basilir; storage/ad/boyut sinirlari vfs.js'dedir.
      const ENV_KEY = 'convivium.shell.env';
      const ENV_MAX_VARS = 16;
      const envLoad = () => {
        try {
          const raw = JSON.parse(localStorage.getItem(ENV_KEY) || '{}');
          return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
        } catch { return {}; }
      };
      const envSave = (vars) => {
        try { localStorage.setItem(ENV_KEY, JSON.stringify(vars)); } catch { /* sessiz */ }
      };
      const envSet = (name, value) => {
        if (!/^[A-Za-z_]\w{0,15}$/.test(name)) return 'export: bu ad olmaz. Harfle ya da alt çizgiyle başlamalı, en çok 16 karakter olmalı.';
        const vars = envLoad();
        if (!Object.prototype.hasOwnProperty.call(vars, name) && Object.keys(vars).length >= ENV_MAX_VARS) {
          return `export: değişken sayısı sınıra geldi (${ENV_MAX_VARS}). "unset <AD>" yazıp yer aç.`;
        }
        vars[name] = String(value ?? '').slice(0, 120);
        envSave(vars);
        return `export ${name}="${vars[name]}"`;
      };
      // Tek gecisli genisletme (ic ice/tekrarli cozum yok -> dongu kurulamaz).
      const envExpand = (text) => String(text).replace(/\$\{?([A-Za-z_]\w{0,15})\}?/g, (m, name) => {
        if (name === 'CWD') return vfsMod?.getCwd?.() || '/';
        if (name === 'USER') return 'ziyaretçi';
        if (name === 'RANDOM') return String(Math.floor(Math.random() * 32768));
        if (name === 'DATE') return new Date().toLocaleDateString('tr-TR');
        if (name === 'CMDS') return String(state.commands || 0);
        const vars = envLoad();
        return Object.prototype.hasOwnProperty.call(vars, name) ? vars[name] : m;
      });

      const getVirtualCwd = () => vfsMod?.getCwd?.() || '/';
      const resolveVirtualPath = (target = '') => vfsMod?.resolvePath?.(target) || '/';
      // net'e BAGLIYKEN ls/cd/cat cihazin dosya agacinda calisir; bagli degilken
      // (netMod yok/bagli degil) normal VFS -- davranis-notr.
      const lsCommand = (target = '') => (netMod && netMod.isConnected() ? netMod.ls(target) : (vfsMod?.ls?.(target) || 'ls: virtual filesystem unavailable'));
      const cdCommand = (target = '/') => (netMod && netMod.isConnected() ? netMod.cd(target) : (vfsMod?.cd?.(target) || 'cd: virtual filesystem unavailable'));
      const catCommand = (target = '') => (netMod && netMod.isConnected() ? netMod.cat(target) : (vfsMod?.cat?.(target) || 'cat: virtual filesystem unavailable'));
      const pwdCommand = () => vfsMod?.getCwd?.() || 'pwd: virtual filesystem unavailable';
      const getWorldRoom = (path) => worldMod?.getRoom?.(path) || null;
      const currentRoom = () => worldMod?.getCurrentRoom?.() || null;
      const roomPanel = (path) => worldMod?.roomPanel?.(path) || 'world: room model unavailable';
      const lookCommand = (target = '') => worldMod?.look?.(target) || 'look: world model unavailable';
      const examineCommand = (target = '') => worldMod?.examine?.(target) || 'examine: world model unavailable';
      const currentObjective = () => worldMod?.currentObjective?.() || 'world model unavailable';
      const rankTitle = () => worldMod?.rankTitle?.() || 'GEZGIN';
      const prodosPath = (path) => worldMod?.prodosPath?.(path) || '/CONVIVIUM';
      const vfsName = (input = '') => vfsMod?.normalizeFileName?.(input) ?? null;
      const vfsRead = (name) => vfsMod?.readFile?.(name) ?? null;
      const vfsWrite = (name, content, append = false) => (
        vfsMod?.writeFile?.(name, content, append) || 'yaz: dosya sistemi yüklenemedi'
      );
      const vfsRemove = (name) => (
        vfsMod?.removeFile?.(name) || `rm: ${name || '?'}: virtual filesystem unavailable`
      );

      const treeCommand = () => [
        '/',
        '|-- routes',
        '|   |-- home',
        '|   |-- map',
        '|   |-- archive',
        '|   `-- open dossier',
        '|-- lab',
        '|   |-- run logic',
        '|   |-- run signal',
        '|   |-- run ash',
        '|   |-- run flow',
        '|   |-- pipe',
        '|   `-- outrun',
        '|-- notes',
        '|   |-- note',
        '|   |-- quote',
        '|   `-- ritual',
        '|-- system',
        '|   |-- whoami',
        '|   |-- memory',
        '|   |-- ps',
        '|   `-- power',
        '|-- home  [senin dosyaların: echo/touch/rm]',
        '`-- vault  [kilitli]'
      ].join('\n');

      const findCommand = (target = '') => {
        const query = normalizeCommand(target);
        if (!query) return 'find: usage find <term>';
        const matches = commandChoices
          .filter(choice => normalizeCommand(choice).includes(query))
          .slice(0, 12);
        return matches.length ? `find ${target}:\n${matches.map(item => `  ${item}`).join('\n')}` : `find: no command matching "${target}"`;
      };

      // --- World read model: oda registry, gorunum ve inceleme ---
      ruinsMod = (() => {
        const createRuins = window.ConviviumHome?.createRuins;
        if (typeof createRuins !== 'function') {
          console.error('[home-protocol] Ruins module unavailable');
          return null;
        }
        try {
          return createRuins({
            getDayKey: () => new Date().toISOString().slice(0, 10)
          });
        } catch (error) {
          console.error('[home-protocol] Ruins module failed', error);
          return null;
        }
      })();

      // TORTU (assets/js/home/tortu.js): sitenin kendi jeolojisi.
      // Veri build-time'da uretilir (scripts/build-tortu.js) ve TEMBEL cekilir:
      // precache'e girmez, ana sayfa ilk yukune eklenmez (D6).
      let tortuData = null;
      let tortuLoading = null;
      const loadTortu = () => {
        if (tortuData || tortuLoading) return tortuLoading;
        tortuLoading = fetch('/assets/data/tortu.json')
          .then((response) => (response.ok ? response.json() : null))
          .then((data) => { tortuData = data; return data; })
          .catch(() => null);
        return tortuLoading;
      };

      tortuMod = (() => {
        const createTortu = window.ConviviumHome?.createTortu;
        if (typeof createTortu !== 'function') {
          console.error('[home-protocol] Tortu module unavailable');
          return null;
        }
        try {
          return createTortu({
            getData: () => tortuData,
            getDayKey: () => new Date().toISOString().slice(0, 10)
          });
        } catch (error) {
          console.error('[home-protocol] Tortu module failed', error);
          return null;
        }
      })();

      // SIGIL (assets/js/home/sigil.js): adres motoru.
      // Iz tasinmaz, yeniden turetilir — adres yalnizca {tur, girdi} tasir.
      sigilMod = (() => {
        const createSigil = window.ConviviumHome?.createSigil;
        if (typeof createSigil !== 'function') {
          console.error('[home-protocol] Sigil module unavailable');
          return null;
        }
        try {
          return createSigil();
        } catch (error) {
          console.error('[home-protocol] Sigil module failed', error);
          return null;
        }
      })();

      // IZ (assets/js/home/iz.js): kararin kare kare kaydi.
      izMod = (() => {
        const createIz = window.ConviviumHome?.createIz;
        if (typeof createIz !== 'function') {
          console.error('[home-protocol] Iz module unavailable');
          return null;
        }
        try {
          return createIz();
        } catch (error) {
          console.error('[home-protocol] Iz module failed', error);
          return null;
        }
      })();

      // ARSIV (assets/js/home/arsiv.js): cevrimdisi BM25 arama.
      // Indeks build-time'da uretilir ve TEMBEL cekilir (178 KB ham / ~55 KB
      // gzip): precache'e girmez, ana sayfa ilk yukune eklenmez (D6).
      let arsivData = null;
      let arsivLoading = null;
      const loadArsiv = () => {
        if (arsivData || arsivLoading) return arsivLoading;
        arsivLoading = fetch('/assets/data/arsiv-index.json')
          .then((response) => (response.ok ? response.json() : null))
          .then((data) => { arsivData = data; return data; })
          .catch(() => null);
        return arsivLoading;
      };

      arsivMod = (() => {
        const createArsiv = window.ConviviumHome?.createArsiv;
        if (typeof createArsiv !== 'function') {
          console.error('[home-protocol] Arsiv module unavailable');
          return null;
        }
        try {
          return createArsiv({ getData: () => arsivData });
        } catch (error) {
          console.error('[home-protocol] Arsiv module failed', error);
          return null;
        }
      })();

      // OKKAM (assets/js/home/okkam.js): en kisa program duellosu.
      // Bulmaca havuzu build-time'da OLCULUR (scripts/build-okkam.js) ve
      // TEMBEL cekilir; 1 KB, precache'e girmez.
      let okkamData = null;
      let okkamLoading = null;
      const loadOkkam = () => {
        if (okkamData || okkamLoading) return okkamLoading;
        okkamLoading = fetch('/assets/data/okkam.json')
          .then((response) => (response.ok ? response.json() : null))
          .then((data) => { okkamData = data; return data; })
          .catch(() => null);
        return okkamLoading;
      };

      okkamMod = (() => {
        const createOkkam = window.ConviviumHome?.createOkkam;
        if (typeof createOkkam !== 'function') {
          console.error('[home-protocol] Okkam module unavailable');
          return null;
        }
        try {
          return createOkkam({
            getData: () => okkamData,
            getDayKey: () => new Date().toISOString().slice(0, 10)
          });
        } catch (error) {
          console.error('[home-protocol] Okkam module failed', error);
          return null;
        }
      })();

      // VIZ (assets/js/home/viz.js): sergilerin gorsel katmani.
      // Metin ciktisi DEGISMEZ — gorsel onu anlatir, yerini almaz. Butun
      // cizim ve sahne secimi modulde; burada yalniz kurulum ve tek cagri.
      vizMod = window.ConviviumHome?.createViz?.({
        canvas: document.getElementById('command-viz-canvas'),
        figure: document.getElementById('command-viz'),
        caption: document.getElementById('command-viz-cap'),
        getTortu: () => tortuData,
        prefersReducedMotion: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
      }) || null;

      // GLOSSARY (assets/js/home/glossary.js): terminalin sozlugu.
      // `whatis` ve `apropos` GERCEK unix komutlaridir ve burada ayni isi
      // yaparlar. Veri gerektirmez; hemen kurulur.
      glossaryMod = (() => {
        const createGlossary = window.ConviviumHome?.createGlossary;
        if (typeof createGlossary !== 'function') {
          console.error('[home-protocol] Glossary module unavailable');
          return null;
        }
        try {
          return createGlossary();
        } catch (error) {
          console.error('[home-protocol] Glossary module failed', error);
          return null;
        }
      })();

      // FILIZ (assets/js/home/filiz.js): sitenin atolyesi.
      // Bulmacalari SITE uretir (scripts/build-filiz.js); uretim gece CI'inda
      // kosar ve PR acar — main'e kendiliginden hicbir sey girmez (Madde 6).
      // Veri TEMBEL cekilir; precache'e girmez.
      let filizData = null;
      let filizLoading = null;
      const loadFiliz = () => {
        if (filizData || filizLoading) return filizLoading;
        filizLoading = fetch('/assets/data/filiz.json')
          .then((response) => (response.ok ? response.json() : null))
          .then((data) => { filizData = data; return data; })
          .catch(() => null);
        return filizLoading;
      };

      filizMod = (() => {
        const createFiliz = window.ConviviumHome?.createFiliz;
        if (typeof createFiliz !== 'function') {
          console.error('[home-protocol] Filiz module unavailable');
          return null;
        }
        try {
          return createFiliz({
            getData: () => filizData,
            getDayKey: () => new Date().toISOString().slice(0, 10)
          });
        } catch (error) {
          console.error('[home-protocol] Filiz module failed', error);
          return null;
        }
      })();

      // Sinyal Agi (assets/js/home/net.js): ag-kesif bulmacasi Faz 1.
      // getOnlineHandles lazy -> presenceMod runtime'da (nmap aninda) hazir olur.
      netMod = (() => {
        const createNet = window.ConviviumHome?.createNet;
        if (typeof createNet !== 'function') {
          console.error('[home-protocol] Net module unavailable');
          return null;
        }
        try {
          return createNet({
            now: () => Date.now(),
            getOnlineHandles: () => (presenceMod?.list?.() || []).map((entry) => entry && entry.tag).filter(Boolean),
            triggerDownload: (url, filename) => {
              try {
                const a = document.createElement('a');
                a.href = url; a.download = filename || '';
                document.body.appendChild(a); a.click(); a.remove();
              } catch { /* indirme baslatilamadi */ }
            }
          });
        } catch (error) {
          console.error('[home-protocol] Net module failed', error);
          return null;
        }
      })();

      // Ruya Gunlugu (assets/js/home/dreams.js): dunun agregat sinyalleri
      // gunun seed'iyle deterministik ruyaya dokunur; 7 gun onceki ruya
      // /ruins'e asinmis kalinti olarak dusurulur (asagida kompozisyon).
      dreamsMod = (() => {
        const createDreams = window.ConviviumHome?.createDreams;
        if (typeof createDreams !== 'function') {
          console.error('[home-protocol] Dreams module unavailable');
          return null;
        }
        try {
          return createDreams({
            fetchStats: (dateKey) => {
              const backend = window.ConviviumBackend;
              if (!backend?.fetchDreamStats || !backend.isConfigured?.()) {
                return Promise.reject(new Error('rüya kaydına ulaşılamıyor'));
              }
              return backend.fetchDreamStats(dateKey);
            },
            getDayKey: () => new Date().toISOString().slice(0, 10)
          });
        } catch (error) {
          console.error('[home-protocol] Dreams module failed', error);
          return null;
        }
      })();

      // Ruins + Ruya kompozisyonu: vfs/world ayni path'e ikinci mount'u
      // yok saydigi icin birlesik nesneler BURADA kurulur (ruins.js sabit
      // kalir; kalinti senkron uretildigi icin cevrimdisi da calisir).
      const ruinsRelic = dreamsMod?.relic?.() || null;
      const composedRuinsExtension = (() => {
        if (!ruinsMod) return null;
        if (!ruinsRelic) return ruinsMod.roomExtension;
        const base = ruinsMod.roomExtension;
        return {
          path: base.path,
          title: base.title,
          room: {
            look: `${base.room.look} Köşede silinmeye yüz tutmuş bir rüya kaydı var: ${ruinsRelic.id}. Kalıntıları 3D görmek için: hologram. Küçük buluntuların listesi için: esyalar.`,
            objects: {
              ...base.room.objects,
              ruya: `Yedi gün önceki rüyadan geriye kalanlar (${ruinsRelic.dateKey}). Oku: cat ${ruinsRelic.id}`,
              hologram: 'Kalıntıların yeşil hologramları. Aç: hologram',
              esyalar: 'Bulunmuş küçük eşyaların piksel çizimleri. Aç: esyalar'
            },
            navigation: [...base.room.navigation, `cat ${ruinsRelic.id}`, 'hologram', 'esyalar']
          }
        };
      })();
      const composedRuinsMount = (() => {
        if (!ruinsMod) return null;
        if (!ruinsRelic) return ruinsMod.vfsMount;
        const base = ruinsMod.vfsMount;
        return {
          path: base.path,
          files: [...base.files, ruinsRelic.id],
          documents: { ...base.documents, [ruinsRelic.id]: ruinsRelic.body }
        };
      })();

      worldMod = (() => {
        const createWorld = window.ConviviumHome?.createWorld;
        if (typeof createWorld !== 'function') {
          console.error('[home-protocol] World module unavailable');
          return null;
        }
        try {
          return createWorld({
            normalizeCommand,
            getCwd: getVirtualCwd,
            getInventory: () => state.inventory || [],
            getUnlocked: () => state.unlocked || [],
            getDiscovered: () => state.discovered || [],
            onDiscoverRoom: (path) => {
              if (state.discovered.includes(path)) return;
              state.discovered = [...new Set([...state.discovered, path])];
              persist();
            },
            roomExtensions: [
              ...(composedRuinsExtension ? [composedRuinsExtension] : []),
              ...(netMod ? [netMod.roomExtension] : [])
            ]
          });
        } catch (error) {
          console.error('[home-protocol] World module failed', error);
          return null;
        }
      })();

      vfsMod = (() => {
        if (!worldMod) {
          console.error('[home-protocol] VFS module disabled: world module unavailable');
          return null;
        }
        const createVfs = window.ConviviumHome?.createVfs;
        if (typeof createVfs !== 'function') {
          console.error('[home-protocol] VFS module unavailable');
          return null;
        }
        try {
          return createVfs({
            normalizeCommand,
            storage: {
              getItem: (key) => localStorage.getItem(key),
              setItem: (key, value) => localStorage.setItem(key, value)
            },
            getAudioEnabled: () => audioEnabled,
            getRoom: getWorldRoom,
            isRoomUnlocked: (path) => (state.unlocked || []).includes(path),
            onCwdChange: (path) => {
              persistUserPreferences({ virtualCwd: path });
              presenceMod?.sync();
            },
            onDiscoverRoom: (path) => {
              if (state.discovered.includes(path)) return;
              state.discovered = [...new Set([...state.discovered, path])];
              persist();
              awardShards(2, `kesif ${path}`);
            },
            renderRoom: roomPanel,
            mounts: [
              ...(composedRuinsMount ? [composedRuinsMount] : []),
              ...(netMod ? [netMod.vfsMount] : [])
            ]
          });
        } catch (error) {
          console.error('[home-protocol] VFS module failed', error);
          return null;
        }
      })();

      worldActionsMod = (() => {
        if (!worldMod || !vfsMod || !economyMod) {
          console.error('[home-protocol] World actions disabled: world/VFS/economy unavailable');
          return null;
        }
        const createWorldActions = window.ConviviumHome?.createWorldActions;
        if (typeof createWorldActions !== 'function') {
          console.error('[home-protocol] World actions module unavailable');
          return null;
        }
        try {
          return createWorldActions({
            normalizeCommand,
            resolvePath: resolveVirtualPath,
            getCurrentRoom: currentRoom,
            getRoom: getWorldRoom,
            getInventory: () => state.inventory || [],
            getUnlocked: () => state.unlocked || [],
            setInventory: (items) => { state.inventory = [...items]; },
            setUnlocked: (paths) => { state.unlocked = [...paths]; },
            appendTrail: (entry) => {
              state.easterTrail = [...(state.easterTrail || []), entry].slice(-4);
            },
            persist,
            scheduleWorldSave,
            awardAccess: award,
            refreshAccess: updateAccess,
            playUnlockAudio: () => audioCue('system.unlock'),
            awardShards,
            prodosPath,
            rankTitle,
            currentObjective
          });
        } catch (error) {
          console.error('[home-protocol] World actions module failed', error);
          return null;
        }
      })();

      const takeCommand = (target = '') => (
        worldActionsMod?.take?.(target) || 'take: world actions unavailable'
      );
      const unlockRoomCommand = (arg = '') => (
        worldActionsMod?.unlock?.(arg) || 'unlock: world actions unavailable'
      );
      const useCommand = (arg = '') => (
        worldActionsMod?.use?.(arg) || 'use: world actions unavailable'
      );

      const inventoryCommand = () => {
        const items = state.inventory || [];
        if (!items.length) return 'inventory: çantan boş. Odalarda look ve examine yazarak etrafa bak.';
        return ['inventory:', ...items.map(item => `  ${item}`)].join('\n');
      };

      // Oracle'a sorulan soruya dunya durumunu (konum + canta + seviye) baglam olarak ekler.
      const buildWorldContext = () => {
        const items = (state.inventory || []).join(', ') || 'boş';
        const levelName = levels[Math.min(state.level, levels.length - 1)];
        return `[Convivium terminali. Konum: ${getVirtualCwd()}. Çanta: ${items}. Seviye: ${levelName}.]`;
      };

      // ask/sor girdisinden saf konuyu cikarir (oracle about / hakkinda gibi sarmalari atar).
      const extractAskTopic = (raw = '') => raw
        .replace(/^\s*(oracle|deb|nova)\b/i, '')
        .replace(/^\s*(about|hakkinda|hakkında|dair|uzerine)\b/i, '')
        .replace(/\s+/g, ' ')
        .trim();

      // Gunluk sinyal (Faz 3): bulut tablosundan; yoksa deterministik lokal havuzdan.
      const dailySignalFallback = () => {
        const pool = [
          'sinyal: Bir oda seç, içindeki bir şeyi examine et. Gerisi gelir.',
          'sinyal: Hangi kapıyı açacağın çantanda ne olduğuna bağlı.',
          'sinyal: Bugün hiç girmediğin bir odaya cd et.',
          'sinyal: Serin kalan sistem uzun yaşar. pipe oyununu bitir.'
        ];
        const day = Math.floor(Date.now() / 86400000);
        return pool[day % pool.length];
      };

      const dailySignalCommand = async () => {
        const backend = window.ConviviumBackend;
        if (backend?.fetchDailySignal && backend.isConfigured?.()) {
          try {
            const row = await backend.fetchDailySignal();
            if (row?.body) return `daily ${row.signal_date}\n${row.body}`;
          } catch {
            // sessiz: lokal havuza dus.
          }
        }
        return dailySignalFallback();
      };

      // --- Gunun sinyal karti: seed=YYYY-MM-DD ile deterministik prosedurel
      // kart. Herkes ayni gun ayni karti gorur; "collect" gunde bir kez
      // koleksiyona ekler (kacan gun kacar).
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

      const CARD_GLYPHS = ['∴', '∑', 'λ', '◇', '∞', 'Ψ', 'Ω', '∆', '⌁', '✶', '☍', '⌘'];
      const CARD_TONES = ['JADE', 'CYAN', 'AMBER', 'MAGENTA', 'ICE', 'VIOLET'];
      const CARD_NOUNS = ['sabır', 'frekans', 'eşik', 'yankı', 'kıvılcım', 'harita', 'gölge', 'ışık', 'dalga', 'mühür', 'pusula', 'tohum'];
      // Belirtme eki elle yazilir: ek kurali "haritayu" gibi sonuclar veriyordu.
      const CARD_NOUNS_ACC = ['sabrı', 'frekansı', 'eşiği', 'yankıyı', 'kıvılcımı', 'haritayı', 'gölgeyi', 'ışığı', 'dalgayı', 'mührü', 'pusulayı', 'tohumu'];
      const CARD_VERBS = ['çağırır', 'büyütür', 'sakinleştirir', 'keskinleştirir', 'açar', 'taşır', 'yankılar', 'toplar'];

      const cardDateKey = () => new Date().toISOString().slice(0, 10);

      const buildDailyCard = (dateKey) => {
        const seed = [...dateKey].reduce((hash, ch) => (Math.imul(hash, 31) + ch.charCodeAt(0)) | 0, 7);
        const rng = mulberry32(seed);
        const pick = (list) => list[Math.floor(rng() * list.length)];
        const glyphs = [pick(CARD_GLYPHS), pick(CARD_GLYPHS), pick(CARD_GLYPHS)];
        const tone = pick(CARD_TONES);
        const grade = 1 + Math.floor(rng() * 9);
        const nounA = pick(CARD_NOUNS);
        let nounB = pick(CARD_NOUNS);
        if (nounB === nounA) nounB = CARD_NOUNS[(CARD_NOUNS.indexOf(nounA) + 3) % CARD_NOUNS.length];
        const verb = pick(CARD_VERBS);
        return {
          glyphs,
          code: `${tone}-${grade}`,
          text: `${nounA}, ${CARD_NOUNS_ACC[CARD_NOUNS.indexOf(nounB)]} ${verb}`
        };
      };

      const cardCommand = () => {
        const dateKey = cardDateKey();
        const card = buildDailyCard(dateKey);
        const owned = (state.inventory || []).includes(`card:${dateKey}`);
        const inner = 22;
        const line = (text = '') => `  | ${text.padEnd(inner)} |`;
        return [
          `] GÜNÜN KARTI ${dateKey}`,
          `  +${'-'.repeat(inner + 2)}+`,
          line(`${card.glyphs.join('   ')}`),
          line(),
          line(card.code),
          line(`"${card.text}"`),
          `  +${'-'.repeat(inner + 2)}+`,
          owned ? '  koleksiyonunda [x] (bakmak için: cards)' : '  topla: collect (günde 1 kart, kaçırdığın gün geri gelmez)',
          ']'
        ].join('\n');
      };

      // Kolektif Rituel (assets/js/home/ritual-pulse.js): gunun site geneli
      // collect sayisi esigi asarsa, o gun kart toplayanlara bir kez +2 shard.
      const ritualClaimKey = 'convivium.ritual.claim';
      const ritualPulseMod = (() => {
        const createRitualPulse = window.ConviviumHome?.createRitualPulse;
        if (typeof createRitualPulse !== 'function') {
          console.error('[home-protocol] ritual-pulse module unavailable');
          return null;
        }
        try {
          return createRitualPulse({
            fetchPulse: () => {
              const backend = window.ConviviumBackend;
              if (!backend?.fetchCollectPulse || !backend.isConfigured?.()) {
                return Promise.reject(new Error('günün sayısına ulaşılamıyor'));
              }
              return backend.fetchCollectPulse();
            },
            getDayKey: cardDateKey,
            ownsTodayCard: () => (state.inventory || []).includes(`card:${cardDateKey()}`),
            hasClaimed: (day) => {
              try { return localStorage.getItem(ritualClaimKey) === day; } catch { return false; }
            },
            markClaimed: (day) => {
              try { localStorage.setItem(ritualClaimKey, day); } catch { /* best-effort */ }
            },
            onBonus: (amount, reason) => awardShards(amount, reason),
            onStorm: (count) => {
              audioCue('game.power');
              pulse(640, 0.09);
              if (consoleLine) consoleLine.textContent = `günün hedefi tuttu: ${count} kişi kart topladı`;
              screenSaverMod?.pushSignal?.(`günün hedefi tuttu: ${count} kişi kart topladı`);
            }
          });
        } catch (error) {
          console.error('[home-protocol] ritual-pulse module failed', error);
          return null;
        }
      })();

      const collectCommand = async () => {
        if (!economyMod) return 'collect: shard hesabı şu an yüklenemedi';
        const dateKey = cardDateKey();
        const key = `card:${dateKey}`;
        if ((state.inventory || []).includes(key)) {
          return 'collect: bugünün kartını zaten aldın. Yarın yenisi gelecek.';
        }
        state.inventory = [...new Set([...(state.inventory || []), key])];
        persist();
        scheduleWorldSave();
        awardShards(1, 'günün kartı');
        audioCue('game.pickup');
        // Kimliksiz kolektif sayaca dus (tablo/anahtar yoksa sessiz no-op).
        window.ConviviumBackend?.recordSiteEvent?.('card.collect', '/');
        const card = buildDailyCard(dateKey);
        const base = `collect: ${card.code} kartı koleksiyonuna eklendi (+1 shard). bakmak için: cards`;
        if (!ritualPulseMod) return base;
        // recordSiteEvent async; sayaca dusmesi icin kisa bir nefes.
        await new Promise((resolve) => window.setTimeout(resolve, 400));
        const claimLines = await ritualPulseMod.maybeClaim();
        return claimLines.length ? [base, ...claimLines].join('\n') : base;
      };

      const frequencyCommand = async () => {
        if (!ritualPulseMod) return 'frekans: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.';
        return ritualPulseMod.report();
      };

      // --- finger @handle: opt-in kamusal gezgin karti -----------------------
      const fingerErrorText = (error) => {
        const msg = String(error?.message || '');
        if (/login_required|giri[sş]|jwt/i.test(msg)) return 'finger: bunun için önce giriş yap (/account/auth.html).';
        if (/does not exist|could not find|schema cache|function/i.test(msg)) return 'finger: gezgin kartları henüz açılmadı.';
        return 'finger: kart okunamadı.';
      };

      const fingerCommand = async (rawArg = '') => {
        const backend = window.ConviviumBackend;
        if (!backend?.fingerProfile || !backend.isConfigured?.()) return 'finger: gezgin kartlarına şu an ulaşılamıyor.';
        const arg = String(rawArg || '').trim();
        const norm = arg.toLowerCase();
        if (!arg) return 'finger: usage finger @handle | finger on | finger off';
        if (norm === 'on' || norm === 'off') {
          if (!authState.granted) return 'finger: kartını açıp kapatmak için önce giriş yap.';
          try {
            const enabled = await backend.setPublicProfile(norm === 'on');
            return enabled
              ? 'finger: kartını artık HERKES görebilir. (gizlemek için: finger off)'
              : 'finger: kartını gizledin.';
          } catch (error) {
            return fingerErrorText(error);
          }
        }
        try {
          const row = await backend.fingerProfile(arg);
          if (!row) return `finger: @${arg.replace(/^@/, '')} diye biri yok ya da kartı gizli. (kendi kartını açmak için: finger on)`;
          return [
            `] FINGER @${row.handle}`,
            '',
            `  gezgin   : ${row.display_name}`,
            `  üyelik   : ${row.member_since}`,
            `  shards   : ${row.shards}`,
            `  kartlar  : ${row.cards}`,
            `  açtığı oda: ${row.unlocked_rooms}`,
            ']'
          ].join('\n');
        } catch (error) {
          return fingerErrorText(error);
        }
      };

      // --- gift: arkadasa sinyal karti hediyesi ------------------------------
      const giftErrorText = (error) => {
        const msg = String(error?.message || '');
        if (/login_required|giri[sş]|jwt/i.test(msg)) return 'gift: hediye göndermek için önce giriş yap (/account/auth.html).';
        if (/card_invalid/i.test(msg)) return 'gift: kartı card:YYYY-MM-DD diye yazman gerekiyor. (kartların: cards)';
        if (/target_invalid/i.test(msg)) return 'gift: öyle bir gezgin yok. Kendine de hediye gönderemezsin.';
        if (/not_friends/i.test(msg)) return 'gift: yalnızca birbirini eklemiş ve engellememiş arkadaşlar hediyeleşebilir.';
        if (/card_not_owned/i.test(msg)) return 'gift: bu kart sende yok. (kartların: cards)';
        if (/already_owned/i.test(msg)) return 'gift: bu kart onda zaten var, sende kaldı.';
        if (/does not exist|could not find|schema cache|function/i.test(msg)) return 'gift: hediyeleşme henüz açılmadı.';
        return 'gift: hediyen gönderilemedi.';
      };

      const giftCommand = async (rawArg = '') => {
        const backend = window.ConviviumBackend;
        if (!backend?.giftCard || !backend.isConfigured?.()) return 'gift: hediyeleşmeye şu an ulaşılamıyor.';
        const match = String(rawArg || '').trim().match(/^(card:\d{4}-\d{2}-\d{2})\s+@?([\w-]{3,24})$/i);
        if (!match) return 'gift: usage gift card:YYYY-MM-DD @handle  (kartların: cards)';
        const card = match[1].toLowerCase();
        const handle = match[2];
        if (!(state.inventory || []).includes(card)) {
          return 'gift: bu kart sende yok. (kartların: cards)';
        }
        try {
          await backend.giftCard(handle, card);
        } catch (error) {
          return giftErrorText(error);
        }
        // Sunucu transferi yapti; yerel envanteri da dusur ve buluta yaz
        // (union-merge kartlari geri dirilmesin diye hemen kaydet).
        state.inventory = (state.inventory || []).filter((item) => item !== card);
        persist();
        scheduleWorldSave(true);
        audioCue('game.pickup');
        return [
          `gift: ${card} kartını @${handle} adlı gezgine yolladın.`,
          'özel mesajlarınıza bir not düştü, kart artık onun koleksiyonunda.'
        ].join('\n');
      };

      const cardsCommand = () => {
        const collected = (state.inventory || [])
          .filter((item) => item.startsWith('card:'))
          .map((item) => item.slice(5))
          .sort()
          .reverse();
        if (!collected.length) return 'cards: henüz kartın yok. bugünün kartını görmek için: card, almak için: collect';
        const rows = collected.slice(0, 14).map((dateKey) => {
          const card = buildDailyCard(dateKey);
          return `  ${dateKey}  ${card.glyphs.join(' ')}  ${card.code.padEnd(10)} "${card.text}"`;
        });
        return [
          `] KARTLARIM (${collected.length})`,
          '',
          ...rows,
          collected.length > 14 ? `  ... ve ${collected.length - 14} kart daha` : '',
          ']'
        ].filter(Boolean).join('\n');
      };

      // --- Convivium Wrapped: mevcut izlerden kisisel ozet (giris gerekir).
      // Yeni tablo yok; her kaynak ayri ayri, hatada sessizce atlanir.
      const wrappedCommand = async () => {
        const backend = window.ConviviumBackend;
        if (!backend?.isConfigured?.()) return 'wrapped: raporuna şu an ulaşılamıyor.';
        if (!authState.granted) return 'wrapped: iz raporun için önce giriş yap (/account/auth.html).';
        const safe = (promise) => (promise || Promise.resolve(null)).catch(() => null);
        const [scores, sessions, oracleProfile, dartStats] = await Promise.all([
          safe(backend.fetchUserGameScores?.(30)),
          safe(backend.fetchUserAppSessions?.(40)),
          safe(backend.fetchOracleProfile?.()),
          safe(backend.fetchUserDartStats?.(12))
        ]);
        const gameRows = scores || [];
        const sessionRows = sessions || [];
        const totalMinutes = Math.round(sessionRows.reduce((sum, row) => sum + (Number(row.duration_seconds) || 0), 0) / 60);
        const best = gameRows.reduce((top, row) => (Number(row.score) || 0) > (Number(top?.score) || -1) ? row : top, null);
        const appCounts = {};
        sessionRows.forEach((row) => { appCounts[row.item_title] = (appCounts[row.item_title] || 0) + 1; });
        const topApp = Object.entries(appCounts).sort((a, b) => b[1] - a[1])[0];
        const dartWins = dartStats
          ? ['x01', 'atc', 'cricket'].reduce((sum, mode) => sum + (dartStats.byMode?.[mode]?.wins || 0), 0)
          : 0;
        if (!gameRows.length && !sessionRows.length && !dartStats?.totalMatches && !oracleProfile) {
          return 'wrapped: rapor çıkarmaya yetecek kadar iz yok. Biraz oyun oyna, oracle\'a soru sor, dart at, gerisi kendiliğinden gelir.';
        }
        const lines = [
          '] İZ RAPORU (WRAPPED)',
          '',
          `  oyun puanı      : ${gameRows.length} kayıt`
        ];
        if (best) lines.push(`  en iyi puan     : ${Number(best.score || 0).toLocaleString('tr-TR')} (${best.game_key})`);
        lines.push(`  geçirdiğin süre : ${totalMinutes} dk`);
        if (topApp) lines.push(`  favorin         : ${topApp[0]} (${topApp[1]}x)`);
        if (dartStats?.totalMatches) lines.push(`  dart            : ${dartStats.totalMatches} maç / ${dartWins} galibiyet`);
        if (oracleProfile?.reading_count) {
          lines.push(`  oracle          : ${oracleProfile.reading_count} okuma${oracleProfile.dominant_axis ? ` (ağır basan yönün: ${oracleProfile.dominant_axis})` : ''}`);
        }
        lines.push('', '  resim olarak indir: panelin -> İz Raporu (PNG)', ']');
        return lines.join('\n');
      };

      // --- Faz 4: asenkron duvar (graffiti). Okuma public; yazma sadece giris yapmis
      // kullaniciya acik. Gosterim textContent ile yapilir => XSS yapisal olarak imkansiz.
      const formatWallStamp = (iso) => {
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return '';
        return d.toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' });
      };

      // "X once" sosyal sinyal (Dalga 9): birinin yakinda burada oldugu hissi.
      const relativeTime = (iso) => {
        const t = new Date(iso).getTime();
        if (Number.isNaN(t)) return '';
        const s = Math.max(0, Math.floor((Date.now() - t) / 1000));
        if (s < 60) return 'az önce';
        const m = Math.floor(s / 60);
        if (m < 60) return `${m} dk önce`;
        const h = Math.floor(m / 60);
        if (h < 24) return `${h} saat önce`;
        return `${Math.floor(h / 24)} gün önce`;
      };

      const readWallCommand = async () => {
        const backend = window.ConviviumBackend;
        if (!backend?.fetchWallMarks || !backend.isConfigured?.()) {
          return 'wall: duvara şu an ulaşılamıyor.';
        }
        try {
          const marks = await backend.fetchWallMarks(getVirtualCwd(), 50); // presence icin genis cek
          if (!marks.length) return `wall ${getVirtualCwd()}: duvar boş. ilk izi sen bırak: "mark <mesaj>"`;
          const newest = relativeTime(marks[0].created_at);
          const shown = marks.slice(0, 8);
          const lines = shown.map((m) => `  ${formatWallStamp(m.created_at)} | ${m.body}`);
          return [
            `] DUVAR ${prodosPath(getVirtualCwd())}`,
            `  ${marks.length} iz · en yenisi: ${newest}`,
            '',
            ...lines,
            ']'
          ].join('\n');
        } catch {
          return 'wall: duvar şu an okunamıyor.';
        }
      };

      const leaveMarkCommand = async (text) => {
        const backend = window.ConviviumBackend;
        const body = (text || '').trim();
        if (!body) return 'mark: usage mark <mesaj>';
        if (!backend?.leaveWallMark || !backend.isConfigured?.()) {
          return 'mark: duvara şu an ulaşılamıyor.';
        }
        try {
          await backend.leaveWallMark({ room: getVirtualCwd(), body });
          audioCue('system.unlock');
          return `izini bıraktın: ${getVirtualCwd()}. (okumak için: wall)`;
        } catch (error) {
          const msg = String(error?.message || '');
          if (/giri[sş]/i.test(msg)) return 'mark: iz bırakmak için önce giriş yap (/account/auth.html).';
          return 'mark: izin bırakılamadı, tekrar dene.';
        }
      };

      // --- Sisedeki mesaj (bottle): asenkron rastlantisal mesajlasma.
      // Yazma islemleri Supabase RPC ile (gunluk limit sunucuda); tablo yoksa
      // ya da giris yoksa zarif metinlerle geri cekilir.
      const bottleUsage = () => [
        '] BOTTLE',
        '',
        '  bottle throw <mesaj>  denize bir şişe bırak (günde 3, üyelik gerekir)',
        '  bottle catch          denizden rastgele bir şişe al',
        '  bottle list           bıraktığın ve bulduğun şişeler',
        '',
        '  kural: şişen kimin eline geçer, bilemezsin. deniz karar verir.',
        ']'
      ].join('\n');

      const bottleErrorText = (error) => {
        const msg = String(error?.message || '');
        if (/login_required|giri[sş]|jwt|auth/i.test(msg)) return 'bottle: şişe bırakmak için önce giriş yap (/account/auth.html).';
        if (/daily_limit/i.test(msg)) return 'bottle: bugünlük şişe hakkın doldu (24 saatte 3). deniz sabırlı olanı sever.';
        if (/body_invalid/i.test(msg)) return 'bottle: mesajın 1 ile 280 karakter arasında olmalı.';
        if (/does not exist|could not find|schema cache|function/i.test(msg)) return 'bottle: şişeler henüz açılmadı. deniz sakin.';
        return 'bottle: dalga ters vurdu, olmadı. tekrar dene.';
      };

      const bottleCommand = async (rawArg = '') => {
        const backend = window.ConviviumBackend;
        if (!backend?.throwBottle || !backend.isConfigured?.()) {
          return 'bottle: denize şu an ulaşılamıyor.';
        }
        const arg = String(rawArg || '').trim();
        const sub = (arg.split(/\s+/)[0] || '').toLowerCase();
        if (!sub || sub === 'help') return bottleUsage();
        if (sub === 'throw' || sub === 'at' || sub === 'birak') {
          const body = arg.replace(/^\S+\s*/, '').trim();
          if (!body) return 'bottle: usage bottle throw <mesaj>';
          try {
            await backend.throwBottle(body);
            audioCue('system.unlock');
            return 'şişen suda. kim bulur, ne zaman bulur, kimse bilmez.';
          } catch (error) {
            return bottleErrorText(error);
          }
        }
        if (sub === 'catch' || sub === 'yakala') {
          try {
            const row = await backend.catchBottle();
            if (!row) return 'bottle: deniz şu an boş. sonra yine bak ya da ilk şişeyi sen bırak.';
            audioCue('system.unlock');
            return [
              '] BİR ŞİŞE BULDUN',
              '',
              `  ${row.body}`,
              '',
              `  bırakıldı: ${relativeTime(row.created_at)}`,
              '  (kimin bıraktığı belli değil. sen de bırakmak istersen: bottle throw <mesaj>)',
              ']'
            ].join('\n');
          } catch (error) {
            return bottleErrorText(error);
          }
        }
        if (sub === 'list' || sub === 'liste') {
          try {
            const { userId, rows } = await backend.listBottles(10);
            if (!rows.length) return 'bottle: henüz şişen yok. ilkini bırak: bottle throw <mesaj>';
            const lines = rows.map((row) => {
              const mine = row.sender_id === userId;
              const dir = mine ? '>>' : '<<';
              const stateTag = mine
                ? (row.status === 'caught' ? 'bulundu' : 'suda')
                : 'buldun';
              return `  ${dir} [${stateTag}] ${row.body.slice(0, 60)}${row.body.length > 60 ? '...' : ''}`;
            });
            return ['] SISELERIN', '', ...lines, ']'].join('\n');
          } catch (error) {
            return bottleErrorText(error);
          }
        }
        return bottleUsage();
      };

      const uptimeCommand = () => {
        const seconds = Math.floor(performance.now() / 1000);
        const minutes = Math.floor(seconds / 60);
        return [
          `uptime: ${minutes}m ${seconds % 60}s`,
          `visits: ${state.visits}`,
          `commands: ${state.commands}`,
          `level: ${levels[Math.min(state.level, levels.length - 1)]}`
        ].join('\n');
      };

      const dateCommand = () => new Date().toLocaleString('tr-TR', {
        dateStyle: 'full',
        timeStyle: 'medium'
      });

      const versionCommand = () => [
        'Convivium Terminal 0.86',
        'protocol: public-static',
        'render: browser',
        'oracle: worker-proxy optional',
        'build: local-js'
      ].join('\n');

      const memoryCommand = () => [
        'MEMORY MAP',
        '0000: public route cache',
        '0100: command history ring',
        '0200: visual overlays',
        '0300: oracle pending buffer',
        '0400: companion bus',
        'SEC : private mounts unavailable'
      ].join('\n');

      const psCommand = () => [
        'PID  STATUS   PROCESS',
        `001  ${commandShell?.classList.contains('is-open') ? 'RUN' : 'IDLE'}     command.shell`,
        `002  ${screenSaverMod?.isActive() ? 'RUN' : 'IDLE'}     screen.saver`,
        `003  ${powerMod?.isRunning() ? 'RUN' : 'IDLE'}     power.overlay`,
        `004  ${(window.DebCompanion || window.NovaCompanion)?.getState?.().active ? 'RUN' : 'IDLE'}     deb.companion`,
        `005  ${commandInFlight ? 'WAIT' : 'IDLE'}     oracle.channel`,
        `006  ${pipeMod?.isActive() ? 'RUN' : 'IDLE'}     pipe.game`,
        `007  ${presenceMod?.isActive() ? 'RUN' : 'IDLE'}     presence.net`,
        `008  ${chatMod?.isListening() ? 'RUN' : 'IDLE'}     chat.channel`
      ].join('\n');

      const themeCommand = (target = '') => {
        const theme = normalizeCommand(target);
        const colors = {
          green: ['#00ff66', '#caffd8'],
          cyan: ['#00eaff', '#d8fbff'],
          amber: ['#f5ff6b', '#fff7b0'],
          // Shop'tan acilan temalar (shop:theme-*):
          magenta: ['#ff2ea6', '#ffd8ef'],
          ice: ['#8ef4ff', '#eaffff']
        };
        const premium = { magenta: 'theme-magenta', ice: 'theme-ice' };
        const themeList = () => {
          const owned = new Set(state.inventory || []);
          const open = ['green', 'cyan', 'amber']
            .concat(Object.keys(premium).filter((key) => owned.has(`shop:${premium[key]}`)));
          return open.join('|');
        };
        if (!colors[theme]) return `theme: usage theme ${themeList()} (yenileri: shop)`;
        if (premium[theme] && !(state.inventory || []).includes(`shop:${premium[theme]}`)) {
          return `theme: ${theme} kilitli. açmak için: shop buy ${premium[theme]}`;
        }
        document.documentElement.style.setProperty('--journey-green', colors[theme][0]);
        document.documentElement.style.setProperty('--journey-cyan', colors[theme][1]);
        selectedTheme = theme;
        persistUserPreferences({ theme });
        return `theme: ${theme}`;
      };

      // CRT tarama-cizgisi gorunumu (Dalga 7): salt gorsel overlay, etkilesimi engellemez.
      const setCrt = (on) => { commandShell?.classList.toggle('is-crt', Boolean(on)); };
      const crtCommand = (target = '') => {
        const t = normalizeCommand(target);
        const on = t === 'on' || t === 'ac' ? true : t === 'off' || t === 'kapat' ? false : !commandShell?.classList.contains('is-crt');
        setCrt(on);
        persistUserPreferences({ crt: on });
        return `crt: ${on ? 'on' : 'off'}`;
      };

      const volumeCommand = (target = '') => {
        const action = normalizeCommand(target);
        if (['mute', 'off', 'kapali', 'kapat'].includes(action)) {
          setAudioEnabled(false);
          return 'audio off';
        }
        if (['on', 'up', 'ac', 'aç', 'open'].includes(action)) {
          setAudioEnabled(true, true);
          return 'audio on';
        }
        return `audio: ${audioEnabled ? 'on' : 'off'} / usage volume on|mute`;
      };

      // --- Signal Shards: bakiye + dukkan (kozmetik) ---
      const shardsCommand = () => economyMod?.summary?.() || 'shards: shard hesabı şu an yüklenemedi';

      const applyShopPurchase = (key) => {
        try {
          if (key === 'saver-drift') localStorage.setItem('convivium.saver.variant', 'drift');
          if (key === 'bugy-flag') localStorage.setItem('convivium.bugy.flag', '1');
        } catch { /* kozmetik bayrak best-effort */ }
      };

      shopMod = (() => {
        if (!economyMod) return null;
        const createShop = window.ConviviumHome?.createShop;
        if (typeof createShop !== 'function') {
          console.error('[home-protocol] Shop module unavailable');
          return null;
        }
        try {
          return createShop({
            normalizeCommand,
            getBalance: () => state.shards,
            ownsItem: (key) => (state.inventory || []).includes(`shop:${key}`),
            spendShards,
            grantItem: (key) => {
              state.inventory = [...new Set([...(state.inventory || []), `shop:${key}`])];
            },
            persist,
            scheduleWorldSave,
            applyPurchase: applyShopPurchase,
            playPickupAudio: () => audioCue('game.pickup')
          });
        } catch (error) {
          console.error('[home-protocol] Shop module failed', error);
          return null;
        }
      })();

      const shopCommand = (arg = '') => {
        if (!economyMod) return 'shop: shard hesabı şu an yüklenemedi';
        return shopMod?.command?.(arg) || 'shop: unavailable';
      };

      const scanCommand = () => {
        document.querySelectorAll('.journey-gate, .site-header').forEach((item, index) => {
          window.setTimeout(() => item.classList.add('is-visited'), index * 80);
        });
        pulse(620, 0.08);
        return 'scan: public nodes highlighted';
      };

      const nextCommand = () => {
        const unopened = stages.find(stage => !(state.opened || []).includes(stage.id) && stage.id);
        if (!unopened) return 'next: all known public nodes have been touched';
        unopened.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        return `next: ${unopened.id}`;
      };

      const tourCommand = () => {
        const ids = ['origin', 'index', 'lab', 'trace', 'map', 'archive', 'notes', 'hidden'];
        ids.forEach((id, index) => {
          window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }), index * 950);
        });
        return 'tour: route playback started';
      };

      const badgeCommand = () => {
        const badge = state.commands > 30 ? 'TERMINAL OPERATOR' : state.commands > 12 ? 'FIELD USER' : 'GUEST PILOT';
        return `badge: ${badge}\ncommands: ${state.commands}\nlevel: ${levels[Math.min(state.level, levels.length - 1)]}`;
      };

      // Terminal oyun modulleri (assets/js/home/pipe-90.js, outrun-86.js).
      // Karsilikli dislama: outrun baslarken pipe'i sifirlar (ayni is-game-mode
      // sinifini paylasirlar).
      const makePipe = () => pipeMod || (pipeMod = window.ConviviumHome?.createPipe90?.({
        commandShell,
        commandOutput,
        pulse,
        audioCue,
        normalizeCommand,
        award,
        state,
        persist,
        scheduleWorldSave,
        updateAccess
      }) || null);
      const makeOutrun = () => outrunMod || (outrunMod = window.ConviviumHome?.createOutrun86?.({
        commandShell,
        commandOutput,
        pulse,
        audioCue,
        normalizeCommand,
        resetPipe: () => pipeMod?.reset()
      }) || null);

      // Canli varlik katmani (assets/js/home/presence.js): anonim es-zamanli
      // ziyaretci izi. Supabase yoksa modul sessizce devre disi kalir.
      presenceMod = window.ConviviumHome?.createPresence?.({
        getClient: () => window.ConviviumBackend?.getClient?.() || null,
        getRoom: getVirtualCwd
      }) || null;
      presenceMod?.start();

      // Gece frekansi (assets/js/home/night-mode.js): 00:00-05:59 arasi
      // alcak kontrast palet + HUD ibaresi + gece kapisi.
      nightModeMod = window.ConviviumHome?.createNightMode?.({
        onChange: (night) => {
          if (night && consoleLine) consoleLine.textContent = 'low frequency band active';
        }
      }) || null;
      nightModeMod?.start();

      // Convivium Radio (assets/js/home/radio.js): prosedurel WebAudio ambient.
      const makeRadio = () => radioMod || (radioMod = window.ConviviumHome?.createRadio?.({
        isAudioEnabled: () => audioEnabled
      }) || null);

      // Gelen sohbet mesajini Bugy V4 balonunda soyler (o an aktifse).
      // Diger companion motorlarinin (V2/V3/klasik/Deb) konusma balonu yok;
      // bu yuzden yalniz BugyV4.say varsa calisir, aksi halde sessizce gecer.
      const CHAT_INVITE_LABELS = { crude: 'Crude Buster', dart: 'Dart' };
      const speakChatEntry = (entry) => {
        const bugy = window.BugyV4;
        if (!bugy?.say || !bugy.getState?.().active) return;
        const state = bugy.getState();
        let text = '';
        if (state.feral) {
          // Canavar modu icerikle ilgilenmez; yalniz kim yazdigini alaycı bildirir.
          text = `Hey! ${entry?.tag || 'biri'} sana mesaj attı.`;
        } else if (entry?.kind === 'invite') {
          text = `${entry.tag} seni "${CHAT_INVITE_LABELS[entry.game] || entry.game}" oynamaya çağırdı!`;
        } else if (entry?.body) {
          text = `${entry.tag} sana "${entry.body}" yazdı.`;
        }
        if (!text) return;
        bugy.say(text.length > 90 ? `${text.slice(0, 89)}…` : text);
      };

      // Canli sohbet (assets/js/home/chat.js): presence rumuzlariyla ucucu
      // terminal sohbeti. Gelen mesaj terminale duser; oyun ekrani aktifken
      // (pipe/outrun) transcript'e karismaz, konsol satirina kisa iz duser.
      chatMod = window.ConviviumHome?.createChat?.({
        getClient: () => window.ConviviumBackend?.getClient?.() || null,
        getTag: () => presenceMod?.tag?.() || 'wanderer-????',
        getRoom: getVirtualCwd,
        onMessage: (line, entry) => {
          if (consoleLine) consoleLine.textContent = line.slice(0, 48);
          screenSaverMod?.pushSignal?.(line); // koruyucuda kayan yildiz olur
          speakChatEntry(entry); // Bugy V4 aktifse mesaji balonunda soyler
          if (pipeMod?.isActive() || outrunMod?.isActive()) return;
          if (chatDeckMod?.isActive()) return; // guverte acikken akis orada
          printTerminal(line);
          audioCue('terminal.suggest');
        },
        onEvent: (entry) => { chatDeckMod?.receive?.(entry); }
      }) || null;

      // Chat guvertesi (assets/js/home/chat-deck.js): tam ekran sohbet +
      // aktif gezginler + fisilti + oyun davetleri. Yalniz EXIT ile kapanir.
      chatDeckMod = window.ConviviumHome?.createChatDeck?.({
        getChat: () => chatMod,
        getWanderers: () => presenceMod?.list?.() || [],
        getSelfTag: () => presenceMod?.tag?.() || 'wanderer-????',
        getRoom: getVirtualCwd,
        pulse
      }) || null;
      // Oturum varsa rastgele presence rumuzunu benzersiz profil handle'iyle
      // degistir. Kimlik dogrulama tamamlanana kadar ortak kanal anonim kalir.
      chatMod?.initializeSocial?.().then((profile) => {
        if (profile) presenceMod?.setIdentity?.(profile);
        chatDeckMod?.refreshSocial?.();
      }).catch(() => {});
      // Daha once kanala katilmis kullanici sayfa acilisinda sessizce
      // dinlemeye doner; sinyal cipi boylece yeni ziyarette de calisir.
      chatMod?.resume?.();

      // Co-op kapi altyapisi (assets/js/home/coop-gate.js): gizli "resonate"
      // komutu. Iki gezgin 8 sn icinde ayni kelimeyi soylerse rezonans olusur;
      // simdilik yalnizca iz birakir (kapinin kendisi sonraki fazda).
      coopGateMod = window.ConviviumHome?.createCoopGate?.({
        getClient: () => window.ConviviumBackend?.getClient?.() || null,
        getTag: () => presenceMod?.tag?.() || 'wanderer-????',
        onSync: (code) => {
          state.easterTrail = [...(state.easterTrail || []), `resonate:${code}`].slice(-4);
          persist();
          awardShards(3, 'rezonans');
          audioCue('system.unlock');
          pulse(640, 0.09);
          printTerminal([
            '',
            `>> REZONANS: "${code}". iki kişi aynı anda aynı kelimeyi yazdı.`,
            '>> kaydedildi. bir yerlerde bir kapı bunu duydu.',
            ''
          ].join('\n'));
          if (consoleLine) consoleLine.textContent = `resonance captured: ${code}`;
        }
      }) || null;

      // deb diyalogu (Dalga 6): konustukca bond artar, satirlar derinlesir.
      const debTalk = () => {
        const deb = window.DebCompanion || window.NovaCompanion;
        if (deb && !deb.getState?.().active) deb.summon?.();
        const lines = [
          'deb: ...ilk kez konuşuyoruz. ben bu terminalin içinde dolaşan küçük bir sesim.',
          'deb: yine geldin. kapıları benden önce açıyorsun, hoşuma gidiyor.',
          'deb: artık seni tanıyorum. istersen nereye gideceğini fısıldarım.',
          'deb: arkadaş sayılırız artık. (deb whisper dene)'
        ];
        state.debBond = (state.debBond || 0) + 1;
        persist();
        deb?.trigger?.('bloom');
        return lines[Math.min(state.debBond - 1, lines.length - 1)];
      };

      const debCommand = async (action = 'summon') => {
        const deb = await lazyMod('deb', debApi);
        if (!deb) return 'deb: module not ready';
        if (action === 'talk') return debTalk();
        if (action === 'whisper') {
          if ((state.debBond || 0) < 4) return 'deb: (o kadar yakın değiliz daha. biraz daha konuş: "deb talk")';
          deb.trigger?.('mirror');
          return `deb (fısıltı): ${currentObjective()}`;
        }
        if (action === 'summon') {
          deb.summon();
          return 'deb: companion online. try deb talk / deb scan / deb meteor / deb blackhole.';
        }
        if (action === 'off') {
          return deb.deactivate()
            ? 'deb: entropy dispersal started. bugy channel restored.'
            : 'deb: already offline.';
        }
        deb.trigger(action);
        return `deb: ${action} protocol started`;
      };

      const bugyCommand = () => {
        window.BugyV4?.deactivate?.();
        window.BugyV3?.deactivate?.();
        window.BugyV2?.deactivate?.();
        window.Bugy?.summon?.();
        return (window.DebCompanion || window.NovaCompanion)?.getState?.().active
          ? 'bugy: classic companion restored / deb still online'
          : 'bugy: classic companion restored';
      };

      // Gorev kutugu (Dalga 4): ilerlemeyi tek ekranda gosterir.
      const journalCommand = () => {
        const unlocked = new Set(state.unlocked || []);
        const inv = state.inventory || [];
        const mark = (cond) => (cond ? '[x]' : '[ ]');
        return [
          '] GÖREVLER',
          '',
          `  unvan: ${rankTitle()}`,
          '',
          `  ${mark(unlocked.has('/vault'))} iz-1  kasa (/vault)    -- notes: clue -> shard -> unlock vault`,
          `  ${mark(unlocked.has('/core'))} iz-2  çekirdek (/core)  -- lab: pipe bulmacasını çöz`,
          '',
          `  çanta: ${inv.length ? inv.join(', ') : 'boş'}`,
          `  > sırada: ${currentObjective()}`,
          ']'
        ].join('\n');
      };

      // --- Kabuk cekirdegi (Dalga 9b): terminal komutlari ---
      const FORTUNES = [
        'Bir sesi, durup dinleyen duyar.',
        'Kopan bağlantı bazen bir kapıdır. (bir gün internetin giderse bak)',
        'En hızlı kod, yazmadığın koddur. En iyi ekran, fark etmediğin ekrandır.',
        'Cache her şeyi hatırlar, CACHE_NAME\'i artırmayı sen unutursun.',
        'Terminalin ışığı en çok soru soranın yüzüne vurur.',
        'Neon söner, log kalır.',
        'Bütün büyük sistemler küçük bir "merhaba dünya" ile başladı.',
        'Önce çalıştır, sonra doğrusunu yap, neonu en son ekle.',
        'İyi bir hata mesajı, önce kendine dürüst olmaktır.',
        'Yolunu kaybettiysen haritayı büyüt: tree.',
        'Her gün tekrarladığın küçük bir şey, dağılan aklını toplar.',
        'Yedeğini almadığın veri, var sandığın veridir.',
        'Terminal, sorduğun soru kadar derindir.',
        'Pipe ne verirsen taşır, anlamını sen süzersin. | grep anlam'
      ];
      const fortuneCommand = () => `fortune: ${FORTUNES[Math.floor(Math.random() * FORTUNES.length)]}`;

      // cowsay: bugy'nin ASCII hali konusur. Metin textContent ile basildigi icin guvenli.
      const cowsayCommand = (text = '') => {
        const msg = (String(text).trim() || 'bana bir şey söylet: fortune | cowsay').slice(0, 120);
        const lines = [];
        for (let i = 0; i < msg.length; i += 38) lines.push(msg.slice(i, i + 38));
        const width = Math.max(...lines.map(l => l.length));
        const top = ' ' + '_'.repeat(width + 2);
        const bottom = ' ' + '-'.repeat(width + 2);
        const body = lines.map((l, i) => {
          const pad = l.padEnd(width);
          if (lines.length === 1) return `< ${pad} >`;
          if (i === 0) return `/ ${pad} \\`;
          if (i === lines.length - 1) return `\\ ${pad} /`;
          return `| ${pad} |`;
        });
        return [top, ...body, bottom,
          '     \\   [o_o]',
          '      \\  /|_|\\   *bzzt*',
          '         d   b'
        ].join('\n');
      };

      const envCommand = () => {
        const vars = envLoad();
        const entries = Object.entries(vars);
        const builtins = '  (hazır gelenler: $USER $CWD $RANDOM $DATE $CMDS)';
        if (!entries.length) return ['env: henüz değişkenin yok. örnek: export AD=neo', builtins].join('\n');
        return ['] ENV', '', ...entries.map(([k, v]) => `  ${k}=${v}`), '', builtins, ']'].join('\n');
      };
      const unsetCommand = (name = '') => {
        const key = String(name).trim();
        const vars = envLoad();
        if (!key || !Object.prototype.hasOwnProperty.call(vars, key)) return `unset: "${key || '?'}" diye bir değişken yok.`;
        delete vars[key];
        envSave(vars);
        return `unset ${key}`;
      };

      const historyCommand = () => {
        const log = state.commandLog || [];
        if (!log.length) return 'history: henüz komut yazmadın.';
        return log.map((cmd, i) => `  ${String(i + 1).padStart(3)}  ${cmd}`).join('\n')
          + '\n  ("!N" yazınca o komut, "!!" yazınca son komut tekrar çalışır)';
      };

      const whichCommand = (target = '') => {
        const key = normalizeCommand(target).split(' ')[0];
        if (!key) return 'which: usage which <komut>';
        if ((state.aliases || {})[key]) return `${key}: alias -> ${state.aliases[key]}`;
        if (COMMAND_SYNONYMS[key]) return `${key}: şu komutun kısa adı -> ${COMMAND_SYNONYMS[key]}`;
        if (commandFirstWords.has(key)) return `${key}: terminalin kendi komutu`;
        return `which: ${key}: böyle bir komut yok (yazarsan oracle'a sorulur)`;
      };

      const sudoCommand = (arg = '') => {
        const what = normalizeCommand(arg);
        if (/sandvic|sandwich/.test(what)) return 'sudo: peki. (sandviçin hazır) 🥪';
        if (!what) return 'sudo: usage sudo <komut>';
        return [
          'sudo: olmaz.',
          'burada root yok. herkes ziyaretçi, herkes eşit.',
          `(sudo'suz dene: ${what})`
        ].join('\n');
      };

      const shellGuideCommand = () => [
        '] TERMİNAL KILAVUZU',
        '',
        '  boru       : komut | filtre | filtre',
        '     örnek   : help | grep oyun',
        '     filtreler: grep [-iv] <aranan>, head [n], tail [n], wc [-l],',
        '                sort [-r], uniq, rev, nl, cowsay, tee <dosya>',
        '  dosyaya yaz: komut > dosya   (yeniden)   komut >> dosya (sonuna ekle)',
        '     örnek   : fortune > gunun-sozu.txt   /  cat gunun-sozu.txt',
        '  art arda   : komut1 && komut2   (ilki olursa ikincisi)',
        '               komut1 ;  komut2   (ilki olmasa da ikincisi)',
        '  değişkenler: export AD=neo  /  echo selam $AD  /  env  /  unset AD',
        '               hazır gelenler: $USER $CWD $RANDOM $DATE $CMDS',
        '  geçmiş     : history, !! (son komut), !N (N. komut), Ctrl+R (ara)',
        '  dosyalar   : /home altındakiler kalır: echo, touch, rm, cat, ls home',
        '  kısayollar : Ctrl+L temizle, Ctrl+U satırı sil, Ctrl+C vazgeç',
        ']'
      ].join('\n');

      // Kisisel alias/makro (Dalga 8): alias <ad> <komut> / unalias <ad> / alias (liste).
      const aliasCommand = (arg = '') => {
        const norm = normalizeCommand(arg).trim();
        if (!norm) {
          const entries = Object.entries(state.aliases || {});
          if (!entries.length) return 'alias: henüz kısayolun yok. örnek: alias l look';
          return ['] ALIAS', '', ...entries.map(([k, v]) => `  ${k} -> ${v}`), ']'].join('\n');
        }
        const sp = norm.indexOf(' ');
        if (sp === -1) return 'alias: usage alias <ad> <komut> (örnek: alias l look)';
        const name = norm.slice(0, sp).trim();
        const target = norm.slice(sp + 1).trim();
        if (!name || !target) return 'alias: usage alias <ad> <komut>';
        if (COMMAND_SYNONYMS[name]) return `alias: "${name}" zaten bir komutun kısa adı, kullanamazsın.`;
        if (name === target.split(' ')[0]) return 'alias: bir kısayol kendini çağıramaz.';
        state.aliases = { ...(state.aliases || {}), [name]: target };
        persist();
        return `kısayol eklendi: ${name} -> ${target}`;
      };
      const unaliasCommand = (arg = '') => {
        const name = normalizeCommand(arg).split(' ')[0];
        if (!name) return 'unalias: usage unalias <ad>';
        if (!(state.aliases || {})[name]) return `unalias: "${name}" diye bir kısayolun yok.`;
        const next = { ...state.aliases };
        delete next[name];
        state.aliases = next;
        persist();
        return `kısayol silindi: ${name}`;
      };

      // man <komut> (Dalga 5): bir komutun aciklamasi + esanlamlilari.
      const manCommand = (target = '') => {
        const key = normalizeCommand(target);
        if (!key) return 'man: usage man <komut> (örnek: man examine)';
        const entry = commandDefinitions.find((item) =>
          normalizeCommand(item.command) === key ||
          (item.aliases || []).some((alias) => normalizeCommand(alias) === key)
        );
        if (!entry) {
          const near = navigatorMod?.correct?.(key) || null;
          return near ? `man: "${target}" diye bir komut yok. şunu mu demek istedin? -> ${near}` : `man: "${target}" diye bir komut yok.`;
        }
        const aliases = (entry.aliases || []).slice(0, 6).join(', ');
        return [
          `] MAN ${entry.command.toUpperCase()}`,
          '',
          `  ${entry.description || '(açıklaması yok)'}`,
          aliases ? `  diğer adları: ${aliases}` : '',
          ']'
        ].filter(Boolean).join('\n');
      };

      const guideBriefCommand = (kind = 'terminal') => {
        const guides = {
          terminal: {
            title: 'TERMINAL GUIDE',
            read: 'read guide',
            lines: [
              'Burada kısaca anlatıyorum. Uzununu okumak istersen read ile başlayan komutu yaz.',
              'Nereden başlasam: help, guide, how to play, app guide, score guide',
              'Sayfalar: open dossier, open oracle, run logic, dart, dashboard',
              'Etrafa bak: look, map, archive, notes, terminal games'
            ]
          },
          games: {
            title: 'HOW TO PLAY',
            read: 'read game guide',
            lines: [
              'Kafa yoran: run logic / run signal',
              'Hızlı parmak isteyen: run ash / run ash2 / run serpent / run flow',
              'Hikâye: universe',
              'Terminalde oynanan: pipe / outrun',
              'Kararsızsan: bulmaca için run logic, hareket için run ash.'
            ]
          },
          apps: {
            title: 'APP GUIDE',
            read: 'read app guide',
            lines: [
              'Aklında bir soru varsa: open oracle',
              'İçecek bir şey için: barista / bartender / realists bar',
              'Düşünmek için: paradox / ekol',
              'Kurcalamak için: bugy studio'
            ]
          },
          shellGames: {
            title: 'TERMINAL GAMES',
            read: 'read terminal games',
            lines: [
              'pipe: boruları çevir, yerine koy, suyu akıt.',
              'outrun: yola bak, hızını koru, şeridinde kal.',
              'Yardım: pipe help / outrun help',
              'Çıkış: pipe quit / outrun quit'
            ]
          },
          score: {
            title: 'SCORE GUIDE',
            read: 'read score guide',
            lines: [
              'dart: 501, Around the Clock ve Cricket maçlarının skorunu tutar.',
              'dashboard: puanların, oynadığın süre ve profilin.',
              'access: puanını saklamak için giriş yap.',
              'history: terminalde yazdığın komutlar.'
            ]
          }
        };
        const item = guides[kind] || guides.terminal;
        return [
          `] ${item.title}`,
          '',
          ...item.lines.map(line => `  ${line}`),
          '',
          `  uzunu: ${item.read}`,
          `  İngilizcesi: ${item.read}`,
          ']'
        ].join('\n');
      };

      const routeCommandDefinitions = (() => {
        const createRouteCommands = window.ConviviumHome?.createRouteCommands;
        if (typeof createRouteCommands !== 'function') {
          console.error('[home-protocol] route command module unavailable');
          return [];
        }

        try {
          return createRouteCommands({ route, goTo, scrollToOrigin });
        } catch (error) {
          console.error('[home-protocol] route command module failed', error);
          return [];
        }
      })();

      const guideCommandDefinitions = (() => {
        const createGuideCommands = window.ConviviumHome?.createGuideCommands;
        if (typeof createGuideCommands !== 'function') {
          console.error('[home-protocol] guide command module unavailable');
          return [];
        }

        try {
          return createGuideCommands({
            route,
            goTo,
            baslaCommand: (...args) => baslaCommand(...args),
            commandHelpText: (...args) => commandHelpText(...args),
            guideBriefCommand,
            keyboardHelpText: (...args) => keyboardHelpText(...args)
          });
        } catch (error) {
          console.error('[home-protocol] guide command module failed', error);
          return [];
        }
      })();

      const commandDefinitions = [
        ...guideCommandDefinitions,
        {
          command: 'kaz',
          description: 'sitenin geçmişinden rastgele bir değişikliği çıkarır',
          aliases: ['dig', 'tortu'],
          action: () => kazCommand('')
        },
        {
          command: 'okkam',
          description: 'bir sayı dizisini üreten en kısa programı bulma yarışı',
          aliases: ['mdl', 'en kisa program'],
          action: () => okkamCommand('')
        },
        {
          command: 'whatis',
          description: 'bir terimin ne demek olduğunu ve nereden geldiğini söyler',
          aliases: ['sozluk', 'terim'],
          action: () => whatisCommand('')
        },
        {
          command: 'apropos',
          description: 'açıklamasında bu kelime geçen terimleri bulur',
          aliases: ['terim ara'],
          action: () => aproposCommand('')
        },
        {
          command: 'filiz',
          description: 'atölye: sitenin kendi ürettiği bulmacalar ve elediği adaylar',
          aliases: ['atolye', 'uretim'],
          action: () => filizCommand('')
        },
        {
          command: 'ara',
          description: 'yazılarda arar, neden bu sonucu bulduğunu da gösterir',
          aliases: ['bul', 'tara'],
          action: () => araCommand('')
        },
        {
          command: 'arsiv indeks',
          description: 'aramanın neleri taradığını gösterir',
          aliases: ['index', 'indeks'],
          action: () => arsivCommand()
        },
        {
          command: 'step',
          description: 'komutu çalıştırmaz, terminalin nasıl karar verdiğini gösterir',
          aliases: ['adim', 'gerekcesini calistir'],
          action: () => stepCommand('')
        },
        {
          command: 'iz',
          description: 'ekrandaki sonucun paylaşabileceğin bağlantısını verir',
          aliases: ['adres', 'sigil', 'permalink'],
          action: () => izCommand()
        },
        {
          command: 'tabaka',
          description: 'sitenin hangi dönemlerden geçtiğini gösterir',
          aliases: ['tabakalar', 'eras', 'katmanlar'],
          action: () => tabakaCommand()
        },
        {
          command: 'damar',
          description: 'hangi dosyaların hep birlikte değiştiğini gösterir',
          aliases: ['damarlar', 'veins'],
          action: () => damarCommand()
        },
        {
          command: 'taban',
          description: 'neredeyse her değişiklikte elden geçen ana dosyaları gösterir',
          aliases: ['bedrock'],
          action: () => tabanCommand()
        },
        {
          command: 'neden',
          description: 'terminalin o komutu sana neden önerdiğini açıklar',
          aliases: ['why', 'gerekce'],
          action: () => nedenCommand('')
        },
        {
          command: 'whoami',
          description: 'kim olduğunu, giriş yapıp yapmadığını ve gezdiklerini gösterir',
          aliases: ['id', 'me', 'status'],
          action: whoamiCommand
        },
        {
          command: 'map',
          description: 'sitenin haritasına gider',
          aliases: ['signal map', 'harita', 'atlas'],
          action: () => scrollToSection('map', 'signal map')
        },
        {
          command: 'archive',
          description: 'arşiv odasına gider',
          aliases: ['archive room', 'arsiv', 'arşiv', 'files'],
          action: () => scrollToSection('archive', 'archive room')
        },
        {
          command: 'notes',
          description: 'kısa notlara gider',
          aliases: ['field notes', 'notlar'],
          action: () => scrollToSection('notes', 'field notes')
        },
        {
          command: 'log',
          description: 'son yazdığın komutları ve gezdiğin yerleri gösterir',
          aliases: ['trace log'],
          action: logCommand
        },
        {
          command: 'history',
          description: 'yazdığın komutları numarayla listeler (!N ile tekrar çalıştır)',
          aliases: ['gecmis', 'geçmiş'],
          action: historyCommand
        },
        {
          command: 'changelog',
          description: 'siteye son eklenenleri açar',
          aliases: ['sinyaller', 'son sinyaller', 'news', 'updates', 'yenilikler'],
          action: goTo(route('changelog', '/pages/changelog.html'))
        },
        {
          command: 'shell',
          description: 'terminal kılavuzu: boru, dosyaya yazma, değişken, geçmiş',
          aliases: ['kabuk', 'pipes', 'kilavuz kabuk'],
          action: shellGuideCommand
        },
        {
          command: 'echo',
          description: 'metni yazar, $DEĞİŞKEN yerine değerini koyar, "> dosya" ile /home\'a kaydeder',
          aliases: ['yazdir', 'yazdır'],
          action: () => 'echo: usage echo <metin>  (echo selam $USER > not.txt)'
        },
        {
          command: 'env',
          description: 'tanımladığın değişkenleri listeler',
          aliases: ['printenv', 'degiskenler'],
          action: envCommand
        },
        {
          command: 'export',
          description: 'bir değişken tanımlar (export AD=değer)',
          aliases: ['set'],
          action: () => 'export: usage export AD=değer (sonra: echo $AD)'
        },
        {
          command: 'unset',
          description: 'bir değişkeni siler',
          aliases: [],
          action: () => 'unset: usage unset <AD>'
        },
        {
          command: 'touch',
          description: '/home altında boş bir dosya açar',
          aliases: [],
          action: () => 'touch: usage touch <dosya-adı>'
        },
        {
          command: 'rm',
          description: '/home altındaki bir dosyayı siler',
          aliases: ['del'],
          action: () => 'rm: usage rm <dosya-adı> (dosyaların: ls home)'
        },
        {
          command: 'which',
          description: 'bir komutun nereden geldiğini söyler',
          aliases: [],
          action: () => 'which: usage which <komut>'
        },
        {
          command: 'grep',
          description: 'yalnızca aradığın kelimenin geçtiği satırları bırakır (komut | grep kelime)',
          aliases: [],
          action: () => 'grep: bir komutun arkasına eklenir. örnek: help | grep oyun  (ayrıntısı: shell)'
        },
        {
          command: 'fortune',
          description: 'günün falı',
          aliases: ['kehanet', 'soz'],
          action: fortuneCommand
        },
        {
          command: 'cowsay',
          description: 'yazdığını ASCII bugy söyler (cowsay <metin> ya da fortune | cowsay)',
          aliases: ['bugysay'],
          action: () => cowsayCommand('')
        },
        {
          command: 'sudo',
          description: 'yetki ister (burada root yok)',
          aliases: [],
          action: () => sudoCommand('')
        },
        {
          command: 'clear',
          description: 'ekranı temizler',
          aliases: ['cls', 'reset output'],
          action: clearCommand
        },
        {
          command: 'ls',
          description: 'bulunduğun yerdekileri listeler',
          aliases: ['dir'],
          action: () => lsCommand()
        },
        {
          command: 'pwd',
          description: 'nerede olduğunu söyler',
          aliases: ['where'],
          action: pwdCommand
        },
        {
          command: 'cd',
          description: 'başka bir odaya geçer',
          aliases: ['chdir'],
          action: () => (netMod && netMod.isConnected() ? netMod.cd('/') : 'cd: usage cd routes|lab|notes|system')
        },
        {
          command: 'cat',
          description: 'bir metin dosyasını okur',
          aliases: ['type'],
          action: () => catCommand('about')
        },
        {
          command: 'tree',
          description: 'sitenin ağacını çizer',
          aliases: ['sitemap'],
          action: treeCommand
        },
        {
          command: 'find',
          description: 'komut ve sayfa arar',
          aliases: ['search'],
          action: () => 'find: usage find <term>'
        },
        {
          command: 'look',
          description: 'bulunduğun odayı anlatır, neye bakabileceğini söyler',
          aliases: ['bak', 'l', 'incele etraf'],
          action: () => lookCommand()
        },
        {
          command: 'examine',
          description: 'bir şeye yakından bakar',
          aliases: ['ex', 'incele', 'x'],
          action: () => 'examine: usage examine <nesne>'
        },
        {
          command: 'take',
          description: 'odadaki bir şeyi çantana koyar',
          aliases: ['al', 'pick', 'pick up'],
          action: () => 'take: usage take <nesne>'
        },
        {
          command: 'inventory',
          description: 'çantandakileri gösterir',
          aliases: ['inv', 'i', 'canta', 'bag'],
          action: inventoryCommand
        },
        {
          command: 'unlock',
          description: 'kilitli bir odayı doğru anahtarla açar',
          aliases: ['ac', 'muhur ac', 'open seal'],
          action: () => 'unlock: usage unlock <oda> [with <anahtar>]'
        },
        {
          command: 'use',
          description: 'çantandaki bir şeyi başka bir şeyin üstünde kullanır',
          aliases: ['kullan'],
          action: () => 'use: usage use <nesne> on <hedef>'
        },
        {
          command: 'ask',
          description: 'oracle\'a soru sorar, nerede olduğunu da bilir (deb açıksa cevabı deb verir)',
          aliases: ['sor', 'deb ask', 'nova ask'],
          action: () => 'ask: usage ask <konu> (örnek: ask vault)'
        },
        {
          command: 'uptime',
          description: 'ne kadardır burada olduğunu gösterir',
          aliases: ['runtime'],
          action: uptimeCommand
        },
        {
          command: 'date',
          description: 'bilgisayarının tarihini ve saatini gösterir',
          aliases: ['time', 'saat', 'tarih'],
          action: dateCommand
        },
        {
          command: 'version',
          description: 'terminalin sürümünü gösterir',
          aliases: ['ver'],
          action: versionCommand
        },
        {
          command: 'memory',
          description: 'uydurma bir bellek haritası gösterir',
          aliases: ['mem'],
          action: memoryCommand
        },
        {
          command: 'ps',
          description: 'şu an çalışan parçaları gösterir',
          aliases: ['processes', 'tasks'],
          action: psCommand
        },
        {
          command: 'exit',
          description: 'terminali kapatır',
          aliases: ['quit', 'close', 'kapat', 'cikis', 'çıkış'],
          action: () => {
            closeCommandWithMatrix();
            return commandOutput?.textContent;
          }
        },
        {
          command: 'shutdown',
          description: 'eski usul bir kapanış ekranı açar',
          aliases: ['shatdawn', 'shut down', 'poweroff', 'power off', 'kapan', 'kapat sistemi', 'sistemi kapat'],
          action: () => (powerMod ? powerMod.shutdown() : 'shutdown: unavailable')
        },
        {
          command: 'restart',
          description: 'eski usul yeniden başlatır',
          aliases: ['reboot', 'reset', 'warm reboot', 'yeniden baslat', 'yeniden başlat', 'tekrar baslat', 'tekrar başlat'],
          action: () => (powerMod ? powerMod.restart() : 'restart: unavailable')
        },
        {
          command: 'screen saver',
          description: 'Convivium\'un ekran koruyucusunu açar',
          aliases: ['screensaver', 'screen server', 'screen save', 'ekran koruyucu', 'koruyucu', 'idle screen'],
          action: async () => ((await lazyMod('screen-saver', makeScreenSaver)) ? screenSaverMod.command() : 'screen saver: unavailable')
        },
        {
          command: 'pipe',
          description: 'Pipe-90\'ı açar: boruları bağla, reaktörü soğut',
          aliases: ['pipes', 'pipe game', 'pipe86', 'pipe90', 'boru oyunu', 'reactor', 'reaktor', 'coolant'],
          action: async () => ((await lazyMod('pipe-90', makePipe)) ? pipeMod.command('new') : 'pipe: unavailable')
        },
        {
          command: 'outrun',
          description: "Out Run '86'yı açar: araba yarışı",
          aliases: ['out run', 'outrun86', 'ferrari', 'drive', 'surus', 'sürüş', 'sur', 'sür', 'race', 'yaris', 'yarış', 'arcade'],
          action: async () => ((await lazyMod('outrun-86', makeOutrun)) ? outrunMod.command('new') : 'outrun: unavailable')
        },
        {
          command: 'random',
          description: 'rastgele bir sayfa açar',
          aliases: ['shuffle', 'surprise', 'rastgele'],
          action: randomCommand
        },
        {
          command: 'deb',
          description: 'sana ekranda eşlik eden DEB\'i çağırır',
          aliases: ['summon deb', 'deb summon', 'deb companion', 'nova', 'summon nova', 'nova summon', 'nova companion'],
          action: () => debCommand('summon')
        },
        {
          command: 'deb talk',
          description: 'DEB ile konuşursun (konuştukça yakınlaşır)',
          aliases: ['deb konus', 'talk deb', 'nova talk', 'nova konus'],
          action: () => debCommand('talk')
        },
        {
          command: 'deb whisper',
          description: 'DEB seni yeterince tanıyorsa sırada ne olduğunu fısıldar',
          aliases: ['deb fisilti', 'nova whisper'],
          action: () => debCommand('whisper')
        },
        {
          command: 'deb scan',
          description: 'DEB açık bölümleri tarar',
          aliases: ['scan deb', 'nova scan', 'scan nova'],
          action: () => debCommand('scan')
        },
        {
          command: 'deb rift',
          description: 'DEB gezdiğin yolları birbirine katlar',
          aliases: ['rift deb', 'nova rift', 'rift nova'],
          action: () => debCommand('rift')
        },
        {
          command: 'deb bloom',
          description: 'DEB kısa notları açar',
          aliases: ['bloom deb', 'nova bloom', 'bloom nova'],
          action: () => debCommand('bloom')
        },
        {
          command: 'deb mirror',
          description: 'DEB imlecinin gölgesini taklit eder',
          aliases: ['mirror deb', 'nova mirror', 'mirror nova'],
          action: () => debCommand('mirror')
        },
        {
          command: 'deb sleep',
          description: 'DEB\'i uykuya yatırır',
          aliases: ['deb dim', 'nova sleep', 'nova dim'],
          action: () => debCommand('sleep')
        },
        {
          command: 'deb meteor',
          description: 'DEB meteor olup Bugy\'ye dalar',
          aliases: ['meteor deb', 'deb meteorit', 'deb asteroid', 'deb impact', 'deb carpis', 'deb çarpış', 'nova meteor', 'meteor nova', 'nova meteorit', 'nova asteroid', 'nova impact', 'nova carpis', 'nova çarpış'],
          action: () => debCommand('meteor')
        },
        {
          command: 'deb blackhole',
          description: 'DEB kara delik olup Bugy\'yi çeker',
          aliases: ['deb black hole', 'blackhole deb', 'deb karadelik', 'deb kara delik', 'kara delik deb', 'nova blackhole', 'nova black hole', 'blackhole nova', 'nova karadelik', 'nova kara delik', 'kara delik nova'],
          action: () => debCommand('blackhole')
        },
        {
          command: 'deb deathstar',
          description: 'DEB lazerini ateşler',
          aliases: ['deb death star', 'deb deatstar', 'deatstar deb', 'deathstar deb', 'deb laser', 'deb lazer', 'deb beam', 'nova deathstar', 'nova death star', 'nova deatstar', 'deatstar nova', 'deathstar nova', 'nova laser', 'nova lazer', 'nova beam'],
          action: () => debCommand('deathstar')
        },
        {
          command: 'deb off',
          description: 'DEB\'i kapatır',
          aliases: ['dismiss deb', 'nova off', 'dismiss nova'],
          action: () => debCommand('off')
        },
        {
          command: 'bugy',
          description: 'klasik Bugy\'ye geri döner',
          aliases: ['classic bugy', 'pet classic'],
          action: bugyCommand
        },
        {
          command: 'theme',
          description: 'terminalin rengini değiştirir',
          aliases: ['color'],
          action: () => 'theme: usage theme green|cyan|amber'
        },
        {
          command: 'crt',
          description: 'eski ekran çizgilerini açar ya da kapatır',
          aliases: ['scanlines', 'retro'],
          action: () => crtCommand('')
        },
        {
          command: 'volume',
          description: 'terminalin sesini açar ya da kapatır',
          aliases: ['audio', 'sound'],
          action: () => volumeCommand()
        },
        {
          command: 'scan',
          description: 'açık sayfaları haritada parlatır',
          aliases: ['node scan'],
          action: scanCommand
        },
        {
          command: 'nmap',
          description: 'Sinyal Ağı: çevredeki cihazları tarar (önce cd net)',
          aliases: ['netscan'],
          action: () => netMod ? netMod.scan() : 'net: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.'
        },
        {
          command: 'disconnect',
          description: 'Sinyal Ağı: bağlı olduğun cihazdan çıkar',
          aliases: ['dc'],
          action: () => netMod ? netMod.disconnect() : 'net: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.'
        },
        {
          command: 'next',
          description: 'henüz görmediğin bir sayfaya götürür',
          aliases: ['continue', 'ileri'],
          action: nextCommand
        },
        {
          command: 'tour',
          description: 'sayfayı senin yerine baştan sona gezer',
          aliases: ['walkthrough', 'site tour', 'rota turu'],
          action: tourCommand
        },
        {
          command: 'badge',
          description: 'terminal rozetini gösterir',
          aliases: ['rank', 'achievement'],
          action: badgeCommand
        },
        {
          command: 'blackout',
          description: 'çevrimdışı odadan getirdiğin paketi açar',
          aliases: ['offline node', 'blackout seed', 'return packet'],
          action: blackoutCommand
        },
        {
          command: 'signal',
          description: 'kısa bir söz söyler',
          aliases: ['ping', 'pulse'],
          action: signalCommand
        },
        {
          command: 'daily',
          description: 'bugün herkese gelen ortak sözü okur',
          aliases: ['gunluk', 'gunluk sinyal', 'today', 'gunun sinyali'],
          action: dailySignalCommand
        },
        {
          command: 'radio',
          description: 'kendi kendine çalan radyoyu açar ya da kapatır (radio next: başka istasyon)',
          aliases: ['radyo', 'fm'],
          action: async () => ((await lazyMod('radio', makeRadio)) ? radioMod.command('') : 'radio: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.')
        },
        {
          command: 'wrapped',
          description: 'iz raporun: puanların, süren, oracle ve dart (üyelik gerekir)',
          aliases: ['iz raporu', 'rapor', 'yearbook'],
          action: wrappedCommand
        },
        {
          command: 'card',
          description: 'günün kartını gösterir (bugün herkese aynı kart çıkar)',
          aliases: ['kart', 'signal card', 'gunun karti', 'daily card'],
          action: cardCommand
        },
        {
          command: 'collect',
          description: 'günün kartını koleksiyonuna ekler (günde 1)',
          aliases: ['topla', 'collect card', 'karti topla'],
          action: collectCommand
        },
        {
          command: 'frekans',
          description: 'bugün kaç kişinin kart topladığını ve ortak hedefi gösterir',
          aliases: ['frequency', 'kolektif', 'nabiz'],
          action: frequencyCommand
        },
        {
          command: 'dream',
          description: 'sitenin dün gece gördüğü rüyayı okur',
          aliases: ['ruya', 'rüya', 'dun gece', 'ruya gunlugu'],
          action: () => dreamsMod ? dreamsMod.dreamCommand() : 'dream: rüya defteri yüklenemedi.'
        },
        {
          command: 'finger',
          description: 'bir gezginin kartına bakar: finger @handle · kendi kartın: finger on|off',
          aliases: ['whois'],
          action: () => fingerCommand('')
        },
        {
          command: 'gift',
          description: 'arkadaşına kart hediye eder: gift card:YYYY-MM-DD @handle',
          aliases: ['hediye'],
          action: () => giftCommand('')
        },
        {
          command: 'cards',
          description: 'topladığın kartları listeler',
          aliases: ['kartlar', 'koleksiyon', 'collection'],
          action: cardsCommand
        },
        {
          command: 'shards',
          description: 'kaç shard\'ın olduğunu ve nasıl kazanılacağını gösterir',
          aliases: ['shard', 'bakiye', 'balance'],
          action: shardsCommand
        },
        {
          command: 'shop',
          description: 'shard\'larınla yeni renkler alacağın dükkân',
          aliases: ['magaza', 'mağaza', 'store', 'dukkan'],
          action: () => shopCommand('')
        },
        {
          command: 'bottle',
          description: 'denize şişeyle mesaj bırak: bottle throw <mesaj> / catch / list',
          aliases: ['sise', 'şişe', 'message in a bottle'],
          action: () => bottleCommand('')
        },
        {
          command: 'who',
          description: 'şu an sitede kimler var, onu gösterir',
          aliases: ['kimler', 'nearby', 'presence'],
          action: () => presenceMod ? presenceMod.whoCommand() : 'who: kimseyi göremiyorum. (çevrimiçi listesi kapalı)'
        },
        {
          command: 'chat',
          description: 'sohbeti açar: canlı mesajlar, özel mesajlar, oyun davetleri',
          aliases: ['sohbet', 'chat deck', 'guverte'],
          action: () => {
            if (chatDeckMod) { closeCommand(); return chatDeckMod.open(); }
            return chatMod ? chatMod.command('') : 'chat: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.';
          }
        },
        {
          command: 'say',
          description: 'herkese açık sohbete yazar (say <mesaj>)',
          aliases: ['soyle', 'söyle'],
          action: () => 'say: usage say <mesaj> (sohbet kapalıysa kendisi açılır)'
        },
        {
          command: 'wall',
          description: 'bulunduğun odanın duvarındaki izleri okur',
          aliases: ['read wall', 'duvar', 'duvari oku'],
          action: readWallCommand
        },
        {
          command: 'mark',
          description: 'bulunduğun odanın duvarına iz bırakır (üyelik gerekir)',
          aliases: ['leave mark', 'iz birak', 'duvara yaz'],
          action: () => 'mark: usage mark <mesaj>'
        },
        {
          command: 'journal',
          description: 'görevler: ne yaptın, sırada ne var',
          aliases: ['gorevler', 'görevler', 'quests', 'ilerleme'],
          action: journalCommand
        },
        {
          command: 'man',
          description: 'bir komutu anlatır (man <komut>)',
          aliases: ['kilavuz', 'manual'],
          action: () => 'man: usage man <komut> (örnek: man examine)'
        },
        {
          command: 'alias',
          description: 'kendi kısayolunu tanımlar ya da listeler (alias <ad> <komut>)',
          aliases: ['aliaslar'],
          action: () => aliasCommand()
        },
        {
          command: 'unalias',
          description: 'bir kısayolunu siler (unalias <ad>)',
          aliases: [],
          action: () => 'unalias: usage unalias <ad>'
        },
        {
          command: 'oracle',
          description: 'oracle\'dan hazır bir söz verir',
          aliases: ['omen', 'kahin', 'kâhin'],
          action: oracleCommand
        },
        {
          command: 'oracle status',
          description: 'oracle\'ın bağlı olup olmadığını gösterir',
          aliases: ['ai status', 'oracle debug', 'ai debug'],
          action: oracleStatusCommand
        },
        {
          command: 'oracle yes',
          description: 'bekleyen sorunu oracle\'a gönderir',
          aliases: ['ask oracle', 'confirm oracle'],
          action: () => 'oracle confirmation waiting'
        },
        {
          command: 'manifest',
          description: 'arka odanın üçüncü kelimesini kaydeder',
          aliases: ['residue', 'manifest residue'],
          action: manifestCommand
        },
        {
          command: 'clues',
          description: 'arka odanın ipuçlarını gösterir (net\'te kilitli cihazın ipucunu)',
          aliases: ['clue', 'ipucu', 'ipuclari', 'hint'],
          action: () => { const nh = netMod ? netMod.hint() : null; return nh != null ? nh : cluesCommand(); }
        },
        {
          command: 'ritual',
          description: 'sana küçük bir iş verir',
          aliases: ['gorev', 'görev', 'task'],
          action: ritualCommand
        },
        {
          command: 'quote',
          description: 'kısa bir alıntı söyler',
          aliases: ['alinti', 'alıntı'],
          action: () => sample(quoteLines)
        },
        {
          command: 'note',
          description: 'rastgele bir kısa not okur',
          aliases: ['field note', 'micro note'],
          action: noteCommand
        },
        ...routeCommandDefinitions,
        {
          command: 'unlock hidden',
          description: 'arka odayı açar',
          aliases: ['hidden', 'unlock', 'gizli', 'gizli katman'],
          action: unlockHiddenCommand
        },
        {
          command: 'level',
          description: 'seviyeni gösterir',
          aliases: ['access level', 'seviye'],
          action: () => `access level: ${levels[Math.min(state.level, levels.length - 1)]}`
        }
      ];

      const keyboardHelpText = () => "keyboard: Alt+D dossier, Alt+L logic, Alt+T signal, Alt+B ash, Alt+F flow, Alt+M map, Alt+N notes, Alt+A account (Mac'te Option; Alt+D ve Alt+F yalnızca Mac'te), ? / Ctrl+K terminal, Tab tamamla, Yukarı/Aşağı geçmiş, Esc kapat";

      // Yeni gelene yonelik kisa, adim adim baslangic rehberi (ProDOS prompt tarzi).
      const baslaCommand = () => [
        '] BAŞLANGIÇ / TERMINAL READY',
        '',
        '  Burası komut yazarak gezdiğin bir site.',
        '  Yazılar, oyunlar, oracle, araçlar ve ziyaretçilerin bıraktığı izler hep burada.',
        '',
        '  çabuk bir şey istiyorsan:',
        '    open dossier   yazılar ve notlar',
        '    run logic      kısa bir bulmaca',
        '    open oracle    aklındaki soruyu sor',
        '    dashboard      puanların ve sitede yaptıkların',
        '',
        '  etrafı keşfetmek istiyorsan:',
        '  look          neredesin, etrafında ne var',
        '  examine <x>   bir şeye yakından bak',
        '  take <x>      çantana koy',
        '  cd <oda>      başka bir odaya geç',
        '  unlock <oda>  kilitli odayı doğru eşyayla aç',
        '',
        `  GÖREV   ${currentObjective()}`,
        '  kararsızsan: önce "look", sonra "open dossier" ya da "open oracle" yaz.',
        ']'
      ].join('\n');

      const emergencyCommandHelpText = () => [
        '] YARDIM / EKSİK YÜKLENDİ',
        '',
        '  look             nerede olduğunu gör',
        '  cd <oda>         başka bir odaya geç',
        '  open dossier     yazıları aç',
        '  man <komut>      bir komutu öğren',
        '',
        '  komut önerileri şu an gelmiyor ama komutlar çalışıyor.',
        ']'
      ].join('\n');

      const commandHelpText = (topic = '') => {
        const key = normalizeCommand(topic);
        if (!navigatorMod) return emergencyCommandHelpText();
        if (key === 'all') return navigatorMod.helpAll();
        return navigatorMod.help(topic);
      };

      const commandMap = commandDefinitions.reduce((map, item) => {
        [item.command, ...(item.aliases || [])].forEach(alias => {
          map[normalizeCommand(alias)] = item.action;
        });
        return map;
      }, Object.create(null));

      // Gizli komut: resonate oneri/yardim listelerine girmez; yalin yazana ipucu verir.
      commandMap['resonate'] = () => 'resonate: usage resonate <kelime>. (karşılık bulması için iki kişi gerekir)';
      commandMap['rezonans'] = commandMap['resonate'];

      const commandChoices = commandDefinitions.flatMap(item => [item.command, ...(item.aliases || [])]);
      const commandFirstWords = new Set(
        commandChoices.map(choice => normalizeCommand(choice).split(' ')[0]).filter(word => word.length >= 2)
      );

      navigatorMod = (() => {
        const createNavigator = window.ConviviumHome?.createNavigator;
        if (typeof createNavigator !== 'function') {
          console.error('[home-protocol] Navigator module unavailable');
          return null;
        }
        try {
          return createNavigator({
            normalizeCommand,
            getCwd: getVirtualCwd,
            listRooms: () => worldMod?.listRooms?.() || [],
            getRoom: getWorldRoom,
            getObjective: currentObjective,
            getCommandDefinitions: () => commandDefinitions
          });
        } catch (error) {
          console.error('[home-protocol] Navigator module failed', error);
          return null;
        }
      })();

      // --- Akilli parser (Dalga 2): esanlamli verb haritasi + yazim toleransi ---
      // Niyet-esanlamlilari (cogu zaten alias; burasi alias olmayan dogal fiiller icin).
      // Belirsiz Turkce kelimeler (git/gel...) bilinerek disarida; dogal sorulari kacirmasin.
      const COMMAND_SYNONYMS = {
        go: 'cd', goto: 'cd', enter: 'cd', move: 'cd',
        inspect: 'examine',
        grab: 'take', get: 'take', pickup: 'take',
        items: 'inventory'
      };
      const applySynonyms = (cmd) => {
        const sp = cmd.indexOf(' ');
        const first = sp === -1 ? cmd : cmd.slice(0, sp);
        const canon = COMMAND_SYNONYMS[first];
        return canon ? canon + (sp === -1 ? '' : cmd.slice(sp)) : cmd;
      };
      // Kullanici alias'i (Dalga 8): tek seviye genisletme (dongu yok).
      const expandAlias = (cmd) => {
        const sp = cmd.indexOf(' ');
        const first = sp === -1 ? cmd : cmd.slice(0, sp);
        const exp = (state.aliases || {})[first];
        return exp ? exp + (sp === -1 ? '' : cmd.slice(sp)) : cmd;
      };
      const isPersonalAliasCommand = (cmd) => {
        const first = normalizeCommand(cmd).split(' ')[0];
        return Boolean(first) && Object.prototype.hasOwnProperty.call(state.aliases || {}, first);
      };
      const matchingCommands = (raw) => {
        const query = normalizeCommand(raw);
        if (!query) return [];
        if (navigatorMod) return navigatorMod.suggest(raw, { limit: 3 });
        return commandDefinitions
          .filter(entry => normalizeCommand(entry.command).startsWith(query))
          .slice(0, 3)
          .map(entry => ({
            value: entry.command,
            description: entry.description || 'terminal komutu',
            reason: 'tamamla'
          }));
      };

      // NEDEN? — oneri motorunun kararini oldugu gibi dokur.
      // Gerekce sonradan yazilmis bir aciklama degil; navigator'in skoru
      // hangi etkenlerden topladiginin kaydidir (saf karar sozlesmesi).
      const nedenCommand = (raw) => {
        const query = String(raw || '').trim();
        if (!query) {
          return [
            'neden: usage neden <yazdığın>',
            'örnek: neden hepl  ->  terminalin neden `help` önerdiğini gösterir.'
          ].join('\n');
        }
        if (!navigatorMod) return 'neden: öneriler yüklenemedi. Sayfayı yenileyip tekrar dene.';

        const suggestions = navigatorMod.suggest(query, { limit: 3 });
        if (!suggestions.length) return `neden: "${query}" için bir önerim yok.`;

        const izMetni = window.ConviviumHome.izMetni || String;
        const lines = [`neden "${query}" -> ${suggestions.length} öneri:`];
        suggestions.forEach((item, index) => {
          lines.push(`${index + 1}. ${item.value}  [${izMetni(item.reason)}] toplam ${item.score}`);
          const why = Array.isArray(item.why) ? item.why : [];
          if (!why.length) {
            lines.push('     (bunun gerekçesi yazılmamış)');
            return;
          }
          why.forEach((part) => {
            const sign = part.katki >= 0 ? '+' : '';
            lines.push(`     ${izMetni(part.etken)}: ${izMetni(part.deger)} -> ${sign}${part.katki}`);
          });
        });
        lines.push('puanlar navigator.js içindeki tablodan geliyor.');
        writeAddress('neden', query);
        return lines.join('\n');
      };

      // KAZ — sitenin kendi jeolojisini kazar. Kalinti uydurulmaz, kazilir.
      const kazCommand = async (raw) => {
        if (!tortuMod) return 'kaz: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.';
        if (!tortuMod.ready()) {
          await loadTortu();
          if (!tortuMod.ready()) {
            return 'kaz: sitenin geçmişi yüklenemedi. Çevrimdışıysan bağlanıp bir kez daha aç.';
          }
        }
        const out = tortuMod.dig(raw);
        // Kazilan tabaka artik adreslenebilir: paylasilabilir ve geri tusu calisir.
        if (!/^kaz:/.test(out)) writeAddress('kaz', String(raw || '').trim());
        return out;
      };

      const tabakaCommand = async () => {
        if (!tortuMod) return 'tabaka: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.';
        if (!tortuMod.ready()) await loadTortu();
        const out = tortuMod.layers();
        if (!/^tabaka:/.test(out)) writeAddress('tabaka');
        return out;
      };

      const damarCommand = async () => {
        if (!tortuMod) return 'damar: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.';
        if (!tortuMod.ready()) await loadTortu();
        const out = tortuMod.veins();
        if (!/^damar:/.test(out)) writeAddress('damar');
        return out;
      };

      const tabanCommand = async () => {
        if (!tortuMod) return 'taban: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.';
        if (!tortuMod.ready()) await loadTortu();
        const out = tortuMod.bedrock();
        if (!/^taban:/.test(out)) writeAddress('taban');
        return out;
      };

      // --- Adres motoru: iz tasinmaz, yeniden turetilir --------------------
      // Adres yalniz {tur, girdi} tasir; cikti alici cihazda YENIDEN hesaplanir.
      // Sunucuda depolama yok. Bozulmus adres sessizce yanlis sey acmaz, reddedilir.

      let suppressAddressWrite = false;

      const writeAddress = (kind, input = '') => {
        if (!sigilMod || suppressAddressWrite) return;
        const encoded = sigilMod.encode(kind, input);
        if (!encoded) return;
        const next = `#iz=${encoded}`;
        if (window.location.hash === next) return;
        try {
          window.history.pushState({ iz: encoded }, '', next);
        } catch { /* history kullanilamiyorsa adres sessizce atlanir */ }
      };

      const currentAddress = () => {
        const match = String(window.location.hash || '').match(/^#iz=([A-Za-z0-9\-_]+)$/);
        return match ? match[1] : null;
      };

      // Adresi komuta cevir. Cikti YENIDEN TURETILIR; link icerik tasimaz.
      const runAddress = async (encoded) => {
        if (!sigilMod || !encoded) return false;
        const decoded = sigilMod.decode(encoded);
        if (!decoded) {
          printTerminal('iz: bu bağlantı bozulmuş ya da eksik kopyalanmış.');
          return false;
        }
        suppressAddressWrite = true;
        try {
          if (decoded.kind === 'kaz') printTerminal(await kazCommand(decoded.input));
          else if (decoded.kind === 'tabaka') printTerminal(await tabakaCommand());
          else if (decoded.kind === 'damar') printTerminal(await damarCommand());
          else if (decoded.kind === 'taban') printTerminal(await tabanCommand());
          else if (decoded.kind === 'neden') printTerminal(nedenCommand(decoded.input));
          else return false;
        } finally {
          suppressAddressWrite = false;
        }
        return true;
      };

      // `iz` — bulundugun ciktinin adresi, muhru ve gorsel parmak izi.
      // Geri/ileri tusu: adres degisince cikti yeniden turetilir.
      // Terminalde ILK KEZ tarayici gecmisi calisir.
      window.addEventListener('popstate', () => {
        const encoded = currentAddress();
        if (!encoded) return;
        if (!commandShell?.classList.contains('is-open')) return;
        runAddress(encoded);
      });

      const izCommand = () => {
        if (!sigilMod) return 'iz: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.';
        const encoded = currentAddress();
        if (!encoded) {
          return [
            'iz: şu an paylaşabileceğin bir sonuç yok.',
            'Önce şunlardan birini çalıştır: kaz · tabaka · damar · taban · neden <girdi>'
          ].join('\n');
        }
        const decoded = sigilMod.decode(encoded);
        if (!decoded) return 'iz: bu bağlantı bozulmuş.';
        return [
          '] IZ',
          `  tür     ${decoded.kind}${decoded.input ? ` ${decoded.input}` : ''}`,
          `  sağlama   ${decoded.seal}`,
          `  adres   ${window.location.origin}/#iz=${encoded}`,
          '',
          sigilMod.art(decoded.kind, decoded.input),
          '',
          '  Bağlantıda sonucun kendisi yok, açan kişinin cihazında yeniden hesaplanır.',
          '  Tek harfi değişse bile bağlantı açılmaz.'
        ].join('\n');
      };

      // STEP — komutu CALISTIRMAZ, gerekcesini calistirir.
      //
      // Bu, D3'un "saf karar mantigi modulde, yan etki callback'te" kuralinin
      // bedava sonucudur: karar fonksiyonu yan etkisiz oldugu icin onu izlemek
      // hicbir seyi degistirmez. `step` calistiktan sonra sitede hicbir durum
      // degismemis olmali (yan etki gozetleyicisi bunu testte kilitliyor).
      const stepCommand = (raw) => {
        if (!izMod) return 'step: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.';
        const query = String(raw || '').trim();
        if (!query) {
          return [
            'step: usage step <komut>',
            '  step cd <yanlisyazim>   yanlış yazdığın kelimenin doğrusunu nasıl bulduğunu çizer',
            '  step suggest <girdi>    önerileri neden bu sırayla dizdiğini açıklar',
            '',
            'step komutu ÇALIŞTIRMAZ, terminalin nasıl karar verdiğini gösterir.'
          ].join('\n');
        }

        const suggestMatch = query.match(/^(?:suggest|oneri)\s+(.+)$/i);
        if (suggestMatch) {
          if (!navigatorMod) return 'step: öneriler yüklenemedi.';
          const input = suggestMatch[1].trim();
          return izMod.render(izMod.traceSuggest(input, navigatorMod.suggest(input, { limit: 3 })));
        }

        const cdMatch = query.match(/^(?:cd|lev|mesafe)\s+(.+?)(?:\s+(.+))?$/i);
        if (cdMatch) {
          const typed = cdMatch[1].trim();
          // Hedef verilmediyse oneri motorunun sectigi kanonik komuta bakilir:
          // sergi, makinenin GERCEKTEN kiyasladigi cifti gostermeli.
          const target = (cdMatch[2] || '').trim()
            || navigatorMod?.suggest(typed, { limit: 1 })?.[0]?.value
            || typed;
          return izMod.render(izMod.traceLevenshtein(typed, String(target).split(' ')[0]));
        }

        // Cikplak girdi: yazim mesafesi izini uret.
        const target = navigatorMod?.suggest(query, { limit: 1 })?.[0]?.value || query;
        return izMod.render(izMod.traceLevenshtein(query, String(target).split(' ')[0]));
      };

      // ARA — arsivi tamamen cevrimdisi tarar ve NEDEN o pasaj oldugunu doker.
      const araCommand = async (raw) => {
        if (!arsivMod) return 'ara: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.';
        if (!arsivMod.ready()) {
          await loadArsiv();
          if (!arsivMod.ready()) {
            return 'ara: yazıların dizini yüklenemedi. Çevrimdışıysan bağlanıp bir kez daha aç.';
          }
        }
        return arsivMod.render(raw);
      };

      const arsivCommand = async () => {
        if (!arsivMod) return 'arsiv: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.';
        if (!arsivMod.ready()) await loadArsiv();
        return arsivMod.stats();
      };

      const okkamCommand = async (raw) => {
        if (!okkamMod) return 'okkam: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.';
        const query = String(raw || '').trim();
        // `dil` ve `calistir` havuz gerektirmez; yalniz gunun dizisi gerektirir.
        if (!/^(dil|calistir)/i.test(query) && !okkamMod.ready()) {
          await loadOkkam();
        }
        return okkamMod.solve(query);
      };

      // Karar mantigi modulde; burada yalniz veri getirme ve yonlendirme var.
      const filizCommand = async (raw) => {
        if (!filizMod) return 'filiz: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.';
        const query = String(raw || '').trim();
        if (!filizMod.ready()) await loadFiliz();
        if (!filizMod.ready()) return 'filiz: atölye yüklenemedi. Birazdan tekrar dene.';
        if (/^nasil$/i.test(query)) return filizMod.how();
        if (/^acik$/i.test(query)) return filizMod.openList();
        const cozMatch = query.match(/^coz\s+(.+)$/i);
        if (cozMatch) {
          if (!okkamMod) return 'filiz: cevabını kontrol edecek bölüm (okkam) yüklenemedi.';
          return filizMod.verify(cozMatch[1], okkamMod._ops, okkamMod._run);
        }
        if (query) return `filiz: böyle bir şey bilmiyorum: "${query}". Dene: filiz · filiz acik · filiz coz <program> · filiz nasil`;
        return filizMod.overview();
      };

      // whatis / apropos — ikisi de gercek unix komutu.
      const whatisCommand = (raw) => (glossaryMod
        ? glossaryMod.whatis(raw)
        : 'whatis: sözlük yüklenemedi. Sayfayı yenileyip tekrar dene.');

      const aproposCommand = (raw) => (glossaryMod
        ? glossaryMod.apropos(raw)
        : 'apropos: sözlük yüklenemedi. Sayfayı yenileyip tekrar dene.');

      const clearCommandSuggestions = () => {
        commandShell?.classList.remove('has-suggestions');
        currentSuggestions = [];
        activeSuggestionIndex = 0;
        suggestionSelectionExplicit = false;
        if (commandSuggestions) commandSuggestions.replaceChildren();
        commandInput?.setAttribute('aria-expanded', 'false');
        commandInput?.removeAttribute('aria-activedescendant');
      };

      const syncActiveSuggestion = () => {
        if (!commandSuggestions || !currentSuggestions.length) return;
        const buttons = [...commandSuggestions.querySelectorAll('.command-suggestion')];
        buttons.forEach((button, index) => {
          const active = index === activeSuggestionIndex;
          button.classList.toggle('is-active', active);
          button.setAttribute('aria-selected', String(active));
        });
        const active = buttons[activeSuggestionIndex];
        if (active?.id) commandInput?.setAttribute('aria-activedescendant', active.id);
      };

      const applySuggestion = (value, run = false) => {
        const command = typeof value === 'string' ? value : value?.value;
        if (!commandInput || !command) return;
        audioCue(run ? 'terminal.run' : 'terminal.suggest');
        commandInput.value = command;
        try { commandInput.setSelectionRange(command.length, command.length); } catch { /* ignore */ }
        commandInput.focus();
        if (run) {
          clearCommandSuggestions();
          runCommand(command);
        } else {
          suggestionSelectionExplicit = false;
          renderCommandSuggestions(command);
        }
      };

      const renderCommandSuggestions = (raw = '') => {
        clearCommandSuggestions();
        if (!commandSuggestions || !commandInput || !String(raw).trim()) return;
        if (pipeMod?.isActive() || outrunMod?.isActive()) return;
        currentSuggestions = [...matchingCommands(raw)];
        if (!currentSuggestions.length) return;

        const fragment = document.createDocumentFragment();
        currentSuggestions.forEach((suggestion, index) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.id = `command-suggestion-${index}`;
          button.className = 'command-suggestion';
          button.setAttribute('role', 'option');
          button.setAttribute('aria-selected', String(index === 0));

          const value = document.createElement('span');
          value.className = 'command-suggestion-value';
          value.textContent = suggestion.value;
          const detail = document.createElement('small');
          detail.className = 'command-suggestion-detail';
          detail.textContent = `${(window.ConviviumHome.izMetni || String)(suggestion.reason)} · ${suggestion.description}`;
          button.append(value, detail);
          button.addEventListener('pointerdown', event => event.preventDefault());
          button.addEventListener('click', () => applySuggestion(suggestion.value));
          fragment.append(button);
        });

        commandSuggestions.append(fragment);
        commandShell?.classList.add('has-suggestions');
        commandInput.setAttribute('aria-expanded', 'true');
        syncActiveSuggestion();
      };

      const isCreatorQuery = (command) => {
        const normalized = command
          .replace(/ı/g, 'i')
          .replace(/ğ/g, 'g')
          .replace(/ü/g, 'u')
          .replace(/ş/g, 's')
          .replace(/ö/g, 'o')
          .replace(/ç/g, 'c');
        return (
          /(bu\s+)?site(yi)?\s+kim\s+(yapti|hazirladi|kurdu|tasarladi)/.test(normalized) ||
          /(bu\s+)?sayfa(yi)?\s+kim\s+(yapti|hazirladi|kurdu|tasarladi)/.test(normalized) ||
          /seni\s+kim\s+(yapti|hazirladi|kurdu|tasarladi)/.test(normalized) ||
          /site\s+sahibi\s+kim/.test(normalized) ||
          /kim\s+(yapti|hazirladi|kurdu|tasarladi)/.test(normalized)
        );
      };

      const normalizeOracleAnswer = (answer) => answer
        .replace(/\r/g, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
        .slice(0, 900);

      const localOracleAnswer = (command) => {
        const normalized = normalizeCommand(command);
        if (/kim|yapti|hazirladi|kurdu|tasarladi|sahibi/.test(normalized)) {
          return 'oracle: Burası Ersin Binal\'in kişisel sitesi. Yazıları, oyunları, notları ve terminali herkes gezebilir.';
        }
        if (/ne yapabilirsin|komut|yardim|help/.test(normalized)) {
          return 'oracle: Kısa sorulara cevap veririm, nereye bakacağını söylerim. Yazabileceğin komutlar için help yaz.';
        }
        if (/site|convivium|burasi/.test(normalized)) {
          return 'oracle: Convivium, Ersin\'in yazılarını, oyunlarını ve denemelerini koyduğu yer. Burada gizli anahtar ya da özel bilgi durmaz.';
        }
        return 'oracle: Şu an dışarıdaki yapay zekâya ulaşamıyorum. Sorunu tek cümleyle yazıp birazdan tekrar dene.';
      };

      const askOracleProxy = async (command) => {
        if (!oracleProxyIsUsable) {
          throw new Error('oracle proxy endpoint not configured');
        }

        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 24000);

        try {
          const response = await fetch(oracleProxyEndpoint, {
            method: 'POST',
            signal: controller.signal,
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ question: command })
          });

          if (!response.ok) {
            const error = new Error(`oracle proxy status ${response.status}`);
            error.status = response.status;
            throw error;
          }

          const data = await response.json();
          const answer = normalizeOracleAnswer(data?.answer);
          if (!answer) {
            throw new Error('empty oracle proxy response');
          }

          // Mekanizma sirri olmaz: hangi motorun cevapladigi cevapla birlikte tasinir.
          return {
            answer,
            model: typeof data?.model === 'string' ? data.model : '',
            provider: typeof data?.provider === 'string' ? data.provider : '',
            degraded: Boolean(data?.degraded)
          };
        } finally {
          window.clearTimeout(timeout);
        }
      };

      const askOracleFallback = async (command) => {
        try {
          return await askOracleProxy(command);
        } catch {
          return {
            answer: localOracleAnswer(command),
            model: 'yerel-yanit-zinciri',
            provider: 'local',
            degraded: true
          };
        }
      };

      // Motor imzasi: cevabin altina hangi mekanizmanin urettigi yazilir.
      // Worker eski surumdeyse model alani bos gelir; o zaman satir da yazilmaz.
      const oracleEngineSignature = (result) => {
        if (!result) return '';
        if (result.degraded) return 'motor: hazır cevap (dışarıdaki model cevap vermedi)';
        const engine = result.model || result.provider;
        return engine ? `motor: ${engine}` : '';
      };

      const setCommandBusy = (busy) => {
        commandInFlight = busy;
        if (commandInput) commandInput.disabled = busy;
        if (commandShell) commandShell.setAttribute('aria-busy', String(busy));
      };

      // --- Scrollback / transcript modeli ---
      // commandOutput artik silinmiyor; akan bir gunluk. Komut ekosu (] girdi) + ciktilar
      // eklenir, en alta kaydirilir. "pending" parametresi henuz commit edilmemis (teletype
      // suren ya da gecici "oracle bekliyor") metni gosterir.
      const TRANSCRIPT_MAX = 16000;
      const scrollTranscriptToEnd = () => { if (commandOutput) commandOutput.scrollTop = commandOutput.scrollHeight; };
      const renderTranscript = (pending = '') => {
        if (!commandOutput) return;
        commandOutput.textContent = transcript + pending;
        // Baslik cubugundaki yol GERCEK dizini gosterir: `cd` yapinca degisir.
        // Her ciktidan sonra senkron — pencere neyi gosterdigini soyluyor.
        if (titlebarPath) titlebarPath.textContent = getVirtualCwd();
        scrollTranscriptToEnd();
      };
      const commitTranscript = (text) => {
        transcript += text;
        if (transcript.length > TRANSCRIPT_MAX) transcript = transcript.slice(-TRANSCRIPT_MAX);
      };
      // Anons YALNIZ ILK SATIR. Onceden ciktinin ilk 220 karakteri
      // aktariliyordu; ekran okuyucuya yarim kalmis bir paragraf okumak
      // ("...modulerlik Q = 0.637 (") yol gostermez, kafa karistirir.
      // Basligi duyur, detayi ekranda birak.
      const announceTerminal = (text) => {
        if (!commandStatus) return;
        const ilk = String(text).split('\n').map((s) => s.trim()).filter(Boolean)[0] || '';
        commandStatus.textContent = ilk.replace(/^\]\s*/, '').slice(0, 120);
      };
      const transcriptReset = (seed = '') => {
        transcript = seed ? `${seed}\n` : '';
        renderTranscript();
      };
      const transcriptEcho = (input) => {
        commitTranscript(`] ${input}\n`);
        renderTranscript();
      };

      // Oracle cevabi transcript'e daktilo ile eklenir (yavas, "dusunuyor" cadence).
      const typeOracleOutput = (text) => new Promise((resolve) => {
        const output = String(text || '');
        if (!commandOutput) { resolve(); return; }
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const finish = () => { commitTranscript(`${output}\n`); renderTranscript(); announceTerminal(output); resolve(); };
        if (reduceMotion || output.length < 12) { finish(); return; }
        let index = 0;
        const writeNext = () => {
          if (!commandInFlight) { finish(); return; }
          index += 1;
          renderTranscript(output.slice(0, index));
          if (index >= output.length) { finish(); return; }
          const char = output[index - 1];
          const delay = /[.!?]/.test(char) ? 90 : /[,;:]/.test(char) ? 45 : char === '\n' ? 70 : 14;
          window.setTimeout(writeNext, delay);
        };
        writeNext();
      });

      // Komut ciktilari icin hizli, atlanabilir teletype; transcript'e eklenir.
      // Uzunluk ne olursa olsun toplam sure sabit (~0.5sn); reduce-motion'da aninda.
      let terminalTypeTimer = null;
      let terminalTypeFull = '';
      const flushTerminalType = () => {
        if (terminalTypeTimer === null) return false;
        window.clearInterval(terminalTypeTimer);
        terminalTypeTimer = null;
        commitTranscript(`${terminalTypeFull}\n`);
        renderTranscript();
        announceTerminal(terminalTypeFull);
        return true;
      };
      const printTerminal = (text) => {
        if (!commandOutput) return;
        flushTerminalType();
        const body = String(text ?? '');
        if (body === '') { renderTranscript(); return; } // bos cikti: sadece yenile (clear sonrasi)
        terminalTypeFull = body;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion || body.length < 24) {
          commitTranscript(`${body}\n`);
          renderTranscript();
          announceTerminal(body);
          return;
        }
        let index = 0;
        const step = Math.max(1, Math.ceil(body.length / 48)); // ~48 kare -> sabit kisa sure
        terminalTypeTimer = window.setInterval(() => {
          index += step;
          if (index >= body.length) {
            window.clearInterval(terminalTypeTimer);
            terminalTypeTimer = null;
            commitTranscript(`${body}\n`);
            renderTranscript();
            announceTerminal(body);
            return;
          }
          renderTranscript(body.slice(0, index));
        }, 12);
      };

      // Pipe oyunu ekrani sahiplenir (her kare tam tahta); transcript'e spam etmez.
      // Oyun aktifse dogrudan yaz, degilse transcript'e ekle.
      const emitResult = (result, query) => {
        const text = result !== undefined ? result : `executing: ${query}`;
        if (pipeMod?.isActive()) {
          if (commandOutput) commandOutput.textContent = text;
        } else {
          printTerminal(text);
        }
      };

      const sendOracleQuery = async (query) => {
        window.ConviviumBackend?.recordSiteEvent?.('oracle.ask', '/');
        renderTranscript(oracleWaitLines[0]); // gecici "bekliyor" gostergesi (commit edilmez)
        if (microOracle) microOracle.textContent = 'external oracle channel';
        setCommandBusy(true);
        let waitLineIndex = 0;
        let waitSignal = window.setInterval(() => {
          if (!commandInFlight || !commandOutput) return;
          waitLineIndex = (waitLineIndex + 1) % oracleWaitLines.length;
          renderTranscript(oracleWaitLines[waitLineIndex]);
        }, 7000);

        try {
          const result = await askOracleFallback(query);
          window.clearInterval(waitSignal);
          waitSignal = null;
          if (microOracle) microOracle.textContent = 'oracle stream receiving';
          await typeOracleOutput(result.answer);
          const signature = oracleEngineSignature(result);
          if (signature) printTerminal(signature);
          if (microOracle) microOracle.textContent = 'oracle response received';
          updateOsSnapshot(state.level, 'oracle.response');
          award(Math.max(state.level, 1));
          pulse(520, 0.07);
        } catch (error) {
          const status = error?.status || 0;
          printTerminal(status === 429
            ? 'oracle çok yoğun, sınıra takıldı. biraz sonra tekrar dene.'
            : 'oracle şu an cevap vermiyor. biraz sonra tekrar dene.');
          if (microOracle) microOracle.textContent = 'oracle unavailable';
          pulse(150, 0.08);
        } finally {
          if (waitSignal) window.clearInterval(waitSignal);
          setCommandBusy(false);
          commandInput?.focus();
        }
      };

      // Dunya baglami enjekte edilmis Oracle sorgusu. deb companion aciksa cevabi onun
      // sesi/gorseli olarak sunar (NPC baglama).
      const askOracleAbout = async (topic) => {
        const clean = extractAskTopic(topic);
        if (!clean) {
          printTerminal('ask: usage ask <konu> (örnek: ask vault, sor convivium nedir).');
          return;
        }
        const deb = window.DebCompanion || window.NovaCompanion;
        const debActive = deb?.getState?.().active;
        if (debActive) {
          deb.trigger?.('bloom');
          if (microOracle) microOracle.textContent = 'deb relaying oracle';
        }
        await sendOracleQuery(`${buildWorldContext()} Soru: ${clean}`);
      };

      // --- Kabuk cekirdegi (Dalga 9c): parcali yurutme + boru hatti motoru ---
      // parameterActions runCommand ve boru hatti motoru tarafindan paylasilir.
      const parameterActions = [
        ['ls ', value => lsCommand(value)],
        ['dir ', value => lsCommand(value)],
        ['cd ', value => cdCommand(value)],
        ['chdir ', value => cdCommand(value)],
        ['cat ', value => catCommand(value)],
        ['type ', value => catCommand(value)],
        ['find ', value => findCommand(value)],
        ['search ', value => findCommand(value)],
        ['look ', value => lookCommand(value)],
        ['bak ', value => lookCommand(value)],
        ['examine ', value => examineCommand(value)],
        ['incele ', value => examineCommand(value)],
        ['take ', value => takeCommand(value)],
        ['al ', value => takeCommand(value)],
        ['help ', value => commandHelpText(value)],
        ['kaz ', value => kazCommand(value)],
        ['dig ', value => kazCommand(value)],
        ['tortu ', value => kazCommand(value)],
        ['okkam ', value => okkamCommand(value)],
        ['filiz ', value => filizCommand(value)],
        ['whatis ', value => whatisCommand(value)],
        ['apropos ', value => aproposCommand(value)],
        ['ara ', value => araCommand(value)],
        ['bul ', value => araCommand(value)],
        ['step ', value => stepCommand(value)],
        ['adim ', value => stepCommand(value)],
        ['neden ', value => nedenCommand(value)],
        ['why ', value => nedenCommand(value)],
        ['gerekce ', value => nedenCommand(value)],
        ['unlock ', value => normalizeCommand(value) === 'hidden' ? unlockHiddenCommand() : unlockRoomCommand(value)],
        ['ac ', value => normalizeCommand(value) === 'hidden' ? unlockHiddenCommand() : unlockRoomCommand(value)],
        ['use ', value => useCommand(value)],
        ['kullan ', value => useCommand(value)],
        ['man ', value => manCommand(value)],
        ['kilavuz ', value => manCommand(value)],
        ['alias ', value => aliasCommand(value)],
        ['unalias ', value => unaliasCommand(value)],
        ['theme ', value => themeCommand(value)],
        ['color ', value => themeCommand(value)],
        ['crt ', value => crtCommand(value)],
        ['volume ', value => volumeCommand(value)],
        ['audio ', value => volumeCommand(value)],
        ['sound ', value => volumeCommand(value)],
        ['shop ', value => shopCommand(value)],
        ['radio ', async value => ((await lazyMod('radio', makeRadio)) ? radioMod.command(value) : 'radio: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.')],
        ['chat ', value => chatMod ? chatMod.command(value) : 'chat: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.'],
        ['resonate ', value => coopGateMod ? coopGateMod.attempt(value) : 'resonate: şu an kapalı.'],
        ['rezonans ', value => coopGateMod ? coopGateMod.attempt(value) : 'resonate: şu an kapalı.'],
        ['pipe ', async value => ((await lazyMod('pipe-90', makePipe)) ? pipeMod.command(value) : 'pipe: unavailable')],
        ['outrun ', async value => ((await lazyMod('outrun-86', makeOutrun)) ? outrunMod.command(value) : 'outrun: unavailable')],
        ['grep ', value => `grep: tek başına çalışmaz, bir komutun arkasına eklenir. örnek: help | grep ${value || 'oyun'}`]
      ];

      // Ham (buyuk/kucuk harf ve ozel karakter koruyan) argumanli komutlar.
      // Kabuk motoru bunlari normalizasyondan ONCE ele alir; echo icerigi bozulmaz.
      const RAW_SHELL_COMMANDS = new Set(['echo', 'export', 'set', 'unset', 'touch', 'rm', 'del', 'which', 'cowsay', 'bugysay', 'sudo']);

      // Tek kabuk asamasi: cikti dizesi dondurur; YAZDIRMAZ, input'a dokunmaz.
      const execStage = async (rawStage) => {
        const stage = envExpand(String(rawStage).trim().slice(0, 520));
        if (!stage) return { ok: false, out: '' };
        const firstRaw = (stage.split(/\s+/)[0] || '').toLowerCase();
        const argRaw = stage.includes(' ') ? stage.slice(stage.indexOf(' ') + 1).trim() : '';
        if (RAW_SHELL_COMMANDS.has(firstRaw)) {
          switch (firstRaw) {
            case 'echo': return { ok: true, out: argRaw };
            case 'export': case 'set': {
              const m = argRaw.match(/^([A-Za-z_]\w*)\s*=\s*(.*)$/) || argRaw.match(/^([A-Za-z_]\w*)\s+(.+)$/);
              if (!m) return { ok: false, out: 'export: usage export AD=değer' };
              const res = envSet(m[1], m[2]);
              return { ok: !res.startsWith('export:'), out: res };
            }
            case 'unset': return { ok: true, out: unsetCommand(argRaw) };
            case 'touch': {
              const key = vfsName(argRaw);
              if (!key) return { ok: false, out: 'touch: bu dosya adı olmaz.' };
              if (vfsRead(key) !== null) return { ok: true, out: `touch: /home/${key} zaten var (${vfsRead(key).length}b)` };
              return { ok: true, out: vfsWrite(key, '') };
            }
            case 'rm': case 'del': {
              if (/^-rf?\b/.test(argRaw)) return { ok: false, out: 'rm: iyi denemeydi. /home dışında silebileceğin bir şey yok.' };
              if (!argRaw) return { ok: false, out: 'rm: usage rm <dosya-adı>' };
              const res = vfsRemove(argRaw);
              return { ok: !res.startsWith('rm:'), out: res };
            }
            case 'which': return { ok: true, out: whichCommand(argRaw) };
            case 'cowsay': case 'bugysay': return { ok: true, out: cowsayCommand(argRaw) };
            case 'sudo': return { ok: true, out: sudoCommand(argRaw) };
          }
        }
        const command = expandAlias(applySynonyms(normalizeCommand(stage)));
        const parameterMatch = parameterActions.find(([prefix]) => command.startsWith(prefix));
        if (parameterMatch) {
          // Parametreli eylem async olabilir (kaz/ara tembel veri cekiyor).
          // await edilmezse cikti "[object Promise]" olur ya da tamamen kaybolur.
          const result = await parameterMatch[1](command.slice(parameterMatch[0].length));
          return { ok: true, out: result !== undefined ? String(result) : '' };
        }
        const action = commandMap[command];
        if (action) {
          const result = await action();
          return { ok: true, out: result !== undefined ? String(result) : '' };
        }
        return { ok: false, out: `böyle bir komut yok: ${command || stage}` };
      };

      // Boru hatti filtreleri (grep/head/tail/wc/sort/uniq/rev/nl/cowsay/tee).
      // Not: filtre argumanlarina normalizeCommand uygulanmaz (-i, -v, desen korunur).
      const applyFilter = (spec, input) => {
        const parts = envExpand(String(spec).trim()).split(/\s+/).filter(Boolean);
        const name = (parts.shift() || '').toLowerCase();
        const lines = String(input).split('\n');
        if (name === 'grep') {
          const flags = { i: false, v: false };
          while (parts[0] && /^-[iv]+$/.test(parts[0])) {
            const f = parts.shift();
            flags.i = flags.i || f.includes('i');
            flags.v = flags.v || f.includes('v');
          }
          const pattern = parts.join(' ').slice(0, 64);
          if (!pattern) return { ok: false, out: 'grep: ne arayacağını yaz (grep [-iv] <kelime>)' };
          const needle = flags.i ? pattern.toLowerCase() : pattern;
          const hit = (l) => (flags.i ? l.toLowerCase() : l).includes(needle);
          const outLines = lines.filter(l => (flags.v ? !hit(l) : hit(l)));
          return { ok: true, out: outLines.length ? outLines.join('\n') : '(hiçbir satırda geçmiyor)' };
        }
        if (name === 'head' || name === 'tail') {
          let n = 10;
          const flagIdx = parts.indexOf('-n');
          if (flagIdx !== -1 && /^\d+$/.test(parts[flagIdx + 1] || '')) n = parseInt(parts[flagIdx + 1], 10);
          else if (/^\d+$/.test(parts[0] || '')) n = parseInt(parts[0], 10);
          n = Math.max(1, Math.min(n, 200));
          return { ok: true, out: (name === 'head' ? lines.slice(0, n) : lines.slice(-n)).join('\n') };
        }
        if (name === 'wc') {
          const text = String(input);
          if (parts.includes('-l')) return { ok: true, out: String(lines.length) };
          if (parts.includes('-w')) return { ok: true, out: String(text.split(/\s+/).filter(Boolean).length) };
          if (parts.includes('-c')) return { ok: true, out: String(text.length) };
          return { ok: true, out: `${lines.length} satır  ${text.split(/\s+/).filter(Boolean).length} kelime  ${text.length} karakter` };
        }
        if (name === 'sort') {
          const numeric = parts.includes('-n');
          const sorted = [...lines].sort(numeric ? (a, b) => parseFloat(a) - parseFloat(b) : (a, b) => a.localeCompare(b, 'tr'));
          if (parts.includes('-r')) sorted.reverse();
          return { ok: true, out: sorted.join('\n') };
        }
        if (name === 'uniq') {
          const withCount = parts.includes('-c');
          const outLines = [];
          let prev = null, count = 0;
          const flush = () => { if (prev !== null) outLines.push(withCount ? `${String(count).padStart(4)} ${prev}` : prev); };
          for (const l of lines) {
            if (l === prev) { count += 1; continue; }
            flush(); prev = l; count = 1;
          }
          flush();
          return { ok: true, out: outLines.join('\n') };
        }
        if (name === 'rev') return { ok: true, out: lines.map(l => [...l].reverse().join('')).join('\n') };
        if (name === 'nl') return { ok: true, out: lines.map((l, i) => `${String(i + 1).padStart(4)}  ${l}`).join('\n') };
        if (name === 'cowsay' || name === 'bugysay') {
          return { ok: true, out: cowsayCommand(lines.join(' / ').slice(0, 120)) };
        }
        if (name === 'tee') {
          if (!parts[0]) return { ok: false, out: 'tee: dosya adı yaz (tee <dosya>)' };
          const res = vfsWrite(parts[0], input);
          return { ok: true, out: `${String(input)}\n[${res}]` };
        }
        return { ok: false, out: `${name || '?'}: borunun arkasına eklenmez (eklenenler: grep/head/tail/wc/sort/uniq/rev/nl/cowsay/tee. ayrıntısı: shell)` };
      };

      // Kabuk satiri operator iceriyor mu? (pipe, zincir, yonlendirme, gecmis, ham komut)
      const isShellLine = (query) => {
        if (/^!/.test(query)) return true;
        if (query.includes('|') || query.includes('&&') || query.includes(';')) return true;
        if (/\s>>?\s*[\w.$-]+\s*$/.test(query)) return true;
        const first = (query.split(/\s+/)[0] || '').toLowerCase();
        return RAW_SHELL_COMMANDS.has(first);
      };

      // Kabuk satirini calistir: zincir (&& ;) -> her parcada boru hatti (|) ->
      // sonda yonlendirme (> >>). Tek birlesik cikti dondurur.
      const runShellLine = async (rawLine) => {
        const chainParts = String(rawLine).split(/(&&|;)/);
        const outputs = [];
        let lastOk = true;
        for (let i = 0; i < chainParts.length; i += 2) {
          const segment = (chainParts[i] || '').trim();
          const joiner = chainParts[i - 1]; // segmentten onceki operator
          if (joiner === '&&' && !lastOk) { outputs.push('(önceki komut çalışmadı, && ile bağladığın devamı da çalışmadı)'); break; }
          if (!segment) continue;
          // Yonlendirme: sondaki "> dosya" / ">> dosya"
          let body = segment;
          let redirect = null;
          const rd = segment.match(/^(.*?)\s*(>>|>)\s*([\w.$-]+)\s*$/);
          if (rd && rd[1].trim()) { body = rd[1].trim(); redirect = { file: rd[3], append: rd[2] === '>>' }; }
          // Boru hatti
          const stages = body.split('|').map(s => s.trim()).filter(Boolean);
          if (!stages.length) { lastOk = false; outputs.push('kabuk: boş komut'); continue; }
          let result = await execStage(stages[0]);
          for (let s = 1; s < stages.length && result.ok; s += 1) {
            result = applyFilter(stages[s], result.out);
          }
          lastOk = result.ok;
          if (redirect && result.ok) {
            const written = vfsWrite(envExpand(redirect.file), result.out, redirect.append);
            outputs.push(written);
            lastOk = !written.startsWith('yaz:');
          } else if (result.out !== '') {
            outputs.push(result.out);
          }
        }
        return outputs.join('\n');
      };

      // Gecmis genisletme: !! (son), !N (N. komut), !metin (o metinle baslayan son).
      const expandHistory = (query) => {
        if (!/^!/.test(query)) return { query, expanded: false };
        const log = state.commandLog || [];
        const rest = query.slice(1).trim();
        let resolved = null;
        if (query.startsWith('!!')) resolved = (log[log.length - 1] || null) && log[log.length - 1] + query.slice(2);
        else if (/^\d+$/.test(rest)) resolved = log[parseInt(rest, 10) - 1] || null;
        else if (rest) resolved = [...log].reverse().find(c => c.startsWith(rest)) || null;
        return resolved
          ? { query: resolved, expanded: true }
          : { query, expanded: false, error: `kabuk: ${query}: geçmişte böyle bir komut yok (listesi: history)` };
      };

      const runCommand = async (raw) => {
        let query = raw.trim().slice(0, 520);
        if (!query || commandInFlight) return;
        if (commandBootTimer) {
          window.clearInterval(commandBootTimer); commandBootTimer = null; commandBooted = true;
          commandShell.classList.remove('is-booting');
          transcriptReset(commandReadyText());
        }
        // Gizlilik-dostu sayac: oturumun ILK komutu (kimliksiz, oturumda 1 kez).
        window.ConviviumBackend?.recordSiteEvent?.('command.first', '/');
        // Gecmis genisletme (bash "!"): komut kaydindan ONCE cozulur.
        if (/^!/.test(query)) {
          const hist = expandHistory(query);
          if (hist.error) {
            transcriptEcho(query);
            printTerminal(hist.error);
            commandInput.value = '';
            clearCommandSuggestions();
            return;
          }
          if (hist.expanded) query = hist.query.trim().slice(0, 520);
        }
        const command = expandAlias(applySynonyms(normalizeCommand(query)));
        // Gorsel katman: sahne secimi de cizim de modulde. Sahnesi olmayan
        // komutta kendini gizler, veri hazir degilse hic acilmaz.
        vizMod?.show(command);
        state.commands += 1;
        const prevLog = state.commandLog || [];
        // Ardisik tekrari yazma (bash ignoredups); gecmis son 30 komutu tutar.
        state.commandLog = prevLog[prevLog.length - 1] === query
          ? prevLog.slice(-30)
          : [...prevLog, query].slice(-30);
        if (state.commands >= 3) award(2);
        persist();
        audioCue('terminal.run');
        pulse(390, 0.055);
        // Komut ekosu transcript'e (pipe/outrun oyunu ekrani sahiplenirken atla).
        if (!pipeMod?.isActive() && !outrunMod?.isActive()) transcriptEcho(query);
        if (['oracle yes', 'ask oracle', 'confirm oracle'].includes(command)) {
          if (!pendingOracleQuery) {
            printTerminal('oracle: bekleyen bir sorun yok. Önce aklındakini yaz.');
            commandInput.value = '';
            clearCommandSuggestions();
            return;
          }
          const confirmedQuery = pendingOracleQuery;
          pendingOracleQuery = '';
          commandInput.value = '';
          clearCommandSuggestions();
          await sendOracleQuery(confirmedQuery);
          return;
        }
        if (['oracle no', 'cancel oracle', 'oracle iptal'].includes(command)) {
          pendingOracleQuery = ''; printTerminal('oracle: sorundan vazgeçildi.');
          commandInput.value = ''; clearCommandSuggestions();
          return;
        }
        const askPrefix = ['ask ', 'sor ', 'deb ask ', 'nova ask '].find(prefix => command.startsWith(prefix));
        if (askPrefix) {
          commandInput.value = '';
          clearCommandSuggestions();
          await askOracleAbout(command.slice(askPrefix.length));
          return;
        }
        const markPrefix = ['leave mark ', 'iz birak ', 'duvara yaz ', 'mark '].find(prefix => command.startsWith(prefix));
        if (markPrefix) {
          // Ham metni kullan (normalize edilmemis) ki kullanici mesaji oldugu gibi kalsin.
          const rawBody = query.replace(/^\s*(leave mark|iz birak|duvara yaz|mark)\s+/i, '');
          const result = await leaveMarkCommand(rawBody);
          printTerminal(result);
          audioCue('terminal.complete');
          commandInput.value = '';
          clearCommandSuggestions();
          return;
        }
        // Canli sohbet: mesaj govdesi ham metin kalsin diye normalize oncesi ele alinir.
        if (/^\s*(say|soyle|söyle)\s+\S/i.test(query)) {
          const rawBody = query.replace(/^\s*(say|soyle|söyle)\s+/i, '');
          const result = chatMod ? chatMod.say(rawBody) : 'say: sohbet yüklenemedi. Sayfayı yenileyip tekrar dene.';
          // Basarili gonderim koruyucuda da kayar (hata metinleri "say:" ile baslar).
          if (!result.startsWith('say:')) screenSaverMod?.pushSignal?.(result);
          printTerminal(result);
          audioCue('terminal.complete');
          commandInput.value = '';
          clearCommandSuggestions();
          return;
        }
        // finger/gift: handle ve card:tarih normalize'da bozulur; ham ele alinir.
        if (/^\s*(finger|whois)(\s|$)/i.test(query)) {
          const rawArg = query.replace(/^\s*(finger|whois)\s*/i, '');
          const result = await fingerCommand(rawArg);
          printTerminal(result);
          audioCue('terminal.complete');
          commandInput.value = '';
          clearCommandSuggestions();
          return;
        }
        if (/^\s*(gift|hediye)(\s|$)/i.test(query)) {
          const rawArg = query.replace(/^\s*(gift|hediye)\s*/i, '');
          const result = await giftCommand(rawArg);
          printTerminal(result);
          audioCue('terminal.complete');
          commandInput.value = '';
          clearCommandSuggestions();
          return;
        }
        // Sisedeki mesaj: throw govdesi ham metin kalsin diye normalize oncesi ele alinir.
        if (/^\s*(bottle|sise|şişe)(\s|$)/i.test(query)) {
          const rawArg = query.replace(/^\s*(bottle|sise|şişe)\s*/i, '');
          const result = await bottleCommand(rawArg);
          printTerminal(result);
          audioCue('terminal.complete');
          commandInput.value = '';
          clearCommandSuggestions();
          return;
        }
        // Sinyal Agi connect: IP'deki noktalar normalize'da bozulur; ham ele alinir.
        if (/^\s*connect(\s|$)/i.test(query)) {
          const rawArg = query.replace(/^\s*connect\s*/i, '');
          const result = netMod ? netMod.connect(rawArg) : 'net: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.';
          printTerminal(result);
          audioCue('terminal.complete');
          commandInput.value = '';
          clearCommandSuggestions();
          return;
        }
        // Sinyal Agi pass/wake: sifre ve MAC ham kalmali (nokta/iki-nokta/buyuk harf).
        if (/^\s*pass(\s|$)/i.test(query)) {
          const rawArg = query.replace(/^\s*pass\s*/i, '');
          const result = netMod ? netMod.pass(rawArg) : 'net: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.';
          printTerminal(result);
          audioCue('terminal.complete');
          commandInput.value = '';
          clearCommandSuggestions();
          return;
        }
        if (/^\s*wake(\s|$)/i.test(query)) {
          const rawArg = query.replace(/^\s*wake\s*/i, '');
          const result = netMod ? netMod.wake(rawArg) : 'net: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.';
          printTerminal(result);
          audioCue('terminal.complete');
          commandInput.value = '';
          clearCommandSuggestions();
          return;
        }
        // Sinyal Agi download: dosya adi (.html) normalize'da bozulur; ham ele alinir.
        if (/^\s*download(\s|$)/i.test(query)) {
          const rawArg = query.replace(/^\s*download\s*/i, '');
          const result = netMod ? netMod.download(rawArg) : 'net: bu bölüm yüklenemedi. Sayfayı yenileyip tekrar dene.';
          printTerminal(result);
          audioCue('terminal.complete');
          commandInput.value = '';
          clearCommandSuggestions();
          return;
        }
        // Kabuk satiri (pipe / && / ; / yonlendirme / ham komutlar): motor calisir.
        // Oracle'a DUSMEZ; bilinmeyen komut kabuk hatasi olarak doner.
        if (isShellLine(query)) {
          const shellOut = await runShellLine(query);
          emitResult(shellOut, query);
          audioCue('terminal.complete');
          commandInput.value = '';
          clearCommandSuggestions();
          return;
        }
        const action = commandMap[command];
        const parameterMatch = parameterActions.find(([prefix]) => command.startsWith(prefix));
        if (parameterMatch) {
          // Bkz. yukarisi: async parametreli eylem await edilmeli.
          const result = await parameterMatch[1](command.slice(parameterMatch[0].length));
          emitResult(result, query);
          audioCue('terminal.complete');
          commandInput.value = '';
          clearCommandSuggestions();
          return;
        }
        if (action) {
          const result = await action();
          emitResult(result, query);
          audioCue('terminal.complete');
          commandInput.value = '';
          clearCommandSuggestions();
          return;
        }
        if (isCreatorQuery(command)) {
          location.href = '/pages/ozgecmisim.html';
          commandInput.value = '';
          clearCommandSuggestions();
          return;
        }

        // Oracle'a dusmeden once: komut-benzeri bir yazim hatasi mi? "bunu mu demek istedin?"
        const suggestion = navigatorMod?.correct?.(command) || null;
        if (suggestion) {
          printTerminal(`böyle bir komut yok: ${command}\nşunu mu demek istedin? -> ${suggestion}`);
          commandInput.value = '';
          clearCommandSuggestions();
          return;
        }

        pendingOracleQuery = query;
        printTerminal(`Bu bir komut değil: "${query}"\nOracle'a sorayım mı?  evet: oracle yes · hayır: oracle no\nDoğrudan sormak için: ask <soru>`);
        commandInput.value = '';
        clearCommandSuggestions();
      };

      // Ctrl+R ters gecmis aramasi durumu (yazinca sifirlanir).
      let reverseSearch = null; // { needle, index }

      commandInput?.addEventListener('keydown', event => {
        // Teletype suruyorsa herhangi bir tusa basinca aninda tamamlansin (atlanabilir).
        if (terminalTypeTimer !== null) flushTerminalType();
        // Gercek terminal kisayollari (Ctrl+L/U/C/R). Kopyalama (Ctrl+C secimliyken)
        // bozulmasin diye ^C yalniz secim yokken komut iptali sayilir.
        if (event.ctrlKey && !event.altKey && !event.metaKey) {
          const ck = event.key.toLowerCase();
          if (ck === 'l') {
            event.preventDefault();
            emitResult(clearCommand(), 'clear');
            return;
          }
          if (ck === 'u') {
            event.preventDefault();
            commandInput.value = '';
            reverseSearch = null;
            renderCommandSuggestions('');
            return;
          }
          if (ck === 'c' && commandInput.selectionStart === commandInput.selectionEnd) {
            event.preventDefault();
            if (commandInput.value) transcriptEcho(`${commandInput.value}^C`);
            commandInput.value = '';
            reverseSearch = null;
            clearCommandSuggestions();
            return;
          }
          if (ck === 'r') {
            event.preventDefault();
            const log = state.commandLog || [];
            if (!log.length) return;
            if (!reverseSearch) reverseSearch = { needle: commandInput.value.trim(), index: log.length };
            for (let i = reverseSearch.index - 1; i >= 0; i -= 1) {
              if (!reverseSearch.needle || log[i].includes(reverseSearch.needle)) {
                reverseSearch.index = i;
                commandInput.value = log[i];
                renderCommandSuggestions(commandInput.value);
                return;
              }
            }
            reverseSearch.index = log.length; // basa sar (tekrar Ctrl+R en yeniden baslar)
            return;
          }
        }
        // Hafif tus-tik sesi (yalniz tek karakter; audio kapaliysa zaten sessiz).
        if (event.key && event.key.length === 1) audioCue('terminal.suggest');
        const matches = matchingCommands(commandInput.value);
        // OUT RUN: gercek-zamanli surus. Oklar HER ZAMAN direksiyon/gaz/fren olur,
        // boylece giris alaninda stray karakter olsa bile direksiyon kilitlenmez.
        // Space (gaz) ve form-gonderme yalniz giris bos iken yakalanir; "outrun quit"
        // 'o' ile basladigi icin yazimla cakismaz.
        if (outrunMod?.isActive()) {
          if (event.key === 'ArrowLeft') { event.preventDefault(); outrunMod.setKey('left', true); return; }
          if (event.key === 'ArrowRight') { event.preventDefault(); outrunMod.setKey('right', true); return; }
          if (event.key === 'ArrowUp') { event.preventDefault(); outrunMod.setKey('accel', true); return; }
          if (event.key === 'ArrowDown') { event.preventDefault(); outrunMod.setKey('brake', true); return; }
          if (!commandInput.value.trim()) {
            if (event.key === ' ') { event.preventDefault(); outrunMod.setKey('accel', true); return; }
            if (event.key === 'Enter') { event.preventDefault(); return; } // form gondermeyi engelle
          }
        }
        // PIPE: oklar HER ZAMAN imleci tasir (giris alaninda stray karakter olsa bile
        // kontroller kilitlenmesin). Eylem kisayollari (R/SPACE cevir, F akit, X dump,
        // Q cik, ENTER kaynak) yalniz giris bos iken calisir. "pipe ..." komutlari 'p'
        // ile basladigi icin bu harf kisayollariyla cakismaz; yazi yazmak serbest kalir.
        if (pipeMod?.isActive()) {
          if (event.key === 'ArrowUp') { event.preventDefault(); pipeMod.moveCursor(-1, 0); return; }
          if (event.key === 'ArrowDown') { event.preventDefault(); pipeMod.moveCursor(1, 0); return; }
          if (event.key === 'ArrowLeft') { event.preventDefault(); pipeMod.moveCursor(0, -1); return; }
          if (event.key === 'ArrowRight') { event.preventDefault(); pipeMod.moveCursor(0, 1); return; }
          if (!commandInput.value.trim()) {
            const key = event.key.toLowerCase();
            if (key === ' ' || key === 'r') { event.preventDefault(); if (commandOutput) commandOutput.textContent = pipeMod.rotate(); return; }
            if (key === 'f') { event.preventDefault(); if (commandOutput) commandOutput.textContent = pipeMod.flow(); return; }
            if (key === 'x') { event.preventDefault(); if (commandOutput) commandOutput.textContent = pipeMod.dump(); return; }
            if (key === 'q') { event.preventDefault(); printTerminal(pipeMod.command('quit')); return; }
            if (event.key === 'Enter') { event.preventDefault(); if (commandOutput) commandOutput.textContent = pipeMod.place(); return; }
          }
        }
        if (event.key === 'Enter') {
          event.preventDefault();
          const selected = currentSuggestions[activeSuggestionIndex];
          if (isPersonalAliasCommand(commandInput.value)) {
            runCommand(commandInput.value);
          } else if (suggestionSelectionExplicit && selected) {
            applySuggestion(selected, true);
          } else if (selected && normalizeCommand(commandInput.value) !== normalizeCommand(selected.value)) {
            applySuggestion(selected);
          } else {
            runCommand(commandInput.value);
          }
        } else if (event.key === 'Tab' && !event.shiftKey && matches.length) {
          event.preventDefault();
          applySuggestion(matches[activeSuggestionIndex] || matches[0]);
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          if (currentSuggestions.length && commandInput.value.trim()) {
            activeSuggestionIndex = (activeSuggestionIndex - 1 + currentSuggestions.length) % currentSuggestions.length;
            suggestionSelectionExplicit = true;
            syncActiveSuggestion();
            return;
          }
          const history = state.commandLog || [];
          if (!history.length) return;
          commandHistoryIndex = commandHistoryIndex < 0 ? history.length - 1 : Math.max(0, commandHistoryIndex - 1);
          commandInput.value = history[commandHistoryIndex] || '';
          renderCommandSuggestions(commandInput.value);
        } else if (event.key === 'ArrowDown') {
          event.preventDefault();
          if (currentSuggestions.length && commandInput.value.trim()) {
            activeSuggestionIndex = (activeSuggestionIndex + 1) % currentSuggestions.length;
            suggestionSelectionExplicit = true;
            syncActiveSuggestion();
            return;
          }
          const history = state.commandLog || [];
          if (!history.length) return;
          commandHistoryIndex = commandHistoryIndex >= history.length - 1 ? -1 : commandHistoryIndex + 1;
          commandInput.value = commandHistoryIndex === -1 ? '' : history[commandHistoryIndex];
          renderCommandSuggestions(commandInput.value);
        } else if (event.key === 'Escape') {
          closeCommand();
        }
      });

      // OUT RUN: tus birakildiginda kontrol bayragini sifirla.
      commandInput?.addEventListener('keyup', event => {
        if (!outrunMod?.isActive()) return;
        if (event.key === 'ArrowLeft') outrunMod.setKey('left', false);
        else if (event.key === 'ArrowRight') outrunMod.setKey('right', false);
        else if (event.key === 'ArrowUp' || event.key === ' ') outrunMod.setKey('accel', false);
        else if (event.key === 'ArrowDown') outrunMod.setKey('brake', false);
      });
      // Odak/sekme kaybinda yapisik tus kalmasin.
      commandInput?.addEventListener('blur', () => { outrunMod?.clearInput(); });

      commandInput?.addEventListener('input', (event) => {
        commandHistoryIndex = -1;
        activeSuggestionIndex = 0;
        suggestionSelectionExplicit = false;
        reverseSearch = null;
        renderCommandSuggestions(event.currentTarget.value);
      });

      document.querySelectorAll('.command-trigger').forEach(trigger => {
        trigger.addEventListener('click', () => {
          openCommand();
          runCommand(trigger.dataset.command || '');
        });
      });

      // Giris komutu OPSIYONEL: data-entry-command yoksa terminal TEMIZ acilir.
      // Onceden 'basla' varsayilandi ve buton her acilista 20+ satirlik rehberi
      // basiyordu — panelin ust satirlari yukari kaciyordu. Rehber isteyen yazar.
      commandLaunch?.addEventListener('click', () => { openCommand(); const entry = commandLaunch.dataset.entryCommand; if (entry && !currentAddress()) runCommand(entry); });
      mobileCommandButton?.addEventListener('click', openCommand);
      commandClose?.addEventListener('click', closeCommand);
      accessChipButton?.addEventListener('click', () => {
        if (!authState.granted) {
          requestLogin();
          return;
        }
        location.href = '/account/auth.html';
      });

      window.addEventListener('convivium:audio-state', event => {
        if (typeof event.detail?.enabled !== 'boolean') return;
        audioEnabled = event.detail.enabled;
        if (!audioEnabled) radioMod?.stop();
        if (soundToggle) {
          soundToggle.textContent = audioEnabled ? 'audio on' : 'audio off';
          soundToggle.setAttribute('aria-pressed', String(audioEnabled));
        }
        persistUserPreferences({ audioEnabled });
      });

      window.addEventListener('bugy-v4:state', event => {
        const detail = event.detail || {};
        persistUserPreferences({
          bugyEngine: detail.active ? 'v4' : currentPreferenceSnapshot().bugyEngine,
          bugyV4Skin: detail.skin || localStorage.getItem('convivium.bugy.v4.skin') || 'clippy'
        });
      });

      window.addEventListener('bugy-v3:state', event => {
        const detail = event.detail || {};
        persistUserPreferences({
          bugyEngine: detail.active ? 'v3' : currentPreferenceSnapshot().bugyEngine,
          bugyV3Skin: detail.skin || localStorage.getItem('convivium.bugy.v3.skin') || 'classic'
        });
      });

      window.addEventListener('bugy-v2:state', event => {
        const detail = event.detail || {};
        persistUserPreferences({
          bugyEngine: detail.active ? 'v2' : currentPreferenceSnapshot().bugyEngine,
          bugyV2Skin: detail.skin || localStorage.getItem('convivium.bugy.v2.skin') || 'classic'
        });
      });

      window.addEventListener('deb:state', event => {
        const detail = event.detail || {};
        persistUserPreferences({
          debActive: Boolean(detail.active),
          debDetailOpen: Boolean(detail.detailOpen)
        });
      });

      window.addEventListener('beforeunload', () => {
        persistUserPreferences();
      });

      window.addEventListener('pointermove', event => {
        const x = Math.round((event.clientX / window.innerWidth) * 100);
        const y = Math.round((event.clientY / window.innerHeight) * 100);
        pointer = { x: event.clientX, y: event.clientY };
        document.body.style.setProperty('--mx', `${x}%`);
        document.body.style.setProperty('--my', `${y}%`);
      }, { passive: true });

      document.addEventListener('keydown', event => {
        if (screenSaverMod?.isActive()) {
          // Koruyucuyu baslatan Enter komut girisinden kabarciklanip buraya
          // ayni anda ulasir; acan tusun koruyucuyu kapatmasina izin verme.
          if (event.target === commandInput) return;
          event.preventDefault();
          screenSaverMod.close();
          return;
        }
        if (event.target.matches('input, textarea')) return;
        const key = event.key.toLowerCase();
        if (key === '?' || (event.ctrlKey && key === 'k')) {
          event.preventDefault();
          openCommand();
        } else if (key === 'escape') {
          closeCommand();
          document.querySelectorAll('.journey-gate.is-open').forEach(gate => {
            gate.classList.remove('is-open');
            updateGateButton(gate);
          });
        } else if (event.altKey && !event.ctrlKey && !event.metaKey) {
          // event.code: macOS'ta Option+D event.key olarak '∂' verir, harf hic
          // eslesmez. Alt+D (adres cubugu) ve Alt+F (menu) Windows/Linux'ta
          // tarayicinindir; orada bu ikisine dokunulmaz.
          const letter = /^Key[A-Z]$/.test(event.code) ? event.code.slice(3).toLowerCase() : '';
          if ((letter === 'd' || letter === 'f') && !/Mac|iP(hone|ad|od)/.test(navigator.platform || navigator.userAgent)) return;
          if (letter === 'd') location.href = '/pages/makaleler.html';
          else if (letter === 'l') location.href = '/games/cyberpunk-logic-game.html';
          else if (letter === 't') location.href = '/games/three-body-signal.html';
          else if (letter === 'b') location.href = '/games/ash-runner.html';
          else if (letter === 'f') location.href = '/games/neon-river.html';
          else if (letter === 'm') scrollToSection('map', 'signal map');
          else if (letter === 'n') scrollToSection('notes', 'field notes');
          else if (letter === 'a') location.href = '/account/auth.html';
        }
      });

      document.querySelectorAll('a, button').forEach(item => {
        item.addEventListener('mouseenter', () => pulse(250, 0.035));
      });

      const resizeCanvas = () => {
        if (!canvas || !context) return;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(window.innerWidth * ratio);
        canvas.height = Math.floor(window.innerHeight * ratio);
        canvas.style.width = `${window.innerWidth}px`;
        canvas.style.height = `${window.innerHeight}px`;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        nodes = Array.from({ length: window.innerWidth < 700 ? 28 : 54 }, (_, index) => ({
          x: (index * 173) % window.innerWidth,
          y: (index * 97) % window.innerHeight,
          vx: (((index * 13) % 9) - 4) * 0.08,
          vy: (((index * 17) % 9) - 4) * 0.08
        }));
      };

      const drawProtocolConnections = () => {
        const route = ['origin', ...(state.opened || [])];
        const uniqueRoute = [...new Set(route)]
          .map(id => document.querySelector(`[data-signal-node="${id}"]`))
          .filter(Boolean);
        if (uniqueRoute.length < 2) return;

        context.save();
        context.lineWidth = 1;
        context.strokeStyle = 'rgba(0, 234, 255, 0.26)';
        context.shadowColor = 'rgba(0, 234, 255, 0.52)';
        context.shadowBlur = 10;
        context.beginPath();
        uniqueRoute.forEach((node, index) => {
          const box = node.getBoundingClientRect();
          const x = box.left + box.width / 2;
          const y = box.top + box.height / 2;
          if (index === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        });
        context.stroke();
        context.restore();
      };

      let mapRaf = 0;
      const drawMap = () => {
        if (!canvas || !context) return;
        context.clearRect(0, 0, window.innerWidth, window.innerHeight);
        context.lineWidth = 1;
        nodes.forEach(node => {
          node.x += node.vx;
          node.y += node.vy;
          if (node.x < 0 || node.x > window.innerWidth) node.vx *= -1;
          if (node.y < 0 || node.y > window.innerHeight) node.vy *= -1;

          const dx = node.x - pointer.x;
          const dy = node.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 220) {
            context.strokeStyle = `rgba(0, 234, 255, ${Math.max(0, 1 - distance / 220) * 0.18})`;
            context.beginPath();
            context.moveTo(node.x, node.y);
            context.lineTo(pointer.x, pointer.y);
            context.stroke();
          }

          context.fillStyle = 'rgba(0,255,102,0.34)';
          context.fillRect(node.x, node.y, 1.4, 1.4);
        });
        drawProtocolConnections();
        if (!document.hidden && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) mapRaf = requestAnimationFrame(drawMap);
      };

      updateAccess();
      if (state.unlocked?.length) {
        state.unlocked.forEach(id => {
          const gate = document.getElementById(id);
          if (gate) {
            gate.classList.add('is-unlocked');
            updateGateButton(gate);
          }
        });
      }
      if (state.opened?.length) {
        state.opened.forEach(id => document.getElementById(id)?.classList.add('is-visited'));
      }
      if (state.visits > 1 && consoleLine) consoleLine.textContent = 'returning signal detected';
      updateOsSnapshot(state.level, state.visits > 1 ? 'returning.signal' : signals[0]);
      const offlineNode = readOfflineNode();
      if (offlineNode.solved) {
        state.offlineNode = true;
        state.opened = [...new Set([...(state.opened || []), 'hidden'])];
        award(Math.max(state.level, 3));
        if (!offlineNode.welcomed && navigator.onLine) {
          if (consoleLine) consoleLine.textContent = 'blackout packet delivered / type blackout';
          if (microOracle) microOracle.textContent = 'offline node returned';
          updateOsSnapshot(state.level, 'blackout.seed');
          writeOfflineNode({ welcomed: true, welcomedAt: new Date().toISOString() });
        }
      }
      // Gunluk ilk ziyaret shard'i (lokal gun; sessiz ve kucuk).
      const shardDay = new Date().toISOString().slice(0, 10);
      if (state.lastShardDay !== shardDay) {
        state.lastShardDay = shardDay;
        awardShards(2, 'günün ilk ziyareti');
      }
      renderProtocolSurfaces();
      persist();
      resizeCanvas();
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) drawMap();
      document.addEventListener('visibilitychange', () => { cancelAnimationFrame(mapRaf); if (!document.hidden && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) drawMap(); });
      window.addEventListener('resize', resizeCanvas);
      window.addEventListener('resize', () => {
        if (!screenSaverMod?.isActive()) return;
        screenSaverMod.handleResize();
      });
      refreshAuthState();
})();
