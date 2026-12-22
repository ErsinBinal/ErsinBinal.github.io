(function() {
  'use strict';

  // Kilavuzlar assets/js/guide-kilavuz.js icinde: statik /y/ sayfalarini
  // ureten build-icerik.js de ayni dosyayi okur, metin iki yerde durmaz.

  const state = {
    kind: 'all',
    all: [],
    filtered: [],
    activeSlug: '',
    topic: 'all',
    query: ''
  };

  const topicRules = [
    // Kullanim Kilavuzu kendi klasoru olarak durur. EN BASTA olmali: asagidaki
    // 'rehber' kurali da 'kilavuz' kelimesini yakaliyor ve ilk eslesen kazaniyor.
    { key: 'kilavuz', label: 'Kullanım Kılavuzu', pattern: /kullan[ıi]m k[ıi]lavuzu/i },
    { key: 'rehber', label: 'Rehber', pattern: /rehber|guide|how to play|kullanim|kilavuz|terminal|score|dashboard|oturum/i },
    { key: 'oyun', label: 'Oyun', pattern: /oyun|game|play|arcade|runner|serpent|river|pipe|outrun|logic|signal/i },
    { key: 'uygulama', label: 'Uygulama', pattern: /uygulama|app|oracle|barista|bartender|paradox|ekol|tool/i },
    { key: 'gelir', label: 'Gelir', pattern: /gelir|fiyat|abonelik|pricing|saas|model/i },
    { key: 'yapay-zeka', label: 'Yapay Zeka', pattern: /yapay zeka|ai|yz|otomasyon|veri analizi/i },
    { key: 'platform', label: 'Platform', pattern: /platform|pazaryeri|ekosistem|e-ticaret/i },
    { key: 'donusum', label: 'Dönüşüm', pattern: /donusum|strateji|operasyon|musteri/i }
  ];

  const allowedTags = new Set([
    'A', 'ABBR', 'B', 'BLOCKQUOTE', 'BR', 'CODE', 'DIV', 'EM', 'FIGCAPTION',
    'FIGURE', 'H2', 'H3', 'H4', 'HR', 'I', 'IFRAME', 'IMG', 'LI', 'OL',
    'P', 'PICTURE', 'PRE', 'SECTION', 'SOURCE', 'SPAN', 'STRONG', 'TABLE', 'TBODY',
    'TD', 'TH', 'THEAD', 'TR', 'UL', 'VIDEO'
  ]);

  const allowedAttrs = new Set([
    'allow', 'allowfullscreen', 'alt', 'class', 'controls', 'decoding',
    'height', 'href', 'loading', 'poster', 'referrerpolicy', 'rel',
    'sandbox', 'src', 'srcset', 'target', 'title', 'type', 'width'
  ]);

  function qs(selector) {
    return document.querySelector(selector);
  }

  // Duz metin cikarimi ETKISIZ bir belgede yapilir. Canli belgede bir div'e
  // innerHTML vermek, div bagli olmasa bile <img onerror> calistirir; ham
  // veritabani icerigi buraya sanitizeHtml'den ONCE geliyor.
  function stripHtml(value) {
    const doc = new DOMParser().parseFromString(String(value || ''), 'text/html');
    return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[char]));
  }

  function isSafeUrl(value, mediaOnly) {
    const raw = String(value || '').trim();
    if (!raw) return false;
    if (raw.startsWith('/') || raw.startsWith('#')) return true;
    if (raw.startsWith('data:image/')) return mediaOnly !== false;
    try {
      const url = new URL(raw, window.location.origin);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
      if (mediaOnly && url.origin !== window.location.origin) {
        return /(^|\.)youtube\.com$|(^|\.)youtube-nocookie\.com$|(^|\.)vimeo\.com$|(^|\.)supabase\.co$|images\.unsplash\.com$|cdn\.jsdelivr\.net$/i.test(url.hostname);
      }
      return true;
    } catch (error) {
      return false;
    }
  }

  function sanitizeHtml(html) {
    const template = document.createElement('template');
    template.innerHTML = String(html || '');

    [...template.content.querySelectorAll('*')].forEach((node) => {
      if (!allowedTags.has(node.tagName)) {
        node.replaceWith(...node.childNodes);
        return;
      }

      [...node.attributes].forEach((attr) => {
        const name = attr.name.toLowerCase();
        if (name.startsWith('on') || !allowedAttrs.has(name)) {
          node.removeAttribute(attr.name);
          return;
        }

        if ((name === 'href' || name === 'src' || name === 'poster') && !isSafeUrl(attr.value, name !== 'href')) {
          node.removeAttribute(attr.name);
        }
      });

      if (node.tagName === 'A') {
        node.setAttribute('rel', 'noopener noreferrer');
      }

      if (node.tagName === 'IMG') {
        node.setAttribute('loading', 'lazy');
        node.setAttribute('decoding', 'async');
        if (!node.classList.contains('responsive')) node.classList.add('responsive');
      }

      if (node.tagName === 'IFRAME') {
        const src = node.getAttribute('src') || '';
        const ok = /youtube\.com\/embed|youtube-nocookie\.com\/embed|player\.vimeo\.com\/video/i.test(src);
        if (!ok) {
          node.remove();
          return;
        }
        node.setAttribute('loading', 'lazy');
        node.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        node.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
      }
    });

    return template.innerHTML;
  }

  function slugify(value) {
    if (window.ConviviumBackend?.slugify) return window.ConviviumBackend.slugify(value);
    return kaliciSlug(value);
  }

  // scripts/build-icerik.js guvenliSlug'in BIREBIR ikizi: /y/<slug>.html dosya
  // adi bununla uretilir. Biri degisirse oteki de degismeli.
  const TR_HARF = { 'ı': 'i', 'İ': 'i', 'ş': 's', 'Ş': 's', 'ğ': 'g', 'Ğ': 'g' };
  function kaliciSlug(ham) {
    const cevrili = String(ham || '')
      .replace(/[ıİşŞğĞ]/g, (c) => TR_HARF[c])
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (cevrili.length <= 80) return cevrili;
    const kesik = cevrili.slice(0, 80);
    const son = kesik.lastIndexOf('-');
    return (son > 40 ? kesik.slice(0, son) : kesik).replace(/-+$/, '');
  }

  // --- Kalici adresler: omurgadan (assets/data/icerik.json) ------------------
  // Hangi kaydin /y/ sayfasi GERCEKTEN var, onu derleme bilir; tahmin etmiyoruz.
  // Eslesme once veritabani kimligiyle, sonra derlemenin slug kuralıyla.
  // yonlendirme: bozuk eski slug -> dogrusu (tek kaynak build-icerik.js).
  const kaliciAdresler = { id: new Map(), slug: new Map(), yonlendirme: new Map() };

  async function kaliciAdresleriYukle() {
    try {
      const cevap = await withTimeout(
        fetch('/assets/data/icerik.json', { cache: 'no-cache' }), 3000, 'icerik.json zaman asimi');
      if (!cevap.ok) return;
      const omurga = await cevap.json();
      (Array.isArray(omurga?.kayitlar) ? omurga.kayitlar : []).forEach((k) => {
        if (!k || typeof k.yol !== 'string' || !/^\/y\/[a-z0-9-]+\.html$/.test(k.yol)) return;
        if (k.id) kaliciAdresler.id.set(String(k.id), k.yol);
        if (k.slug) kaliciAdresler.slug.set(String(k.slug), k.yol);
      });
      Object.entries(omurga?.yonlendirme || {}).forEach(([eski, yeni]) => {
        kaliciAdresler.yonlendirme.set(eski, String(yeni));
      });
    } catch (error) {
      console.warn('[Convivium] icerik.json okunamadi; kalici adresler gizli:', error);
    }
  }

  function dogruSlug(slug) {
    return kaliciAdresler.yonlendirme.get(kaliciSlug(slug)) || slug;
  }

  function kaliciYol(article, slug) {
    if (article.id && kaliciAdresler.id.has(String(article.id))) {
      return kaliciAdresler.id.get(String(article.id));
    }
    return kaliciAdresler.slug.get(kaliciSlug(slug)) || '';
  }

  function readTime(html) {
    const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
    return `~${Math.max(1, Math.ceil(words / 200))} dk`;
  }

  // --- Icerik turleri --------------------------------------------------------
  // Dort tur, TEK omurga. Menu bu listeden uretilir; sira ekrandaki sira.
  // 'sira' ile isaretli olan kronolojik akis ister (karalama), digerleri
  // baslik listesi.
  const KINDS = [
    { anahtar: 'all',     ad: 'Tümü' },
    { anahtar: 'makale',  ad: 'Makaleler' },
    { anahtar: 'kitap',   ad: 'Kitaplar' },
    { anahtar: 'film',    ad: 'Filmler' },
    { anahtar: 'not',     ad: 'Karalamalar', akis: true },
    // Kilavuz veritabaninda degil, sitenin icinde: terminal rehberleri.
    { anahtar: 'kilavuz', ad: 'Kılavuz' }
  ];
  const KIND_KEYS = new Set(KINDS.map((k) => k.anahtar).filter((k) => k !== 'all'));

  function kindLabel(anahtar) {
    const k = KINDS.find((x) => x.anahtar === anahtar);
    return k ? k.ad : 'Makaleler';
  }

  function normalize(article, index) {
    const content = article.content || article.content_html || '';
    const kind = KIND_KEYS.has(article.kind) ? article.kind : 'makale';
    // Karalamanin basligi olmayabilir — uydurmuyoruz, tarihe birakiyoruz.
    const title = article.title || (kind === 'not' ? '' : `Makale ${index + 1}`);
    const slug = dogruSlug(article.slug || slugify(title) || `${kind}-${index + 1}`);
    const topic = inferTopic({ ...article, content });
    return {
      id: article.id || slug,
      slug,
      kind,
      meta: (article.meta && typeof article.meta === 'object') ? article.meta : {},
      tags: Array.isArray(article.tags) ? article.tags : [],
      title,
      date: article.date || String(article.published_at || article.created_at || '').slice(0, 10) || '',
      summary: article.summary || stripHtml(content).slice(0, 180),
      content,
      topic,
      readTime: readTime(content),
      // Kalici adres YALNIZ omurgada (icerik.json) sayfasi olan kayitta var.
      // Digerleri (kilavuz, yerel taslak, henuz derlenmemis yazi) okuma
      // odasindaki capaya duser: 404'e giden "kalici" adres vermiyoruz.
      yol: kaliciYol(article, slug),
      capa: `/pages/makaleler.html#${encodeURIComponent(slug)}`
    };
  }

  function inferTopic(article) {
    const haystack = `${article.title || ''} ${article.summary || ''} ${stripHtml(article.content || article.content_html || '')}`;
    const rule = topicRules.find((item) => item.pattern.test(haystack));
    return rule ? rule.key : 'notlar';
  }

  function topicLabel(key) {
    if (key === 'all') return 'Tüm Kayıtlar';
    const rule = topicRules.find((item) => item.key === key);
    return rule ? rule.label : 'Notlar';
  }

  function loadLocalArticles() {
    try {
      const parsed = JSON.parse(localStorage.getItem('articles') || '[]');
      if (!Array.isArray(parsed)) return [];
      return parsed.map((item, index) => ({
        id: `local-${index}`,
        slug: item.slug || `local-${index}`,
        title: item.title,
        date: item.date,
        summary: item.summary || stripHtml(item.content || '').slice(0, 180),
        content: item.content
      }));
    } catch (error) {
      console.warn('[Convivium] Local article parse failed:', error);
      return [];
    }
  }

  function mergeArticles(...groups) {
    const seen = new Set();
    const merged = [];
    groups.flat().forEach((article, index) => {
      const normalized = normalize(article, index);
      if (!normalized.slug || seen.has(normalized.slug)) return;
      seen.add(normalized.slug);
      merged.push(normalized);
    });
    return merged.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }

  function latestDate(articles) {
    return articles
      .map((article) => article.date)
      .filter(Boolean)
      .sort((a, b) => String(b).localeCompare(String(a)))[0] || '';
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  // --- Ust panel: uc satir da GERCEK veriye bagli --------------------------
  //
  // Onceki halinde "Okuma" satiri id'siz sabit bir metindi ("Odak modu") ve
  // hicbir zaman degismiyordu. Simdi ucu de yasiyor:
  //   Durum  = arsiv kaynagi + son yayin tarihi
  //   Yazi   = gorunen / toplam (filtre degisince guncellenir)
  //   Okuma  = acik makalenin okuma ilerlemesi
  const panel = { source: 'Hazırlanıyor', latest: '' };

  function renderPanel() {
    setText('articleSource', panel.latest ? `${panel.source} · ${panel.latest}` : panel.source);
    const total = state.all.length;
    const shown = state.filtered.length;
    setText('articleCount', shown === total ? String(total) : `${shown} / ${total}`);
  }

  function updateReadingState() {
    const el = document.getElementById('readingState');
    if (!el) return;
    if (!state.activeSlug) { el.textContent = 'hazır'; return; }
    // Okuyucu paneli overflow:hidden; sayfa kayiyor — ilerleme cubuguyla ayni olcu.
    const doc = document.documentElement;
    const span = doc.scrollHeight - window.innerHeight;
    if (span <= 0) { el.textContent = '%100'; return; }
    const percent = Math.round(Math.min(Math.max(window.scrollY / span, 0), 1) * 100);
    el.textContent = `%${percent}`;
  }

  function setStatus(message) {
    setText('contentSourceStatus', message);
  }

  function withTimeout(promise, ms, message) {
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = window.setTimeout(() => reject(new Error(message)), ms);
    });
    return Promise.race([promise, timeout]).finally(() => window.clearTimeout(timer));
  }

  function mediaFromContent(content) {
    const box = document.createElement('div');
    box.innerHTML = sanitizeHtml(content);
    const img = box.querySelector('img[src]');
    const iframe = box.querySelector('iframe[src]');
    const video = box.querySelector('video[src], video source[src]');
    return {
      image: img ? { src: img.getAttribute('src'), alt: img.getAttribute('alt') || '' } : null,
      video: iframe ? { src: iframe.getAttribute('src'), type: 'iframe' } :
        (video ? { src: video.getAttribute('src'), type: 'video' } : null)
    };
  }

  function generateToc(html) {
    const box = document.createElement('div');
    box.innerHTML = html;
    const headings = [...box.querySelectorAll('h2, h3')];
    if (headings.length < 2) return box.innerHTML;

    const links = headings.map((heading, index) => {
      const id = heading.id || `section-${index + 1}`;
      heading.id = id;
      return `<li class="${heading.tagName === 'H3' ? 'toc-child' : ''}"><a href="#${id}">${escapeHtml(heading.textContent)}</a></li>`;
    }).join('');

    return `<nav class="toc" aria-label="Yazının içindekileri"><h4 class="toc-title">İçindekiler</h4><ul>${links}</ul></nav>${box.innerHTML}`;
  }

  function removeCoverMedia(html, media) {
    if (!media?.image?.src) return html;
    const box = document.createElement('div');
    box.innerHTML = html;
    const image = [...box.querySelectorAll('img[src]')]
      .find((img) => img.getAttribute('src') === media.image.src);
    if (image) {
      const wrapper = image.closest('figure, .article-image, picture') || image;
      wrapper.remove();
    }
    return box.innerHTML;
  }

  // Menu yalniz DOLU turleri gosterir. Bos "Filmler" sekmesi bir vaat degil,
  // bir hayal kirikligi — icerik gelince kendiliginden belirir.
  function renderKindMenu() {
    const mount = qs('#kindMenu');
    if (!mount) return;
    const sayim = {};
    state.all.forEach((a) => { sayim[a.kind] = (sayim[a.kind] || 0) + 1; });

    mount.innerHTML = '';
    KINDS.filter((k) => k.anahtar === 'all' || sayim[k.anahtar])
      .forEach((k) => {
        const adet = k.anahtar === 'all' ? state.all.length : sayim[k.anahtar];
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'kind-tab';
        button.setAttribute('aria-pressed', String(state.kind === k.anahtar));
        button.innerHTML = `<span class="kind-tab-ad"></span><span class="kind-tab-adet"></span>`;
        button.querySelector('.kind-tab-ad').textContent = k.ad;
        button.querySelector('.kind-tab-adet').textContent = String(adet);
        button.addEventListener('click', () => {
          if (state.kind === k.anahtar) return;
          state.kind = k.anahtar;
          state.topic = 'all';   // tur degisince konu suzgeci sifirlanir
          applyFilters();
        });
        mount.appendChild(button);
      });
  }

  function currentKindMeta() {
    return KINDS.find((k) => k.anahtar === state.kind) || KINDS[0];
  }

  function renderFilters() {
    const mount = qs('#topicFilters');
    if (!mount) return;
    // Konu cipleri SECILI TUR icinde uretilir: kitaplara bakarken makale
    // konularini gostermek yanlis bir harita cizer.
    const havuz = state.kind === 'all'
      ? state.all
      : state.all.filter((a) => a.kind === state.kind);
    const topics = ['all', ...new Set(havuz.map((article) => article.topic))];
    mount.hidden = topics.length <= 2;   // tek konu varsa cip gurultu
    mount.innerHTML = '';
    topics.forEach((topic) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'filter-chip';
      button.textContent = topicLabel(topic);
      button.setAttribute('aria-pressed', String(state.topic === topic));
      button.addEventListener('click', () => {
        state.topic = topic;
        applyFilters();
      });
      mount.appendChild(button);
    });
  }

  function applyFilters() {
    const query = state.query.trim().toLowerCase();
    state.filtered = state.all.filter((article) => {
      const kindOk = state.kind === 'all' || article.kind === state.kind;
      const topicOk = state.topic === 'all' || article.topic === state.topic;
      const havuz = `${article.title} ${article.summary} ${stripHtml(article.content)} `
        + `${article.tags.join(' ')} ${Object.values(article.meta).join(' ')}`;
      const queryOk = !query || havuz.toLowerCase().includes(query);
      return kindOk && topicOk && queryOk;
    });

    renderKindMenu();
    renderFilters();
    renderList();

    if (!state.filtered.some((article) => article.slug === state.activeSlug)) {
      renderReader(state.filtered[0] || null, { updateHash: false });
    }
  }

  function renderList() {
    const container = qs('#articles');
    const template = qs('#article-card-template');
    if (!container || !template) return;

    setText('visibleCount', state.filtered.length);
    // Panel basligi ne baktigini soylesin: karalamalara bakarken "YAZILAR"
    // yanlis bir harita cizer.
    setText('stackHeading',
      state.kind === 'all' ? 'KAYITLAR' : kindLabel(state.kind).toUpperCase());
    renderPanel();
    container.innerHTML = '';

    if (!state.filtered.length) {
      const empty = document.createElement('p');
      empty.className = 'article-empty-state';
      empty.textContent = 'Aramanızla eşleşen yazı yok.';
      container.appendChild(empty);
      return;
    }

    // Karalamalar kronolojik AKIS ister: basligi yok, ozeti yok, govdesi kisa.
    // Onlari baslik listesi gibi dizmek yanlis olur — okunacak sey metnin
    // kendisi, bir baslik degil.
    if (currentKindMeta().akis) {
      container.dataset.gorunum = 'akis';
      state.filtered.forEach((article) => container.appendChild(notKarti(article)));
      return;
    }
    container.dataset.gorunum = 'liste';

    state.filtered.forEach((article, index) => {
      const node = template.content.cloneNode(true);
      // Gercek baglanti: yeni sekmede acilir, kopyalanir, taranir. Duz tik
      // yaziyi odanin icinde acar.
      const satir = node.querySelector('.article-row');
      satir.href = article.yol || article.capa;
      satir.dataset.slug = article.slug;
      satir.dataset.tur = article.kind;
      if (article.slug === state.activeSlug) {
        satir.classList.add('is-active');
        satir.setAttribute('aria-current', 'true');
      }
      node.querySelector('.article-row-index').textContent = String(index + 1).padStart(2, '0');
      node.querySelector('.article-row-title').textContent = article.title;
      node.querySelector('.article-row-summary').textContent = article.summary;

      // Kitap/film satirinda konu degil KUNYE okunur: eseri yazan kim, kac puan.
      const kunye = satirKunyesi(article);
      node.querySelector('.article-row-meta').textContent = kunye
        || `${article.date || 'Tarihsiz'} / ${article.readTime} / ${topicLabel(article.topic)}`;

      odadaAc(satir, () => renderReader(article));
      container.appendChild(node);
    });
  }

  // Degistirici tusla ya da orta tusla tiklamada tarayicinin kendi davranisi
  // (yeni sekme/pencere) korunur.
  function odadaAc(baglanti, ac) {
    baglanti.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      ac();
    });
  }

  // Kitap/film satir ozeti: "Ozdemir Asaf · 1978 · 9/10"
  function satirKunyesi(article) {
    if (article.kind !== 'kitap' && article.kind !== 'film') return '';
    const m = article.meta || {};
    const parcalar = [
      m.yazar || m.yonetmen,
      m.yil,
      Number.isFinite(Number(m.puan)) && m.puan !== '' ? `${m.puan}/10` : null
    ].filter(Boolean);
    return parcalar.join(' / ');
  }

  function notKarti(article) {
    const kart = document.createElement('article');
    kart.className = 'not-karti';
    kart.dataset.slug = article.slug;

    const govde = document.createElement('div');
    govde.className = 'not-govde';
    govde.innerHTML = okumaDuzeni(sanitizeHtml(article.content));

    const alt = document.createElement('div');
    alt.className = 'not-alt';

    const zaman = document.createElement('time');
    if (article.date) zaman.dateTime = article.date;
    zaman.textContent = article.date || 'Tarihsiz';
    alt.appendChild(zaman);

    if (article.tags.length) {
      const etiketler = document.createElement('span');
      etiketler.className = 'not-etiketler';
      etiketler.textContent = article.tags.map((t) => `#${t}`).join(' ');
      alt.appendChild(etiketler);
    }

    // Kalici adres: notun da kendi sayfasi var, paylasilabilir.
    const bag = document.createElement('a');
    bag.className = 'not-bag';
    bag.href = article.yol || article.capa;
    bag.textContent = 'bağ';
    bag.setAttribute('aria-label', article.yol
      ? 'Bu karalamanın kalıcı adresi'
      : 'Bu karalamanın okuma odasındaki adresi');
    alt.appendChild(bag);

    kart.appendChild(govde);
    kart.appendChild(alt);
    return kart;
  }

  function renderReader(article, options = {}) {
    const reader = qs('#reader');
    if (!reader) return;

    if (!article) {
      state.activeSlug = '';
      updateReadingState();
      reader.innerHTML = `
        <div class="reader-empty">
          <span class="reader-empty-mark">_</span>
          <p>Bu filtrede okunacak yazı bulunamadı.</p>
        </div>`;
      renderList();
      return;
    }

    state.activeSlug = article.slug;
    updateReadingState();
    const media = mediaFromContent(article.content);
    const safeContent = generateToc(removeCoverMedia(okumaDuzeni(sanitizeHtml(article.content)), media));
    const currentIndex = state.filtered.findIndex((item) => item.slug === article.slug);
    const previous = state.filtered[currentIndex - 1];
    const next = state.filtered[currentIndex + 1];
    // Devam rotalari once AYNI TURDEN: bir karalamanin ardindan film onermek
    // okuma akisini bozar. Ayni turde yetmezse konu benzerligiyle tamamlanir.
    const digerleri = state.all.filter((item) => item.slug !== article.slug);
    const ayniTur = digerleri.filter((item) => item.kind === article.kind);
    const ayniKonu = digerleri.filter(
      (item) => item.kind !== article.kind && item.topic === article.topic);
    const related = [...ayniTur, ...ayniKonu].slice(0, 3);

    const mediaHtml = media.image
      ? `<figure class="reader-media"><img class="responsive" src="${escapeHtml(media.image.src)}" alt="${escapeHtml(media.image.alt || article.title)}" loading="lazy" decoding="async"></figure>`
      : '';

    reader.innerHTML = `
      <header class="reader-head">
        <div class="reader-meta">
          <span>${escapeHtml(article.date || 'Tarihsiz')}</span>
          ${article.kind === 'not' ? '' : `<span>${escapeHtml(article.readTime)} okuma</span>`}
          <span class="reader-topic">${escapeHtml(kindLabel(article.kind))}</span>
        </div>
        ${article.title ? `<h2 class="reader-title">${escapeHtml(article.title)}</h2>` : ''}
        ${article.kind === 'not' ? '' : `<p class="reader-summary">${escapeHtml(article.summary)}</p>`}
        ${okuyucuKunyesi(article)}
        <div class="reader-actions">
          <button class="btn" type="button" data-reader-jump="prev" ${previous ? '' : 'disabled'}>Önceki</button>
          <button class="btn btn-primary" type="button" data-reader-jump="next" ${next ? '' : 'disabled'}>Sonraki</button>
          ${article.yol ? `<a class="btn" href="${escapeHtml(article.yol)}">Kalıcı adres</a>` : ''}
          <button class="btn" type="button" data-reader-copy>Link</button>
        </div>
      </header>
      ${mediaHtml}
      <div class="reader-content">${safeContent}${renderRelated(related)}</div>
    `;

    reader.querySelector('[data-reader-jump="prev"]')?.addEventListener('click', () => renderReader(previous));
    reader.querySelector('[data-reader-jump="next"]')?.addEventListener('click', () => renderReader(next));
    reader.querySelector('[data-reader-copy]')?.addEventListener('click', async (event) => {
      // Paylasilan sey: sayfasi varsa yazinin kendi adresi, yoksa okuma
      // odasindaki capasi. Asla var olmayan bir /y/ adresi.
      const url = `${window.location.origin}${article.yol || article.capa}`;
      const button = event.currentTarget;
      try {
        await navigator.clipboard.writeText(url);
        button.textContent = 'Kopyalandı';
        window.setTimeout(() => {
          button.textContent = 'Link';
        }, 1200);
      } catch (error) {
        window.prompt('Makale linki', url);
      }
    });
    reader.querySelectorAll('[data-related-slug]').forEach((baglanti) => {
      odadaAc(baglanti, () => {
        const target = state.all.find((item) => item.slug === baglanti.dataset.relatedSlug);
        if (target) renderReader(target);
      });
    });

    if (options.updateHash !== false) {
      history.replaceState(null, '', `#${article.slug}`);
      // Kullanici-kaynakli okuma sinyali (Bugy gibi dinleyiciler besleyebilir).
      window.dispatchEvent(new CustomEvent('convivium:activity', { detail: { kind: 'read', id: article.id } }));
    }

    updateArticleSeo(article);
    if (window.toggleProgress) window.toggleProgress(reader);
    renderList();
    reader.focus({ preventScroll: true });
  }

  // SEO (PO-9): acilan makale icin sayfa basligi + JSON-LD Article schema.
  // JSON, </script> kacisiyla (<) yazilir; icerik enjeksiyonuna kapali.
  function updateArticleSeo(article) {
    document.title = `${article.title} | Convivium Makaleler`;
    const url = `https://ersinbinal.github.io${article.yol || article.capa}`;
    const data = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: String(article.title || '').slice(0, 110),
      description: String(article.summary || '').slice(0, 200),
      datePublished: article.date || undefined,
      inLanguage: 'tr',
      url,
      mainEntityOfPage: url,
      author: { '@type': 'Person', name: 'Ersin Binal', url: 'https://ersinbinal.github.io/' },
      publisher: { '@type': 'Person', name: 'Ersin Binal' }
    };
    let node = document.getElementById('article-jsonld');
    if (!node) {
      node = document.createElement('script');
      node.type = 'application/ld+json';
      node.id = 'article-jsonld';
      document.head.appendChild(node);
    }
    node.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
  }

  // Kitap/film okuyucusunda kunye: eserin kendisi hakkinda ne biliyoruz.
  const OKUYUCU_META = {
    yazar: 'Yazar', cevirmen: 'Çeviri', yonetmen: 'Yönetmen',
    yil: 'Yıl', sayfa: 'Sayfa', sure: 'Süre', ulke: 'Ülke'
  };

  function okuyucuKunyesi(article) {
    if (article.kind !== 'kitap' && article.kind !== 'film') return '';
    const m = article.meta || {};
    const satirlar = Object.entries(OKUYUCU_META)
      .filter(([alan]) => m[alan] != null && m[alan] !== '')
      .map(([alan, etiket]) =>
        `<div class="yazi-kunye-satir"><dt>${escapeHtml(etiket)}</dt>`
        + `<dd>${escapeHtml(String(m[alan]))}</dd></div>`);

    const puan = Number(m.puan);
    const puanBlok = Number.isFinite(puan) && puan > 0 && puan <= 10
      ? `<p class="yazi-puan" aria-label="Puan: ${puan} / 10">`
        + `<span class="yazi-puan-sayi">${puan}</span>`
        + `<span class="yazi-puan-bar"><span style="width:${Math.round(puan * 10)}%"></span></span>`
        + `<span class="yazi-puan-max">/ 10</span></p>`
      : '';

    if (!satirlar.length && !puanBlok) return '';
    const gorsel = m.kapak || m.afis;
    const gorselHtml = gorsel && isSafeUrl(gorsel, true)
      ? `<img class="yazi-kunye-gorsel" src="${escapeHtml(gorsel)}" alt="" loading="lazy">`
      : '';
    return '<aside class="yazi-kunye">' + gorselHtml
      + '<div class="yazi-kunye-govde">'
      + (satirlar.length ? `<dl class="yazi-kunye-liste">${satirlar.join('')}</dl>` : '')
      + puanBlok + '</div></aside>';
  }

  function renderRelated(related) {
    if (!related.length) return '';
    const links = related
      .map((item) => `<a href="${escapeHtml(item.yol || item.capa)}" data-related-slug="${escapeHtml(item.slug)}">${escapeHtml(item.title)}</a>`)
      .join('');
    return `<section class="related-strip"><h3>Devam rotaları</h3><div class="related-links">${links}</div></section>`;
  }

  async function bootReader() {
    if (!document.body.classList.contains('articles-page')) return;

    // Statik dizin (build-icerik yazar) JS'siz ziyaretci ve tarayici icin.
    // JS kosuyorsa oda ayni baglantilari gosterecek: dizini daha ILK ANDA
    // gizle. Sona birakilirsa Supabase cevabi gelene kadar (en kotu 3.5 sn)
    // liste iki kez gorunuyordu.
    const dizin = document.getElementById('icerikDizin');
    if (dizin) dizin.hidden = true;

    const backend = window.ConviviumBackend;
    // Gizlilik-dostu sayac: kimliksiz gorunum (oturumda 1; tablo yoksa no-op).
    backend?.recordSiteEvent?.('articles.view', '/pages/makaleler.html');
    const localArticles = loadLocalArticles();
    let remoteArticles = [];
    // Kalici adres haritasi canli arsivle AYNI ANDA iner; merge'den once hazir.
    const adresler = kaliciAdresleriYukle();
    oturumBaglantilari(backend);

    if (backend?.isConfigured?.()) {
      panel.source = 'Hazırlanıyor'; renderPanel();
      setStatus('Yayın arşivi güncelleniyor…');
      try {
        remoteArticles = await withTimeout(
          backend.fetchPublishedArticles(),
          3500,
          'Veritabanı yanıtı zaman aşımına uğradı.'
        );
        panel.source = remoteArticles.length ? 'Canlı arşiv' : 'Yerel arşiv';
        setStatus(remoteArticles.length
          ? `${remoteArticles.length} yayın okuma odasına alındı.`
          : 'Henüz yayımlanmış yazı yok; kılavuzlar gösteriliyor.');
      } catch (error) {
        console.warn('[Convivium] Remote article load failed:', error);
        panel.source = 'Yerel arşiv';
        setStatus('Canlı arşive ulaşılamadı; kayıtlı arşiv gösteriliyor.');
      }
    } else {
      panel.source = 'Yerel arşiv';
      setStatus('Kayıtlı arşiv gösteriliyor.');
    }
    await adresler;

    // Kilavuz ayri bir modulden gelir (assets/js/guide-kilavuz.js).
    // Yuklenmediyse okuma odasi eskisi gibi calisir. Iki kaynak da 'kilavuz'
    // turune girer: makale sayimini sisirmez, kendi sekmesinde durur.
    const guideArticles = Array.isArray(window.ConviviumGuideArticles)
      ? window.ConviviumGuideArticles
      : [];
    const kilavuz = (liste) => liste.map((item) => ({ ...item, kind: 'kilavuz' }));
    state.all = mergeArticles(
      remoteArticles, kilavuz(guideArticles), localArticles);
    state.filtered = [...state.all];
    panel.latest = latestDate(state.all) || '';
    renderPanel();
    updateReadingState();

    // Okuma ilerlemesi: kaydirmayi cerceveye bagla, her scroll olayinda degil.
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => { updateReadingState(); ticking = false; });
    }, { passive: true });

    const search = qs('#search');
    search?.addEventListener('input', (event) => {
      state.query = event.target.value;
      applyFilters();
    });

    renderKindMenu();
    renderFilters();
    renderList();

    const hashSlug = dogruSlug(decodeURIComponent(window.location.hash.replace(/^#/, '')));
    const initial = state.all.find((article) => article.slug === hashSlug) || state.all[0];
    renderReader(initial, { updateHash: Boolean(hashSlug) });

    // Oda bos kaldiysa (hicbir kayit gelmediyse) dizini geri ac: ziyaretci
    // bos sayfayla kalmasin, en azindan kalici adresler elinde olsun.
    if (dizin && !state.all.length) dizin.hidden = false;
  }

  // Dashboard/Yonetim baglantilari herkese acik gezinmede durmaz: oturum
  // varsa Dashboard, rol admin ise Yonetim gorunur. Hata sessizce gizli birakir.
  async function oturumBaglantilari(backend) {
    if (!backend?.isConfigured?.() || !backend.getSession) return;
    try {
      const session = await backend.getSession();
      if (!session) return;
      document.querySelectorAll('[data-oturum="uye"]').forEach((el) => { el.hidden = false; });
      if (backend.isAdmin && await backend.isAdmin()) {
        document.querySelectorAll('[data-oturum="admin"]').forEach((el) => { el.hidden = false; });
      }
    } catch (error) {
      console.warn('[Convivium] Oturum okunamadi:', error);
    }
  }

  // --- Okuma duzeni: yapistirma izleri -------------------------------------
  // Pages/Notes'tan yapistirilan yazilar build-icerik'te /y/ sayfasi icin
  // duzeltiliyor; okuma odasi ham veritabani govdesini gosterdigi icin ayni
  // kurallar burada da gecerli (sanitizeHtml'den SONRA, yalniz gosterimde —
  // admin'in kaydettigi metne dokunulmaz):
  //   src'siz <img> atilir; yalniz kalan figur de.
  //   <p><b>Kisa baslik</b></p> -> <h2>; paragraf icindeki kalin giris kalir.
  //   Bos <p>, <p><br></p> ve bos <b></b> atilir.
  function baslikMetni(ham) {
    const metin = String(ham || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    if (!metin || metin.length > 120) return null;
    if (/[.,;]$/.test(metin)) return null;
    if (/[.!?\u2026]\s+\S/.test(metin)) return null;
    return metin.replace(/\s*:$/, '');
  }

  function okumaDuzeni(html) {
    const template = document.createElement('template');
    template.innerHTML = String(html || '');
    const kok = template.content;

    // Gorsel gider, altyazi KALIR: altyazi yazarin kendi cumlesi, gorselin
    // kaybi onu silmeyi gerektirmiyor. build-icerik.js ayni kurali uyguluyor.
    kok.querySelectorAll('img').forEach((img) => {
      if ((img.getAttribute('src') || '').trim()) return;
      const figur = img.closest('figure');
      img.remove();
      if (!figur || figur.querySelector('img, video, iframe, picture, source')) return;
      const altyazi = figur.querySelector('figcaption');
      const metin = altyazi ? altyazi.textContent.trim() : '';
      if (!metin) { figur.remove(); return; }
      const not = document.createElement('p');
      not.className = 'yazi-gorsel-notu';
      not.textContent = metin;
      figur.replaceWith(not);
    });

    kok.querySelectorAll('b, strong').forEach((el) => {
      if (!el.textContent.trim() && !el.querySelector('img, br')) el.remove();
    });

    kok.querySelectorAll('p').forEach((p) => {
      if (p.closest('blockquote')) return;
      const anlamli = [...p.childNodes].filter((n) =>
        !(n.nodeType === Node.TEXT_NODE && !n.textContent.replace(/\u00a0/g, ' ').trim())
        && !(n.nodeType === Node.ELEMENT_NODE && n.tagName === 'BR'));
      if (anlamli.length !== 1) return;
      const tek = anlamli[0];
      if (tek.nodeType !== Node.ELEMENT_NODE || !/^(B|STRONG)$/.test(tek.tagName)) return;
      if (tek.children.length) return;
      const metin = baslikMetni(tek.textContent);
      if (!metin) return;
      const h2 = document.createElement('h2');
      h2.textContent = metin;
      p.replaceWith(h2);
    });

    kok.querySelectorAll('p').forEach((p) => {
      if (p.querySelector('img, video, iframe, picture')) return;
      if (!p.textContent.replace(/\u00a0/g, ' ').trim()) p.remove();
    });

    return template.innerHTML;
  }

  function markdownToHtml(markdown) {
    const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
    const html = [];
    let listType = '';
    let paragraph = [];

    function flushParagraph() {
      if (!paragraph.length) return;
      html.push(`<p>${inlineMarkdown(paragraph.join(' '))}</p>`);
      paragraph = [];
    }

    function closeList() {
      if (!listType) return;
      html.push(`</${listType}>`);
      listType = '';
    }

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) {
        flushParagraph();
        closeList();
        return;
      }

      const heading = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (heading) {
        flushParagraph();
        closeList();
        const level = Math.min(4, Math.max(2, heading[1].length + 1));
        html.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
        return;
      }

      const unordered = trimmed.match(/^[-*]\s+(.+)$/);
      const ordered = trimmed.match(/^\d+\.\s+(.+)$/);
      if (unordered || ordered) {
        flushParagraph();
        const nextType = unordered ? 'ul' : 'ol';
        if (listType && listType !== nextType) closeList();
        if (!listType) {
          listType = nextType;
          html.push(`<${listType}>`);
        }
        html.push(`<li>${inlineMarkdown((unordered || ordered)[1])}</li>`);
        return;
      }

      if (trimmed.startsWith('> ')) {
        flushParagraph();
        closeList();
        html.push(`<blockquote>${inlineMarkdown(trimmed.slice(2))}</blockquote>`);
        return;
      }

      paragraph.push(trimmed);
    });

    flushParagraph();
    closeList();
    return sanitizeHtml(html.join('\n'));
  }

  function inlineMarkdown(value) {
    return escapeHtml(value)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code>$1</code>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2">$1</a>');
  }

  window.ConviviumArticleTools = {
    escapeHtml,
    markdownToHtml,
    sanitizeHtml,
    slugify,
    stripHtml
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootReader);
  } else {
    bootReader();
  }
})();
