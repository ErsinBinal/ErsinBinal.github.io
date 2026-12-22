/**
 * Convivium - guc katmani (shutdown / restart / boot ekrani).
 * home-protocol.js icinden cikarilmis modul; davranis ve metinler aynen
 * korunur. createPower(deps) fabrikasi ile kurulur.
 *
 * Kabuk durumu (komut zamanlayicilari, mesgul isareti, son odak) protokolde
 * kalir; modul onlara yalniz deps uzerinden dokunur.
 * (c) 2026 Ersin Binal - https://ersinbinal.github.io
 */
(() => {
  'use strict';

  window.ConviviumHome = window.ConviviumHome || {};

  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const shutdownLines = () => [
    'CONVIVIUM DOS/86 SHUTDOWN',
    'REQUEST: visitor command accepted',
    'DISPLAY: switching to monochrome console',
    'PUBLIC SESSION: volatile interface only',
    'FILES: no local file handles mounted',
    'SECRETS: unavailable in browser runtime',
    'AI: external oracle channel closed',
    'NET: worker route released',
    'CACHE: static assets left untouched',
    'MEM: command buffer cleared',
    'POWER: phosphor decay started',
    '',
    'It is now safe to stop reading this screen.'
  ];

  const bootLines = () => [
    'CONVIVIUM BIOS 0.86',
    'POST: display adapter online',
    'RAM: public interface map checked',
    'DISK: static page image found',
    'SEC: private mounts skipped',
    'NET: optional oracle route on standby',
    'UI: terminal shell warming',
    'SCAN: green phosphor stable',
    'BOOT: returning to Convivium'
  ];

  const restartLines = () => [
    'CONVIVIUM DOS/86 RESTART',
    'REQUEST: warm reboot accepted',
    'DISPLAY: saving public interface state',
    'FILES: no local file handles mounted',
    'SECRETS: unavailable in browser runtime',
    'AI: oracle channel paused',
    'MEM: command buffer cleared',
    'POWER: cycling display bus',
    '',
    'Restarting...'
  ];

  window.ConviviumHome.createPower = (deps = {}) => {
    const {
      pulse,
      isAudioEnabled,
      closeCommand,
      setCommandBusy,
      persistUserPreferences,
      clearCommandTimers,
      getLastFocused,
      mobileCommandButton
    } = deps;

    let powerOverlay = null;
    let powerSequenceTimers = [];

    const playPowerSound = (mode) => {
      if (!isAudioEnabled()) return;
      window.ConviviumSFX?.[mode]?.();
    };

    const clearPowerTimers = () => {
      powerSequenceTimers.forEach(timer => window.clearTimeout(timer));
      powerSequenceTimers = [];
    };

    const ensurePowerOverlay = () => {
      if (powerOverlay) return powerOverlay;
      powerOverlay = document.createElement('button');
      powerOverlay.type = 'button';
      powerOverlay.className = 'power-overlay';
      powerOverlay.setAttribute('aria-label', 'Convivium power screen');
      powerOverlay.innerHTML = [
        '<span class="power-scan" aria-hidden="true"></span>',
        '<span class="power-brand" aria-hidden="true">Convivium</span>',
        '<span class="power-mode" aria-hidden="true">POWER</span>',
        '<span class="power-sidecar" aria-hidden="true">',
        '  <span>CRT: SYNC</span>',
        '  <span>BUS: PUBLIC</span>',
        '  <span>KEYS: LOCKED</span>',
        '</span>',
        '<span class="power-terminal" aria-live="polite"></span>',
        '<span class="power-footer" aria-hidden="true">',
        '  <span>640K PUBLIC MEMORY</span>',
        '  <span>NO PRIVATE MOUNTS</span>',
        '  <span>STATIC PAGE IMAGE</span>',
        '</span>',
        '<span class="power-restart">click to restart</span>'
      ].join('');
      powerOverlay.addEventListener('click', () => {
        if (powerOverlay?.classList.contains('is-off')) renderPowerBoot();
      });
      document.body.appendChild(powerOverlay);
      return powerOverlay;
    };

    const setPowerMode = (label) => {
      const mode = ensurePowerOverlay().querySelector('.power-mode');
      if (mode) mode.textContent = label;
    };

    const renderPowerLines = (lines, done) => {
      const overlay = ensurePowerOverlay();
      const terminal = overlay.querySelector('.power-terminal');
      if (!terminal) return;
      clearPowerTimers();
      terminal.textContent = '';
      const stepMs = reduceMotion() ? 1 : 145;

      lines.forEach((_, index) => {
        const timer = window.setTimeout(() => {
          terminal.textContent = lines.slice(0, index + 1).join('\n');
          terminal.scrollTop = terminal.scrollHeight;
          pulse(index % 2 ? 180 : 240, 0.028);
          if (index === lines.length - 1) done?.();
        }, stepMs * index);
        powerSequenceTimers.push(timer);
      });
    };

    const renderPowerBoot = () => {
      const overlay = ensurePowerOverlay();
      setPowerMode('BOOT');
      overlay.classList.remove('is-off', 'is-shutting-down');
      overlay.classList.add('is-active', 'is-booting');
      document.body.classList.add('power-state-active');
      playPowerSound('boot');
      renderPowerLines(bootLines(), () => {
        const timer = window.setTimeout(() => {
          overlay.classList.remove('is-active', 'is-booting');
          document.body.classList.remove('power-state-active');
          setCommandBusy(false);
          persistUserPreferences({ powerState: 'ready' });
          const lastFocusedElement = getLastFocused();
          if (lastFocusedElement && document.contains(lastFocusedElement) && typeof lastFocusedElement.focus === 'function') {
            lastFocusedElement.focus();
          } else {
            mobileCommandButton?.focus();
          }
          pulse(420, 0.06);
        }, reduceMotion() ? 80 : 820);
        powerSequenceTimers.push(timer);
      });
    };

    const shutdownCommand = () => {
      const overlay = ensurePowerOverlay();
      setPowerMode('SHUTDOWN');
      setCommandBusy(true);
      closeCommand();
      overlay.classList.remove('is-off', 'is-booting');
      overlay.classList.add('is-active', 'is-shutting-down');
      document.body.classList.add('power-state-active');
      playPowerSound('shutdown');
      renderPowerLines(shutdownLines(), () => {
        const timer = window.setTimeout(() => {
          overlay.classList.remove('is-shutting-down');
          overlay.classList.add('is-off');
          setPowerMode('OFFLINE');
          const terminal = overlay.querySelector('.power-terminal');
          if (terminal) terminal.textContent = '';
          persistUserPreferences({ powerState: 'off' });
          pulse(90, 0.1);
        }, reduceMotion() ? 80 : 720);
        powerSequenceTimers.push(timer);
      });
      return 'shutdown sequence accepted';
    };

    const restartCommand = () => {
      const overlay = ensurePowerOverlay();
      setPowerMode('RESTART');
      setCommandBusy(true);
      closeCommand();
      overlay.classList.remove('is-off');
      overlay.classList.add('is-active', 'is-booting');
      document.body.classList.add('power-state-active');
      playPowerSound('restart');
      renderPowerLines(restartLines(), () => {
        const timer = window.setTimeout(renderPowerBoot, reduceMotion() ? 80 : 540);
        powerSequenceTimers.push(timer);
      });
      return 'restart sequence accepted';
    };

    // Kayitli "kapali" tercihini animasyonsuz geri yukler.
    const restorePowerOff = () => {
      const overlay = ensurePowerOverlay();
      clearCommandTimers();
      clearPowerTimers();
      setPowerMode('OFFLINE');
      overlay.classList.remove('is-active', 'is-booting', 'is-shutting-down');
      overlay.classList.add('is-off');
      const terminal = overlay.querySelector('.power-terminal');
      if (terminal) terminal.textContent = '';
      document.body.classList.add('power-state-active');
      setCommandBusy(false);
    };

    return {
      shutdown: shutdownCommand,
      restart: restartCommand,
      restoreOff: restorePowerOff,
      isOff: () => Boolean(powerOverlay?.classList.contains('is-off')),
      isRunning: () => Boolean(powerOverlay?.classList.contains('is-active') || powerOverlay?.classList.contains('is-off'))
    };
  };
})();
