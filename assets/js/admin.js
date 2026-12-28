(function() {
  'use strict';

  const backend = window.ConviviumBackend;
  const tools = window.ConviviumArticleTools || {};

  const gate = document.getElementById('adminGate');
  const workspace = document.getElementById('adminWorkspace');
  const status = document.getElementById('adminStatus');
  const form = document.getElementById('articleForm');
  const list = document.getElementById('articleList');
  const articleTotal = document.getElementById('articleTotal');
  const articleSearch = document.getElementById('articleSearch');
  const statusFilter = document.getElementById('statusFilter');
  const clearButton = document.getElementById('clearForm');
  const deleteButton = document.getElementById('deleteArticle');
  const saveDraftButton = document.getElementById('saveDraft');
  const publishButton = document.getElementById('publishArticle');
  const submitButton = document.getElementById('submitArticle');
  const titleInput = document.getElementById('title');
  const slugInput = document.getElementById('slug');
  const contentInput = document.getElementById('content_html');
  const visualEditor = document.getElementById('visualEditor');
  const preview = document.getElementById('articlePreview');
  const importFile = document.getElementById('articleImportFile');
  const importStatus = document.getElementById('importStatus');
  const pasteAsMarkdown = document.getElementById('pasteAsMarkdown');
  const cleanHtml = document.getElementById('cleanHtml');
  const wordCount = document.getElementById('wordCount');
  const readTime = document.getElementById('readTime');
  const dirtyState = document.getElementById('dirtyState');

  if (!form) return;

  const state = {
    articles: [],
    filtered: [],
    activeId: '',
    dirty: false,
    slugLocked: false
  };

  const autosaveKey = 'convivium.article.autosave';

  function setStatus(message, type = 'info') {
    status.textContent = message || '';
    status.dataset.type = type;
  }

  function setImportStatus(message, type = 'info') {
    if (!importStatus) return;
    importStatus.textContent = message || '';
    importStatus.dataset.type = type;
  }

  function setGate(message) {
    gate.textContent = message;
    gate.hidden = false;
    workspace.hidden = true;
  }

  function escapeHtml(value) {
    if (tools.escapeHtml) return tools.escapeHtml(value);
    return String(value || '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[char]));
  }

  function sanitizeHtml(html) {
    return tools.sanitizeHtml ? tools.sanitizeHtml(html) : String(html || '');
  }

  function stripHtml(html) {
    if (tools.stripHtml) return tools.stripHtml(html);
    const box = document.createElement('div');
    box.innerHTML = html || '';
    return box.textContent.replace(/\s+/g, ' ').trim();
  }

  function markdownToHtml(markdown) {
    return tools.markdownToHtml
      ? tools.markdownToHtml(markdown)
      : textToHtml(markdown);
  }

  function slugify(value) {
    return backend?.slugify ? backend.slugify(value) : String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function textToHtml(text) {
    return String(text || '')
      .replace(/\r\n/g, '\n')
      .split(/\n{2,}/)
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => `<p>${escapeHtml(part).replace(/\n/g, '<br>')}</p>`)
      .join('\n');
  }

  function formData() {
    syncEditorToTextarea();
    return Object.fromEntries(new FormData(form).entries());
  }

  function setDirty(isDirty) {
    state.dirty = Boolean(isDirty);
    dirtyState.textContent = state.dirty ? 'Kaydedilmemiş değişiklik var' : 'Değişiklik yok';
    dirtyState.dataset.dirty = String(state.dirty);
  }

  function syncEditorToTextarea() {
    const clean = sanitizeHtml(visualEditor.innerHTML);
    contentInput.value = clean;
    return clean;
  }

  function setEditorHtml(html) {
    const clean = sanitizeHtml(html || '');
    visualEditor.innerHTML = clean || '';
    contentInput.value = clean;
    updatePreview();
    updateStats();
  }

  function updatePreview() {
    const html = sanitizeHtml(visualEditor.innerHTML || contentInput.value || '');
    preview.innerHTML = html || '<p>Önizleme burada görünür.</p>';
  }

  function updateStats() {
    const text = stripHtml(visualEditor.innerHTML);
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    const minutes = Math.max(1, Math.ceil(words / 200));
    wordCount.textContent = `${words} kelime`;
    readTime.textContent = `~${minutes} dk okuma`;

    const summary = form.elements.summary;
    if (summary && !summary.value.trim() && words > 20) {
      summary.value = text.slice(0, 260);
    }
  }

  function saveAutosave() {
    const data = formData();
    try {
      localStorage.setItem(autosaveKey, JSON.stringify({
        ...data,
        content_html: contentInput.value,
        saved_at: new Date().toISOString()
      }));
    } catch (error) {
      console.warn('[Convivium] Autosave failed:', error);
    }
  }

  function clearAutosave() {
    try {
      localStorage.removeItem(autosaveKey);
    } catch (error) {
      console.warn('[Convivium] Autosave cleanup failed:', error);
    }
  }

  function statusLabel(value) {
    if (value === 'published') return 'Yayında';
    if (value === 'archived') return 'Arşivde';
    return 'Taslak';
  }

  // Kutudaki saat her zaman Istanbul saatidir (yaz saati yok, UTC+3),
  // veritabanindaki UTC. Cevrilmeden gosterilirse her kayit 3 saat geri gider.
  function istanbulSaati(utc) {
    return new Date(new Date(utc).getTime() + 3 * 3600e3).toISOString().slice(0, 16);
  }

  function istanbuldanUtc(kutu) {
    return new Date(`${kutu}+03:00`).toISOString();
  }

  function rowDate(article) {
    return String(article.published_at || article.updated_at || article.created_at || '').slice(0, 10) || 'Tarihsiz';
  }

  function filterArticles() {
    const q = articleSearch.value.trim().toLowerCase();
    const statusValue = statusFilter.value;
    state.filtered = state.articles.filter((article) => {
      const statusOk = statusValue === 'all' || article.status === statusValue;
      const queryOk = !q || `${article.title} ${article.summary} ${article.slug}`.toLowerCase().includes(q);
      return statusOk && queryOk;
    });
    renderList();
  }

  function renderList() {
    list.innerHTML = '';
    articleTotal.textContent = state.articles.length;

    if (!state.filtered.length) {
      const empty = document.createElement('li');
      empty.className = 'studio-empty';
      empty.textContent = 'Bu seçime uyan yazı yok.';
      list.appendChild(empty);
      return;
    }

    state.filtered.forEach((article) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      const title = document.createElement('strong');
      const summary = document.createElement('span');
      const meta = document.createElement('em');

      button.type = 'button';
      button.className = 'studio-list-button';
      button.classList.toggle('is-active', article.id === state.activeId);
      title.textContent = article.title || 'Başlıksız';
      summary.textContent = article.summary || article.slug;
      meta.textContent = `${statusLabel(article.status)} / ${rowDate(article)}`;
      button.append(title, summary, meta);
      button.addEventListener('click', () => fillForm(article));
      item.appendChild(button);
      list.appendChild(item);
    });
  }

  // --- Icerik turu ----------------------------------------------------------
  // Form dort turu de tasiyor ama hepsini ayni anda GOSTERMIYOR: kitap
  // kunyesi film yazarken gurultu. Tur degisince yalniz ilgili alanlar acilir.
  const KIND_UI = {
    makale: { baslik: 'Başlıksız makale',  ozet: true,  kunye: null },
    kitap:  { baslik: 'Kitabın adı',        ozet: true,  kunye: 'kunyeKitap' },
    film:   { baslik: 'Filmin adı',         ozet: true,  kunye: 'kunyeFilm' },
    not:    { baslik: 'Başlık isteğe bağlı', ozet: false, kunye: null }
  };

  // Backend'deki autoSlug ile AYNI bicim; burada da lazim cunku form
  // gonderilmeden once slug alanini dolduruyoruz.
  function autoSlug(kind) {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${kind}-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
      + `-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
  }

  function currentKind() {
    const secili = form.querySelector('input[name="kind"]:checked');
    return secili && KIND_UI[secili.value] ? secili.value : 'makale';
  }

  function applyKindUi() {
    const kind = currentKind();
    const ui = KIND_UI[kind];
    form.elements.title.placeholder = ui.baslik;

    // Ozet notta gizlenir: uc cumlelik bir notun ozeti kendisidir.
    const ozetAlani = form.elements.summary.closest('label');
    if (ozetAlani) ozetAlani.hidden = !ui.ozet;

    for (const id of ['kunyeKitap', 'kunyeFilm']) {
      const set = document.getElementById(id);
      if (set) set.hidden = (ui.kunye !== id);
    }

    // Notun slug'i sunucuda tarihten uretilir; elle doldurma baskisi kalkar.
    form.elements.slug.placeholder = kind === 'not'
      ? 'otomatik (tarihten üretilir)'
      : 'otomatik-olusturulur';
  }

  function readMeta(kind) {
    const al = (ad) => {
      const el = form.elements[ad];
      return el ? el.value : '';
    };
    if (kind === 'kitap') {
      return {
        yazar: al('meta_yazar'), cevirmen: al('meta_cevirmen'),
        yil: al('meta_kitap_yil'), sayfa: al('meta_sayfa'),
        puan: al('meta_kitap_puan'), kapak: al('meta_kapak')
      };
    }
    if (kind === 'film') {
      return {
        yonetmen: al('meta_yonetmen'), ulke: al('meta_ulke'),
        yil: al('meta_film_yil'), sure: al('meta_sure'),
        puan: al('meta_film_puan'), afis: al('meta_afis')
      };
    }
    return {};
  }

  function writeMeta(kind, meta) {
    const yaz = (ad, deger) => {
      const el = form.elements[ad];
      if (el) el.value = deger == null ? '' : deger;
    };
    const m = meta || {};
    yaz('meta_yazar', m.yazar); yaz('meta_cevirmen', m.cevirmen);
    yaz('meta_kitap_yil', kind === 'kitap' ? m.yil : '');
    yaz('meta_sayfa', m.sayfa);
    yaz('meta_kitap_puan', kind === 'kitap' ? m.puan : '');
    yaz('meta_kapak', m.kapak);
    yaz('meta_yonetmen', m.yonetmen); yaz('meta_ulke', m.ulke);
    yaz('meta_film_yil', kind === 'film' ? m.yil : '');
    yaz('meta_sure', m.sure);
    yaz('meta_film_puan', kind === 'film' ? m.puan : '');
    yaz('meta_afis', m.afis);
  }

  function fillForm(article) {
    const hasArticle = Boolean(article);
    state.activeId = hasArticle ? article.id : '';
    state.slugLocked = hasArticle;

    form.elements.id.value = hasArticle ? article.id : '';
    form.elements.title.value = hasArticle ? article.title || '' : '';
    form.elements.slug.value = hasArticle ? article.slug || '' : '';
    form.elements.summary.value = hasArticle ? article.summary || '' : '';
    form.elements.status.value = hasArticle ? article.status || 'draft' : 'draft';
    form.elements.published_at.value = hasArticle && article.published_at ? istanbulSaati(article.published_at) : '';
    setEditorHtml(hasArticle ? article.content_html || '' : '');

    const kind = hasArticle && KIND_UI[article.kind] ? article.kind : 'makale';
    const kindInput = form.querySelector(`input[name="kind"][value="${kind}"]`);
    if (kindInput) kindInput.checked = true;
    if (form.elements.tags) {
      form.elements.tags.value = hasArticle && Array.isArray(article.tags)
        ? article.tags.join(', ') : '';
    }
    writeMeta(kind, hasArticle ? article.meta : {});
    applyKindUi();

    deleteButton.disabled = !hasArticle;
    submitButton.textContent = hasArticle ? 'Güncelle' : 'Kaydet';
    setDirty(false);
    renderList();
  }

  function validateArticle(data) {
    const kisa = data.kind === 'not';
    if (!kisa && !String(data.title || '').trim()) throw new Error('Başlık yazman gerekiyor.');
    if (!String(data.slug || '').trim()) throw new Error('Slug yazman gerekiyor.');
    if (!kisa && !String(data.summary || '').trim()) throw new Error('Özet yazman gerekiyor.');
    if (!stripHtml(data.content_html).trim()) throw new Error('Yazının içi boş olamaz.');
  }

  async function loadArticles(selectId = state.activeId) {
    setStatus('Yazılar yükleniyor...', 'info');
    state.articles = await backend.fetchManagedArticles();
    state.filtered = [...state.articles];
    filterArticles();

    const selected = state.articles.find((article) => article.id === selectId);
    if (selected) fillForm(selected);
    else if (!state.activeId && state.articles[0]) fillForm(state.articles[0]);
    else setDirty(false);

    setStatus('Yazı listesi güncel.', 'success');
  }

  async function saveArticle(forceStatus) {
    const data = formData();
    if (forceStatus) {
      data.status = forceStatus;
      form.elements.status.value = forceStatus;
    }

    data.kind = currentKind();
    // Not basliksiz olabilir; o zaman slug'i da tarihten uretilir.
    data.slug = slugify(data.slug || data.title) || autoSlug(data.kind);
    form.elements.slug.value = data.slug;
    data.content_html = sanitizeHtml(data.content_html);
    if (data.status === 'published' && !data.published_at) {
      data.published_at = new Date().toISOString();
    } else if (data.published_at) {
      data.published_at = istanbuldanUtc(data.published_at);
    }

    validateArticle(data);

    // 2026-09-21'de acik duran bir makalenin ustune kitap notu kaydedildi ve
    // makalenin tek veritabani kopyasi silindi. Yazi baska bir seye donusuyor
    // ya da eriyorsa once sor.
    const onceki = data.id ? state.articles.find((article) => article.id === data.id) : null;
    if (onceki) {
      const eskiBoy = stripHtml(onceki.content_html || '').trim().length;
      const yeniBoy = stripHtml(data.content_html).trim().length;
      const turDegisti = (onceki.kind || 'makale') !== data.kind;
      const eridi = eskiBoy > 1000 && yeniBoy < eskiBoy / 2;
      if ((turDegisti || eridi) && !window.confirm(
        `"${onceki.title || 'Başlıksız'}" yazısının ÜZERİNE yazacaksın (${eskiBoy} karakter yerine ${yeniBoy}). Eski metin geri gelmez. Yeni bir yazı içinse önce "Yeni" düğmesine bas. Devam edilsin mi?`
      )) {
        setStatus('Kaydedilmedi. Yayındaki yazı olduğu gibi duruyor.', 'info');
        return;
      }
    }

    setStatus(data.status === 'published' ? 'Yazı yayına hazırlanıyor...' : 'Yazı kaydediliyor...', 'info');
    const saved = await backend.saveArticle({
      id: data.id,
      title: data.title,
      slug: data.slug,
      summary: data.summary,
      kind: data.kind,
      tags: data.tags,
      meta: readMeta(data.kind),
      status: data.status,
      published_at: data.published_at,
      content_html: data.content_html
    });

    clearAutosave();
    await loadArticles(saved.id);
    setStatus(data.status === 'published' ? 'Yazı yayında.' : 'Yazı kaydedildi.', 'success');
  }

  function insertHtml(html) {
    visualEditor.focus();
    document.execCommand('insertHTML', false, sanitizeHtml(html));
    handleEditorChange();
  }

  function toEmbedUrl(raw) {
    const value = String(raw || '').trim();
    if (!value) return '';
    try {
      const url = new URL(value);
      if (url.hostname.includes('youtu.be')) {
        return `https://www.youtube-nocookie.com/embed/${url.pathname.replace('/', '')}`;
      }
      if (url.hostname.includes('youtube.com')) {
        const id = url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).pop();
        return id ? `https://www.youtube-nocookie.com/embed/${id}` : value;
      }
      if (url.hostname.includes('vimeo.com')) {
        const id = url.pathname.split('/').filter(Boolean).pop();
        return id ? `https://player.vimeo.com/video/${id}` : value;
      }
    } catch (error) {
      return value;
    }
    return value;
  }

  function handleInsert(type) {
    if (type === 'link') {
      const href = window.prompt('Bağlantı adresi');
      if (!href) return;
      const label = window.getSelection().toString() || window.prompt('Bağlantıda görünecek yazı', 'Kaynak') || 'Kaynak';
      insertHtml(`<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`);
      return;
    }

    if (type === 'image') {
      const src = window.prompt('Görselin adresi');
      if (!src) return;
      const alt = window.prompt('Görselde ne var?', 'Makale görseli') || 'Makale görseli';
      const caption = window.prompt('Altyazı', '') || '';
      insertHtml(`<figure class="article-image">
  <img class="responsive" src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async">
  ${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ''}
</figure>`);
      return;
    }

    if (type === 'video') {
      const src = toEmbedUrl(window.prompt('YouTube ya da Vimeo adresi'));
      if (!src) return;
      insertHtml(`<figure class="article-video">
  <iframe src="${escapeHtml(src)}" title="Makale videosu" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture" allowfullscreen></iframe>
</figure>`);
    }
  }

  async function importDocx(file) {
    if (!window.mammoth) throw new Error('DOCX dosyaları şu an aktarılamıyor.');
    const arrayBuffer = await file.arrayBuffer();
    const result = await window.mammoth.convertToHtml({ arrayBuffer });
    return result.value || '';
  }

  async function importPdf(file) {
    if (!window.pdfjsLib) throw new Error('PDF dosyaları şu an aktarılamıyor.');
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
    const data = new Uint8Array(await file.arrayBuffer());
    const pdf = await window.pdfjsLib.getDocument({ data }).promise;
    const pages = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const text = content.items.map((item) => item.str).join(' ').replace(/\s+/g, ' ').trim();
      if (text) pages.push(text);
    }

    return textToHtml(pages.join('\n\n'));
  }

  async function importFileContent(file) {
    const name = file.name || 'icerik';
    const ext = name.split('.').pop().toLowerCase();
    setImportStatus(`${name} okunuyor...`, 'info');

    if (ext === 'docx') return importDocx(file);
    if (ext === 'pdf') return importPdf(file);

    const text = await file.text();
    if (ext === 'md' || ext === 'markdown') return markdownToHtml(text);
    if (ext === 'html' || ext === 'htm') return sanitizeHtml(text);
    return textToHtml(text);
  }

  function applyImportedHtml(html, sourceName) {
    const clean = sanitizeHtml(html);
    if (!stripHtml(clean)) {
      setImportStatus('Dosyada aktarılacak bir metin bulamadım.', 'error');
      return;
    }

    const hasContent = Boolean(stripHtml(visualEditor.innerHTML));
    const shouldAppend = hasContent && window.confirm('Yazının sonuna eklensin mi? İptal dersen yazıdaki metnin yerine geçer.');
    setEditorHtml(shouldAppend ? `${visualEditor.innerHTML}\n${clean}` : clean);

    if (!titleInput.value.trim() && sourceName) {
      titleInput.value = sourceName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
      if (!slugInput.value.trim()) slugInput.value = slugify(titleInput.value);
    }

    handleEditorChange();
    setImportStatus(`${sourceName || 'Dosya'} aktarıldı.`, 'success');
  }

  function handleEditorChange() {
    syncEditorToTextarea();
    updatePreview();
    updateStats();
    setDirty(true);
    saveAutosave();
  }

  async function boot() {
    if (!backend || !backend.isConfigured()) {
      setGate('Supabase bağlantısı henüz yok. assets/js/supabase-config.js dosyasını doldurunca bu sayfa açılır.');
      return;
    }

    try {
      const session = await backend.getSession();
      if (!session) {
        setGate('Bu sayfa için önce giriş yap.');
        return;
      }

      const admin = await backend.isAdmin();
      if (!admin) {
        setGate('Bu hesap yönetici değil. İlk kurulumda Supabase SQL Editor\'den profilini admin yap.');
        return;
      }

      gate.hidden = true;
      workspace.hidden = false;
      await loadArticles();
    } catch (error) {
      setGate(error.message);
    }
  }

  titleInput.addEventListener('input', () => {
    if (!state.slugLocked || !slugInput.value.trim()) {
      slugInput.value = slugify(titleInput.value);
    }
    setDirty(true);
  });

  slugInput.addEventListener('input', () => {
    state.slugLocked = Boolean(slugInput.value.trim());
    setDirty(true);
  });

  form.elements.summary.addEventListener('input', () => setDirty(true));
  form.elements.status.addEventListener('change', () => setDirty(true));
  form.elements.published_at.addEventListener('input', () => setDirty(true));

  visualEditor.addEventListener('input', handleEditorChange);
  visualEditor.addEventListener('paste', (event) => {
    event.preventDefault();
    const html = event.clipboardData.getData('text/html');
    const text = event.clipboardData.getData('text/plain');
    insertHtml(html ? sanitizeHtml(html) : textToHtml(text));
  });

  document.querySelectorAll('[data-command]').forEach((button) => {
    button.addEventListener('click', () => {
      const command = button.dataset.command;
      const value = button.dataset.value || null;
      visualEditor.focus();
      document.execCommand(command, false, value);
      handleEditorChange();
    });
  });

  document.querySelectorAll('[data-insert]').forEach((button) => {
    button.addEventListener('click', () => handleInsert(button.dataset.insert));
  });

  articleSearch.addEventListener('input', filterArticles);
  statusFilter.addEventListener('change', filterArticles);

  clearButton.addEventListener('click', () => {
    if (state.dirty && !window.confirm('Kaydetmediğin değişiklikler silinsin mi?')) return;
    fillForm(null);
    clearAutosave();
    setStatus('Yeni yazı hazır.', 'info');
  });

  form.querySelectorAll('input[name="kind"]').forEach((radio) => {
    radio.addEventListener('change', () => { applyKindUi(); setDirty(true); });
  });

  saveDraftButton.addEventListener('click', () => {
    saveArticle('draft').catch((error) => setStatus(error.message, 'error'));
  });

  publishButton.addEventListener('click', () => {
    saveArticle('published').catch((error) => setStatus(error.message, 'error'));
  });

  cleanHtml.addEventListener('click', () => {
    setEditorHtml(sanitizeHtml(visualEditor.innerHTML));
    handleEditorChange();
    setImportStatus('İçerik temizlendi.', 'success');
  });

  pasteAsMarkdown.addEventListener('click', async () => {
    const text = window.prompt('Markdown metnini yapıştır');
    if (!text) return;
    applyImportedHtml(markdownToHtml(text), 'Markdown');
  });

  importFile.addEventListener('change', async () => {
    const file = importFile.files && importFile.files[0];
    if (!file) return;

    try {
      const html = await importFileContent(file);
      applyImportedHtml(html, file.name);
    } catch (error) {
      setImportStatus(error.message || 'Dosya aktarılamadı.', 'error');
    } finally {
      importFile.value = '';
    }
  });

  deleteButton.addEventListener('click', async () => {
    if (!state.activeId) return;
    if (!window.confirm('Bu yazı kalıcı olarak silinsin mi?')) return;

    try {
      setStatus('Yazı siliniyor...', 'info');
      await backend.deleteArticle(state.activeId);
      state.activeId = '';
      fillForm(null);
      await loadArticles('');
      setStatus('Yazı silindi.', 'success');
    } catch (error) {
      setStatus(error.message, 'error');
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    saveArticle().catch((error) => setStatus(error.message, 'error'));
  });

  window.addEventListener('beforeunload', (event) => {
    if (!state.dirty) return;
    event.preventDefault();
    event.returnValue = '';
  });

  document.addEventListener('DOMContentLoaded', boot);
})();
