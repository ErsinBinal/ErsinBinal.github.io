(() => {
  'use strict';

  const root = window.ConviviumHome = window.ConviviumHome || {};

  const freezeEntry = (entry) => Object.freeze({
    ...entry,
    aliases: Object.freeze([...entry.aliases])
  });

  const routeCommandRegistry = Object.freeze([
    {
      command: 'home',
      description: 'sayfanın en başına döner',
      aliases: ['origin', 'start', 'baslangic', 'başlangıç'],
      kind: 'origin'
    },
    {
      command: 'open dossier',
      description: 'yazılar ve notlar',
      aliases: ['dossier', 'makaleler', 'makale', 'articles'],
      routeKey: 'dossier',
      fallback: '/pages/makaleler.html'
    },
    {
      command: 'run logic',
      description: 'Cyberpunk Logic oyununu açar',
      aliases: ['logic', 'cyberpunk logic', 'logic game', 'mantik', 'mantık'],
      routeKey: 'logic',
      fallback: '/games/cyberpunk-logic-game.html'
    },
    {
      command: 'run signal',
      description: 'Üç Güneş Sinyali oyununu açar',
      aliases: ['signal game', 'three body', 'three body signal', 'uc gunes', 'üç güneş', 'uc cisim', 'üç cisim', 'relay'],
      routeKey: 'signal',
      fallback: '/games/three-body-signal.html'
    },
    {
      command: 'run ash',
      description: 'Kül Hattı oyununu açar',
      aliases: ['ash', 'ash runner', 'scrap', 'brawler'],
      routeKey: 'ash',
      fallback: '/games/ash-runner.html'
    },
    {
      command: 'run ash2',
      description: 'Kül Hattı II: Yörünge oyununu açar',
      aliases: ['ash2', 'ash runner 2', 'kul hatti 2', 'kül hattı 2', 'yorunge', 'yörünge'],
      routeKey: 'ash2',
      fallback: '/games/ash-runner-2.html'
    },
    {
      command: 'run flow',
      description: 'Neon River oyununu açar',
      aliases: ['flow', 'neon river', 'river'],
      routeKey: 'flow',
      fallback: '/games/neon-river.html'
    },
    {
      command: 'run serpent',
      description: 'Neon Serpent (yılan) oyununu açar',
      aliases: ['serpent', 'snake', 'yilan', 'yılan', 'neon serpent'],
      routeKey: 'serpent',
      fallback: '/games/neon-serpent.html'
    },
    {
      command: 'run crude',
      description: 'Crude Buster oyununu açar (iki kişi de oynanır)',
      aliases: ['crude', 'crude buster', 'buster', 'coop', 'co-op', 'beat em up'],
      routeKey: 'crude',
      fallback: '/games/crude-buster.html'
    },
    {
      command: 'dart',
      description: 'dart skor tablosunu açar',
      aliases: ['skorbord', 'scoreboard', 'dart skorbord', 'dart skor', 'scores'],
      routeKey: 'dart',
      fallback: '/tools/dart-skorbord.html'
    },
    {
      command: 'bartender',
      description: 'canının çektiği kokteyli bulur',
      aliases: ['bar', 'cocktail', 'kokteyl'],
      routeKey: 'bartender',
      fallback: '/tools/bartender.html'
    },
    {
      command: 'barista',
      description: 'canının çektiği kahveyi bulur',
      aliases: ['coffee', 'kahve'],
      routeKey: 'barista',
      fallback: '/tools/barista.html'
    },
    {
      command: 'realists bar',
      description: 'The Realists Bar\'ı açar',
      aliases: ['the realists bar', 'realists'],
      routeKey: 'realistsBar',
      fallback: '/tools/the-realists-bar.html'
    },
    {
      command: 'open oracle',
      description: 'Oracle\'ı açar',
      aliases: ['the oracle', 'oracle page'],
      routeKey: 'oracle',
      fallback: '/oracle/'
    },
    {
      command: 'paradox',
      description: 'Paradox Terminal\'i açar',
      aliases: ['paradox terminal', 'terminal'],
      routeKey: 'paradox',
      fallback: '/tools/paradox-terminal.html'
    },
    {
      command: 'ekol',
      description: 'Ekol Aynası: hangi düşünceye yakınsın?',
      aliases: ['ayna', 'ekol aynasi', 'ekol aynası', 'mirror', 'schools'],
      routeKey: 'ekolAynasi',
      fallback: '/tools/ekol-aynasi.html'
    },
    {
      command: 'moto',
      description: 'Demir At Terazisi: motosikletleri karşılaştırır',
      aliases: ['kiyas', 'kıyas', 'terazi', 'motor', 'motosiklet', 'demir at', 'moto kiyas'],
      routeKey: 'demirAt',
      fallback: '/tools/demir-at.html'
    },
    {
      command: 'bugy studio',
      description: 'Bugy Studio\'yu açar',
      aliases: ['bugy lab', 'studio bugy', 'pet studio'],
      routeKey: 'bugyStudio',
      fallback: '/tools/bugy-studio.html'
    },
    {
      command: 'about',
      description: 'siteyi yapan kim, özgeçmişi',
      aliases: [
        'ozgecmis',
        'özgeçmiş',
        'cv',
        'profile',
        'bu siteyi kim yaptı',
        'bu siteyi kim yapti',
        'bu sayfayı kim yaptı',
        'bu sayfayi kim yapti',
        'seni kim yaptı',
        'seni kim yapti',
        'siteyi kim yaptı',
        'siteyi kim yapti',
        'sayfayı kim yaptı',
        'sayfayi kim yapti',
        'site sahibi kim',
        'kim yaptı',
        'kim yapti'
      ],
      routeKey: 'profile',
      fallback: '/pages/ozgecmisim.html'
    },
    {
      command: 'access',
      description: 'giriş sayfasını açar',
      aliases: ['login', 'auth', 'giris', 'giriş'],
      routeKey: 'auth',
      fallback: '/account/auth.html'
    },
    {
      command: 'dashboard',
      description: 'panelini açar',
      aliases: ['dash', 'panel'],
      routeKey: 'dashboard',
      fallback: '/account/dashboard.html'
    },
    {
      command: 'admin',
      description: 'yönetim sayfasını açar',
      aliases: ['manage', 'yonetim', 'yönetim'],
      routeKey: 'admin',
      fallback: '/admin/'
    },
    {
      command: 'universe',
      description: 'Universe-2 oyununu açar',
      aliases: ['universe 2', 'u2', 'evren'],
      routeKey: 'universe',
      fallback: '/games/universe-2.html'
    },
    {
      command: 'open manifest',
      description: 'sitenin manifest dosyasını açar',
      aliases: ['manifest file'],
      href: 'manifest.json'
    },
    {
      command: 'hologram',
      description: '3D kalıntıların olduğu Hologram Kasası\'nı açar',
      aliases: ['holo', 'holo scan', 'hologram kasasi', 'kasada tara'],
      routeKey: 'holo',
      fallback: '/holo/'
    },
    {
      command: 'esyalar',
      description: 'Kurtarılmış Eşyalar sayfasını açar',
      aliases: ['envanter', 'buluntular', 'sinyal envanteri', 'kurtarilmis esyalar'],
      routeKey: 'arsiv',
      fallback: '/arsiv/'
    }
  ].map(freezeEntry));

  function createRouteCommands({ route, goTo, scrollToOrigin } = {}) {
    if (typeof route !== 'function' || typeof goTo !== 'function' || typeof scrollToOrigin !== 'function') {
      throw new TypeError('createRouteCommands: route, goTo ve scrollToOrigin fonksiyonlari zorunludur');
    }

    return routeCommandRegistry.map((entry) => {
      let action = scrollToOrigin;

      if (entry.kind !== 'origin') {
        const href = entry.href || route(entry.routeKey, entry.fallback);
        action = goTo(href);
      }

      return {
        command: entry.command,
        description: entry.description,
        aliases: [...entry.aliases],
        action
      };
    });
  }

  root.routeCommandRegistry = routeCommandRegistry;
  root.createRouteCommands = createRouteCommands;
})();
