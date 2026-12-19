/* واجهة المحرر */
(() => {
  'use strict';
  const { TYPES, PRESETS, FONTS, COLOR_LABELS, DECORS, TONES, TRANSITIONS, ANIMS, SOUNDS, ICONS } = SCHEMA;
  const DEF_PRESET = PRESETS.find(p => p.id === 'nour') || PRESETS[0];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = SR.esc;
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-5);
  const clone = o => JSON.parse(JSON.stringify(o));

  const ui = {
    copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>',
    eye: '<svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24"><path d="M17.9 17.9A10 10 0 0 1 12 20C5 20 1 12 1 12a18 18 0 0 1 5-5.9M9.9 4.2A9 9 0 0 1 12 4c7 0 11 8 11 8a18 18 0 0 1-2.2 3.2M1 1l22 22"/></svg>',
    up: '<svg viewBox="0 0 24 24"><path d="m18 15-6-6-6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M6 4v16l13-8z"/></svg>',
    upload: '<svg viewBox="0 0 24 24"><path d="M12 15V3M7 8l5-5 5 5M5 21h14"/></svg>',
    link: '<svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
    wand: '<svg viewBox="0 0 24 24"><path d="m15 4 5 5L9 20l-5-5zM14 5l5 5"/><path d="M5 3v4M3 5h4M19 15v4M17 17h4"/></svg>',
    sound: '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7"/></svg>'
  };

  /* ---------- الحالة ---------- */
  const S = { deck: null, cur: 0, tab: 'content', hist: [], fut: [], media: new Map(), open: {}, memOnly: false };
  const curSlide = () => S.deck && S.deck.slides[S.cur];
  window.App = {
    get deck() { return S.deck; },
    res, refsOf, storeFile, toast, progress, loadDeckMedia,
    importDeck: d => importDeck(d)
  };

  /* ---------- أنماط وخطوط ---------- */
  const styleEl = document.createElement('style'); styleEl.id = 'sr-css'; styleEl.textContent = SR_CSS; document.head.appendChild(styleEl);
  const customFontEl = document.createElement('style'); customFontEl.id = 'custom-fonts'; document.head.appendChild(customFontEl);
  const loadedFonts = new Set();
  function ensureFont(name) {
    const f = FONTS.find(x => x.name === name);
    if (!f || loadedFonts.has(name)) return;
    loadedFonts.add(name);
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.crossOrigin = 'anonymous';
    l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, '+')}:wght@${f.w}&display=swap`;
    l.dataset.font = name;
    document.head.appendChild(l);
  }
  function applyFonts() {
    const t = S.deck.theme;
    ensureFont(t.fontHead); ensureFont(t.fontBody);
    customFontEl.textContent = SR.fontCSS(t, res);
  }

  /* ---------- الوسائط ---------- */
  function res(src) {
    if (!src) return '';
    if (typeof src === 'object') src = src.src;
    src = String(src || '');
    if (src.startsWith('idb:')) return S.media.get(src.slice(4)) || '';
    return src;
  }
  function refsOf(o) {
    const out = new Set();
    (function walk(v) {
      if (typeof v === 'string') { if (v.startsWith('idb:')) out.add(v.slice(4)); }
      else if (v && typeof v === 'object') Object.values(v).forEach(walk);
    })(o);
    return out;
  }
  async function loadDeckMedia(deck) {
    await Promise.all([...refsOf(deck)].map(async id => {
      if (S.media.has(id)) return;
      try { const r = await Store.get('media', id); if (r) S.media.set(id, URL.createObjectURL(r.blob)); } catch (e) { }
    }));
  }
  async function storeFile(file) {
    const id = uid();
    if (!S.memOnly) await Store.put('media', { id, blob: file, name: file.name || 'file', type: file.type, size: file.size });
    S.media.set(id, URL.createObjectURL(file));
    return 'idb:' + id;
  }
  function videoPoster(url) {
    return new Promise(resolve => {
      let done = false;
      const fin = b => { if (!done) { done = true; resolve(b); } };
      const v = document.createElement('video');
      v.muted = true; v.preload = 'auto'; v.playsInline = true; v.src = url;
      v.onloadeddata = () => { try { v.currentTime = Math.min(1.2, (v.duration || 3) / 4); } catch (e) { fin(null); } };
      v.onseeked = () => {
        try {
          const w = Math.min(1280, v.videoWidth || 1280), h = Math.round(w * (v.videoHeight || 720) / (v.videoWidth || 1280));
          const c = document.createElement('canvas'); c.width = w; c.height = h;
          c.getContext('2d').drawImage(v, 0, 0, w, h);
          c.toBlob(b => fin(b), 'image/jpeg', 0.84);
        } catch (e) { fin(null); }
      };
      v.onerror = () => fin(null);
      setTimeout(() => fin(null), 9000);
    });
  }
  const kindOfFile = f => (f.type.startsWith('video') ? 'video' : f.type.startsWith('audio') ? 'audio' : 'image');
  const kindOfUrl = u => (SR.youtubeId(u) || /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i.test(u) ? 'video' : /\.(mp3|wav|ogg|m4a|aac)(\?|#|$)/i.test(u) ? 'audio' : 'image');
  async function mediaFromFile(file) {
    if (file.size > 150 * 1024 * 1024) toast('الملف كبير جداً — قد يبطئ الحفظ والتصدير', 'err');
    const src = await storeFile(file);
    const kind = kindOfFile(file);
    const m = { src, kind, name: file.name };
    if (kind === 'video') {
      Object.assign(m, { autoplay: true, loop: false, muted: false });
      const pb = await videoPoster(res(src));
      if (pb) m.poster = await storeFile(new File([pb], 'poster.jpg', { type: 'image/jpeg' }));
    }
    if (kind === 'audio') m.loop = false;
    return m;
  }
  const ACCEPT = { image: 'image/*', video: 'video/*', 'image,video': 'image/*,video/*', audio: 'audio/*', font: '.ttf,.otf,.woff,.woff2' };
  function pickFile(accept) {
    return new Promise(resolve => {
      const inp = $('#file-any');
      inp.value = ''; inp.accept = ACCEPT[accept] || accept || '';
      inp.onchange = () => resolve(inp.files[0] || null);
      inp.click();
    });
  }

  /* ---------- إنشاء العروض ---------- */
  function newSlide(type, variant, data) {
    const T = TYPES[type];
    variant = variant || Object.keys(T.variants)[0];
    return { id: uid(), type, variant, bg: 'auto', data: data || SCHEMA.sampleFor(type, variant) };
  }
  function themeFromPreset(p, base) {
    return Object.assign({
      brand: 'اسم الجهة', logo: '', footer: true, showNumber: true, digits: 'latin', headScale: 1, bodyScale: 1,
      transition: 'slide', anim: 'up', sound: 'soft', customFonts: []
    }, base || {}, {
      preset: p.id, colors: Object.assign({}, p.colors), fontHead: p.fontHead, fontBody: p.fontBody,
      headWeight: p.headWeight, radius: p.radius, decor: p.decor
    });
  }
  function starterDeck(presetId) {
    const sl = [
      newSlide('cover', 'center'),
      newSlide('bullets', 'cards'),
      newSlide('section', 'number'),
      newSlide('stats', 'cards'),
      Object.assign(newSlide('stats', 'rings'), { data: Object.assign(SCHEMA.sampleFor('stats'), { kicker: 'مؤشرات التقدم', title: 'نسب الإنجاز في المبادرات', subtitle: 'اضغط للتقدم — تظهر الحلقات بالتتابع' }), build: true }),
      newSlide('timeline', 'horizontal'),
      Object.assign(newSlide('section', 'band'), { data: { num: '02', kicker: 'المحور الثاني', title: 'التحول والمقارنة', subtitle: 'كيف تغيّر أداؤنا' } }),
      newSlide('compare', 'vs'),
      newSlide('quote', 'center'),
      newSlide('media', 'split'),
      newSlide('blank', 'statement'),
      newSlide('closing', 'thanks')
    ];
    return { id: uid(), title: 'التقرير السنوي 2026', created: Date.now(), updated: Date.now(), theme: themeFromPreset(PRESETS.find(p => p.id === presetId) || DEF_PRESET), slides: sl, music: null };
  }
  function blankDeck() {
    return { id: uid(), title: 'عرض جديد', created: Date.now(), updated: Date.now(), theme: themeFromPreset(DEF_PRESET), slides: [newSlide('cover', 'center', { kicker: '', title: 'عنوان العرض', subtitle: '', meta: '' })], music: null };
  }
  function migrate(d) {
    d.theme = Object.assign(themeFromPreset(DEF_PRESET), d.theme || {});
    d.theme.colors = Object.assign({}, DEF_PRESET.colors, d.theme.colors || {});
    d.slides = (d.slides || []).filter(s => TYPES[s.type]).map(s => Object.assign({ id: uid(), bg: 'auto', data: {} }, s));
    return d;
  }

  /* ---------- الحفظ والسجل ---------- */
  let saveT = 0;
  function setSave(state) {
    const e = $('#save-state');
    e.className = 'save-state ' + (state === 'busy' ? 'busy' : state === 'err' ? 'err' : '');
    e.textContent = state === 'busy' ? 'جارٍ الحفظ…' : state === 'err' ? 'لم يُحفظ' : (S.memOnly ? 'في الذاكرة فقط' : 'محفوظ في المتصفح');
  }
  function save() {
    if (S.memOnly) return;
    setSave('busy');
    clearTimeout(saveT);
    saveT = setTimeout(async () => {
      try {
        S.deck.updated = Date.now();
        await Store.put('decks', S.deck);
        await Store.put('kv', S.deck.id, 'current');
        setSave('ok');
      } catch (e) { setSave('err'); toast('تعذر الحفظ: ' + (e && e.message || e), 'err'); }
    }, 350);
  }
  let lastKey = '', lastT = 0;
  function snap(key) {
    const now = Date.now();
    if (key && key === lastKey && now - lastT < 1500) { lastT = now; return; }
    S.hist.push(JSON.stringify(S.deck));
    if (S.hist.length > 150) S.hist.shift();
    S.fut.length = 0; lastKey = key || ''; lastT = now; updUndo();
  }
  function restore(json) { S.deck = JSON.parse(json); lastKey = ''; S.cur = Math.max(0, Math.min(S.cur, S.deck.slides.length - 1)); applyFonts(); $('#deck-title').value = S.deck.title || ''; renderAll(); save(); updUndo(); }
  function undo() { if (!S.hist.length) return; S.fut.push(JSON.stringify(S.deck)); restore(S.hist.pop()); }
  function redo() { if (!S.fut.length) return; S.hist.push(JSON.stringify(S.deck)); restore(S.fut.pop()); }
  function updUndo() { $('#btn-undo').disabled = !S.hist.length; $('#btn-redo').disabled = !S.fut.length; }

  function setPath(o, path, v) {
    const ks = String(path).split('.');
    let x = o;
    for (let i = 0; i < ks.length - 1; i++) {
      const k = ks[i];
      if (x[k] == null || typeof x[k] !== 'object') x[k] = /^\d+$/.test(ks[i + 1]) ? [] : {};
      x = x[k];
    }
    x[ks[ks.length - 1]] = v;
  }

  /* ---------- الرسم ---------- */
  const ctxFor = (i, extra) => Object.assign({ res, index: i, total: S.deck.slides.length }, extra || {});
  function thumb(s, i, extra) {
    return `<div class="th-box" aria-hidden="true"><div class="th-scale">${SR.render(s, S.deck, ctxFor(i, Object.assign({ thumb: true }, extra)))}</div></div>`;
  }
  function scaleThumbs(root) {
    root.querySelectorAll('.th-box').forEach(b => { const sc = b.firstElementChild; if (sc) sc.style.transform = `scale(${b.clientWidth / 1920})`; });
  }
  function renderAll() {
    renderRail(); renderStage(); renderVariants(); renderInsp(); updUndo();
  }
  function renderRail() {
    const r = $('#rail');
    r.innerHTML = S.deck.slides.map((s, i) => `
      <div class="th ${i === S.cur ? 'on' : ''} ${s.hidden ? 'hidden-slide' : ''}" data-i="${i}" draggable="true">
        <span class="th-n">${i + 1}</span>
        ${thumb(s, i)}
        <div class="th-acts">
          <button data-act="dup" title="تكرار">${ui.copy}</button>
          <button data-act="hide" title="${s.hidden ? 'إظهار في العرض' : 'إخفاء من العرض'}">${s.hidden ? ui.eyeOff : ui.eye}</button>
          <button data-act="del" title="حذف">${ui.trash}</button>
        </div>
      </div>`).join('');
    scaleThumbs(r);
    const on = r.querySelector('.th.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  }
  function updateThumb(i) {
    const th = $(`#rail .th[data-i="${i}"]`); const s = S.deck.slides[i];
    if (!th || !s) return;
    const box = th.querySelector('.th-scale');
    box.innerHTML = SR.render(s, S.deck, ctxFor(i, { thumb: true }));
  }
  function fitStage() {
    const w = $('#stage-wrap'); const W = w.clientWidth, H = w.clientHeight;
    if (!W || !H) return;
    const sc = Math.min(W / 1920, H / 1080);
    const box = $('#stage-box');
    Object.assign(box.style, { width: 1920 * sc + 'px', height: 1080 * sc + 'px', left: (W - 1920 * sc) / 2 + 'px', top: (H - 1080 * sc) / 2 + 'px' });
    $('#stage').style.transform = `scale(${sc})`;
  }
  function renderStage() {
    const s = curSlide(), st = $('#stage');
    if (!s) { st.innerHTML = ''; $('#stage-info').innerHTML = ''; return; }
    st.innerHTML = SR.render(s, S.deck, ctxFor(S.cur, { edit: true }));
    st.querySelectorAll('[data-k]').forEach(el => {
      try { el.contentEditable = 'plaintext-only'; } catch (e) { /* متصفحات قديمة */ }
      if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
      el.spellcheck = false;
    });
    fitStage();
    const T = TYPES[s.type];
    $('#stage-info').innerHTML = `<b>الشريحة ${S.cur + 1} من ${S.deck.slides.length}</b><span class="tag">${T.name}</span><span class="tag">${T.variants[SR.variantOf(s)]}</span>${s.hidden ? '<span class="tag">مخفية في العرض</span>' : ''}${s.build ? '<span class="tag">تتابع بالنقر</span>' : ''}`;
  }
  function renderVariants() {
    const s = curSlide(), box = $('#variants');
    if (!s) { box.innerHTML = ''; return; }
    const T = TYPES[s.type], vk = SR.variantOf(s);
    box.innerHTML = Object.entries(T.variants).map(([k, name]) =>
      `<button class="var ${vk === k ? 'on' : ''}" data-v="${k}">${thumb(Object.assign({}, s, { variant: k }), S.cur)}<span>${name}</span></button>`).join('');
    scaleThumbs(box);
  }
  let refreshT = 0;
  function refreshSoon(opt) {
    opt = opt || {};
    clearTimeout(refreshT);
    refreshT = setTimeout(() => {
      if (opt.stage !== false && !$('#stage').contains(document.activeElement)) renderStage();
      updateThumb(S.cur);
      if (opt.variants !== false) renderVariants();
      if (opt.all) renderRail();
    }, 140);
  }

  /* ---------- عمليات الشرائح ---------- */
  function select(i) {
    if (!S.deck.slides.length) return;
    S.cur = Math.max(0, Math.min(i, S.deck.slides.length - 1));
    $$('#rail .th').forEach(t => t.classList.toggle('on', +t.dataset.i === S.cur));
    const on = $('#rail .th.on'); if (on) on.scrollIntoView({ block: 'nearest' });
    renderStage(); renderVariants(); renderInsp();
  }
  function addSlide(type, variant) {
    snap();
    const s = newSlide(type, variant);
    S.deck.slides.splice(S.cur + 1, 0, s);
    S.cur = S.cur + 1 > S.deck.slides.length - 1 ? S.deck.slides.length - 1 : S.cur + 1;
    if (S.deck.slides.length === 1) S.cur = 0;
    renderAll(); save();
  }
  function dupSlide(i) {
    snap();
    const c = clone(S.deck.slides[i]); c.id = uid();
    S.deck.slides.splice(i + 1, 0, c); S.cur = i + 1; renderAll(); save();
  }
  function delSlide(i) {
    if (!S.deck.slides[i]) return;
    snap();
    S.deck.slides.splice(i, 1);
    S.cur = Math.max(0, Math.min(S.cur, S.deck.slides.length - 1));
    renderAll(); save();
    toast('حُذفت الشريحة', '', { label: 'تراجع', fn: undo });
  }
  function moveSlide(from, to) {
    if (from === to || from + 1 === to) return;
    snap();
    const [s] = S.deck.slides.splice(from, 1);
    const at = to > from ? to - 1 : to;
    S.deck.slides.splice(at, 0, s); S.cur = at; renderAll(); save();
  }
  function setVariant(v) { const s = curSlide(); if (!s || s.variant === v) return; snap(); s.variant = v; renderStage(); renderVariants(); updateThumb(S.cur); renderInsp(); save(); }
  function convertType(type) {
    const s = curSlide(); if (!s || s.type === type) return;
    snap();
    const T = TYPES[type], old = s.data || {}, nd = SCHEMA.sampleFor(type);
    T.fields.forEach(f => {
      if (f.t === 'list') {
        const src = Array.isArray(old[f.k]) ? old[f.k] : (Array.isArray(old.items) ? old.items : Array.isArray(old.rows) ? old.rows : null);
        if (src && src.length) nd[f.k] = src.map((it, i) => { const base = clone(nd[f.k][i] || f.item); Object.keys(base).forEach(k => { if (typeof it[k] === 'string' && it[k]) base[k] = it[k]; }); if (!it.title && it.label && 'title' in base) base.title = it.label; if (!it.label && it.title && 'label' in base) base.label = it.title; return base; });
      } else if (!f.k.includes('.') && typeof old[f.k] === 'string' && old[f.k]) nd[f.k] = old[f.k];
      else if (!f.k.includes('.') && f.t === 'media' && old[f.k]) nd[f.k] = old[f.k];
    });
    s.type = type; s.variant = Object.keys(T.variants)[0]; s.data = nd; s.bg = 'auto';
    renderAll(); save();
  }

  /* ---------- اللوحة الجانبية ---------- */
  function renderInsp() {
    $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
    const s = curSlide(), body = $('#insp');
    if (!s) { body.innerHTML = '<p class="hint">لا توجد شرائح. أضف شريحة جديدة للبدء.</p>'; return; }
    const st = body.scrollTop;
    body.innerHTML = ({ content: tabContent, design: tabDesign, motion: tabMotion, notes: tabNotes })[S.tab](s);
    body.scrollTop = st;
  }
  const opt = (obj, cur) => Object.entries(obj).map(([k, v]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${v}</option>`).join('');
  const firstText = it => esc(String(it.title || it.label || it.value || it.date || '').split('\n')[0] || '—');

  function field(f, data, prefix) {
    const path = (prefix || '') + f.k;
    const v = SR.get(data, path);
    switch (f.t) {
      case 'area': return `<div class="fld"><label>${f.l}</label><textarea class="inp" data-path="${path}" rows="2">${esc(v == null ? '' : v)}</textarea></div>`;
      case 'num': return `<div class="fld"><label>${f.l}</label><input class="inp" inputmode="decimal" data-path="${path}" value="${esc(v == null ? '' : v)}" placeholder="تلقائي"></div>`;
      case 'icon': return `<div class="fld"><label>${f.l}</label><div class="icon-cur"><span class="sw">${SR.icon(v || 'star')}</span><button class="btn sm" data-icon="${path}">تغيير الأيقونة</button></div></div>`;
      case 'media': return mediaWidget('data', path, v, f.accept, f.l);
      case 'list': return listField(f, data, path);
      default: return `<div class="fld"><label>${f.l}</label><input class="inp" data-path="${path}" value="${esc(v == null ? '' : v)}"></div>`;
    }
  }
  /* تعريف الحقل من مساره، ويدعم القوائم المتداخلة مثل items.0.subs */
  function fieldDef(type, path) {
    let fs = TYPES[type].fields, f = null;
    for (const k of String(path).split('.').filter(k => !/^\d+$/.test(k))) {
      f = (fs || []).find(x => x.k === k); if (!f) return null; fs = f.fields;
    }
    return f;
  }
  function listField(f, data, path) {
    const arr = SR.get(data, path) || [];
    const open = S.open[path] == null ? 0 : S.open[path];
    return `<div class="sec"><div class="sec-t">${f.l} <span class="hint">${arr.length} عناصر</span></div>
      <div class="list-items">${arr.map((it, i) => `
        <div class="li ${open === i ? 'open' : ''}" data-li="${path}" data-idx="${i}">
          <div class="li-h" data-li-toggle><span class="t">${i + 1}. ${firstText(it)}</span>
            <button class="ic-btn" data-li-act="up" title="أعلى">${ui.up}</button>
            <button class="ic-btn" data-li-act="down" title="أسفل">${ui.down}</button>
            <button class="ic-btn" data-li-act="dup" title="تكرار">${ui.copy}</button>
            <button class="ic-btn danger" data-li-act="del" title="حذف">${ui.trash}</button>
          </div>
          <div class="li-b">${f.fields.map(sf => field(sf, data, `${path}.${i}.`)).join('')}</div>
        </div>`).join('')}
      </div>
      <button class="btn soft block" data-li-add="${path}" style="margin-top:8px">${ui.plus} إضافة عنصر</button></div>`;
  }
  function mediaWidget(scope, path, m, accept, label) {
    if (typeof m === 'string') m = { src: m };
    const src = m && m.src;
    const yt = src && SR.youtubeId(src);
    const kind = src ? (yt ? 'youtube' : (m.kind || kindOfUrl(src))) : '';
    let prev = '<span>لا يوجد ملف بعد</span>';
    if (src) {
      if (kind === 'video') prev = m.poster ? `<img src="${esc(res(m.poster))}">` : `<video src="${esc(res(src))}" muted preload="metadata"></video>`;
      else if (kind === 'youtube') prev = `<img src="https://i.ytimg.com/vi/${yt}/hqdefault.jpg">`;
      else if (kind === 'audio') prev = `<audio src="${esc(res(src))}" controls style="width:92%"></audio>`;
      else prev = `<img src="${esc(res(src))}">`;
    }
    const kl = { image: 'صورة', video: 'فيديو', youtube: 'يوتيوب', audio: 'صوت' }[kind] || '';
    const isVid = kind === 'video' || kind === 'youtube';
    const chk = (k, l, def) => `<label><input type="checkbox" data-mw-opt="${k}" ${(m[k] == null ? def : m[k]) ? 'checked' : ''}> ${l}</label>`;
    let opts = '';
    if (isVid && scope !== 'slide-bg') opts = `<div class="mw-opts">${chk('autoplay', 'تشغيل تلقائي', true)}${chk('loop', 'تكرار', false)}${chk('muted', 'كتم الصوت', false)}${kind === 'video' ? chk('controls', 'أزرار التحكم', true) : ''}</div>`;
    if (kind === 'audio') opts = `<div class="mw-opts">${chk('loop', 'تكرار', false)}</div>`;
    if ((kind === 'image' || kind === 'video') && scope === 'data') opts += `<div class="mw-opts"><label><input type="checkbox" data-mw-opt="fit" data-on="contain" data-off="cover" ${m.fit === 'contain' ? 'checked' : ''}> إظهار كامل الصورة بدون قص</label></div>`;
    const urlOk = accept !== 'audio';
    return `<div class="fld"><label>${label}</label><div class="mw" data-mw="${scope}" data-path="${path}" data-accept="${accept}">
      <div class="mw-prev">${prev}${kl ? `<span class="kind">${kl}</span>` : ''}</div>
      <div class="row">
        <button class="btn sm" data-mw-act="upload">${ui.upload} رفع ملف</button>
        ${urlOk ? `<button class="btn sm" data-mw-act="url">${ui.link} رابط</button>` : ''}
        ${src ? `<button class="btn sm danger" data-mw-act="remove">إزالة</button>` : ''}
      </div>
      <div class="row mw-url" hidden style="margin-top:8px"><input class="inp" dir="ltr" placeholder="https://… (صورة، mp4، يوتيوب)"><button class="btn sm acc" data-mw-act="url-ok">إضافة</button></div>
      ${opts}
    </div></div>`;
  }
  function tabContent(s) {
    const T = TYPES[s.type];
    const fields = T.fields.filter(f => !(f.k === 'image' && s.type === 'bullets' && SR.variantOf(s) !== 'media') && !(f.k === 'labelHead' && SR.variantOf(s) !== 'table'));
    return `<div class="sec"><div class="sec-t">${T.name}<span class="hint">عدّل النص هنا أو مباشرة على الشريحة</span></div>
      ${fields.map(f => field(f, s.data)).join('')}</div>`;
  }
  function tonesChips(cur, s) {
    const t = S.deck.theme;
    return Object.entries(TONES).map(([k, l]) => {
      const p = SR.palette(t, Object.assign({}, s, { bg: k }));
      return `<button data-tone="${k}" class="${k === cur ? 'on' : ''}"><i class="dot" style="background:${p.css}"></i>${l}</button>`;
    }).join('');
  }
  function rng(attr, val, min, max, step, fmt) {
    return `<div class="rng"><input type="range" ${attr} min="${min}" max="${max}" step="${step}" value="${val}"><output>${fmt ? fmt(val) : val}</output></div>`;
  }
  const pctFmt = v => Math.round(v * 100) + '%';
  function tabDesign(s) {
    const tk = s.bg || 'auto';
    return `
      <div class="sec"><div class="sec-t">التصميم</div>
        <div class="chips">${Object.entries(TYPES[s.type].variants).map(([k, l]) => `<button data-v="${k}" class="${SR.variantOf(s) === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      </div>
      <div class="sec"><div class="sec-t">لون الخلفية</div>
        <div class="chips">${tonesChips(tk, s)}</div>
        ${tk === 'custom' || tk === 'custom-gradient' ? `<div class="row" style="margin-top:10px">
          <label class="clr grow"><input type="color" data-sp="bgColor" value="${SR.color.hex(s.bgColor || S.deck.theme.colors.primary)}"><span>اللون</span></label>
          ${tk === 'custom-gradient' ? `<label class="clr grow"><input type="color" data-sp="bgColor2" value="${SR.color.hex(s.bgColor2 || S.deck.theme.colors.secondary)}"><span>اللون الثاني</span></label>` : ''}
        </div>` : ''}
        <p class="hint">"تلقائي" يختار أنسب خلفية من هويتك لكل تصميم. الألوان تتبع الهوية وتتغير معها.</p>
      </div>
      <div class="sec">
        ${mediaWidget('slide', 'bgImage', s.bgImage, 'image,video', 'صورة أو فيديو في الخلفية')}
        ${s.bgImage && s.bgImage.src ? `<div class="fld"><label>شفافية الطبقة فوق الخلفية</label>${rng('data-sp="bgOverlay" data-num', s.bgOverlay == null ? 0.55 : s.bgOverlay, 0, 0.95, 0.05, pctFmt)}</div>` : ''}
      </div>
      <div class="sec"><div class="sec-t">النص</div>
        <div class="fld"><label>حجم النص في هذه الشريحة</label>${rng('data-sp="textScale" data-num', s.textScale || 1, 0.6, 1.6, 0.05, pctFmt)}</div>
        <label class="tog">محاذاة في الوسط<input type="checkbox" data-sp="align" data-on="center" data-off="" ${s.align === 'center' ? 'checked' : ''}><span class="sw"></span></label>
      </div>
      <div class="sec"><div class="sec-t">العناصر</div>
        <label class="tog">الزخارف<input type="checkbox" data-sp="decor" data-on="inherit" data-off="none" ${s.decor !== 'none' ? 'checked' : ''}><span class="sw"></span></label>
        <label class="tog">التذييل (الشعار والرقم)<input type="checkbox" data-sp="noFooter" data-on="" data-off="1" ${!s.noFooter ? 'checked' : ''}><span class="sw"></span></label>
        <label class="tog">إخفاء من العرض<input type="checkbox" data-sp="hidden" ${s.hidden ? 'checked' : ''}><span class="sw"></span></label>
      </div>
      <div class="sec"><div class="sec-t">تحويل نوع الشريحة</div>
        <select class="sel" data-convert>${Object.entries(TYPES).map(([k, T]) => `<option value="${k}" ${k === s.type ? 'selected' : ''}>${T.name}</option>`).join('')}</select>
        <p class="hint">يحاول الحفاظ على العنوان والعناصر عند التحويل.</p>
      </div>`;
  }
  function tabMotion(s) {
    const t = S.deck.theme;
    return `
      <div class="sec"><div class="sec-t">انتقال الشريحة</div>
        <select class="sel" data-sp="transition"><option value="inherit">حسب الهوية (${TRANSITIONS[t.transition] || ''})</option>${opt(TRANSITIONS, s.transition)}</select>
      </div>
      <div class="sec"><div class="sec-t">حركة العناصر</div>
        <select class="sel" data-sp="anim"><option value="inherit">حسب الهوية (${ANIMS[t.anim] || ''})</option>${opt(ANIMS, s.anim)}</select>
        <label class="tog" style="margin-top:8px"><span>إظهار العناصر بالتتابع<small>كل نقرة تُظهر عنصراً (بطاقة، رقم، محطة…)</small></span><input type="checkbox" data-sp="build" ${s.build ? 'checked' : ''}><span class="sw"></span></label>
        <button class="btn block" data-preview style="margin-top:6px">${ui.play} معاينة الحركة</button>
      </div>
      <div class="sec"><div class="sec-t">صوت الانتقال</div>
        <div class="row"><select class="sel grow" data-sp="sfx"><option value="inherit">حسب الهوية (${SOUNDS[t.sound] || ''})</option>${opt(SOUNDS, s.sfx)}</select>
        <button class="btn" data-sfx-test="${s.sfx && s.sfx !== 'inherit' ? s.sfx : t.sound}" title="تجربة">${ui.sound}</button></div>
      </div>
      <div class="sec">
        ${mediaWidget('slide', 'audio', s.audio, 'audio', 'تعليق صوتي أو موسيقى لهذه الشريحة')}
        <p class="hint">يبدأ عند دخول الشريحة ويتوقف عند مغادرتها.</p>
      </div>
      <div class="sec"><div class="sec-t">التقدم التلقائي</div>
        <div class="row"><input class="inp" type="number" min="0" max="600" step="1" data-sp="auto" data-num value="${s.auto || 0}" style="width:100px"><span class="hint">ثانية (0 = يدوي)</span></div>
      </div>`;
  }
  function tabNotes(s) {
    return `<div class="sec"><div class="sec-t">ملاحظات المقدم</div>
      <textarea class="inp" data-sp="notes" rows="12" placeholder="تظهر أثناء العرض بالضغط على N، وتُصدَّر مع ملف PowerPoint">${esc(s.notes || '')}</textarea></div>`;
  }

  /* ---------- أحداث اللوحة الجانبية ---------- */
  const insp = $('#insp');
  function scopeObj(scope) {
    if (scope === 'data') return curSlide().data;
    if (scope === 'slide') return curSlide();
    if (scope === 'theme') return S.deck.theme;
    return S.deck;
  }
  insp.addEventListener('input', e => {
    const t = e.target, s = curSlide();
    if (!s) return;
    if (t.dataset.path && !t.closest('.mw')) {
      snap('f:' + S.cur + t.dataset.path);
      setPath(s.data, t.dataset.path, t.value);
      const li = t.closest('.li'); if (li) li.querySelector('.li-h .t').textContent = `${+li.dataset.idx + 1}. ${firstText(SR.get(s.data, li.dataset.li + '.' + li.dataset.idx))}`.replace(/&[a-z#0-9]+;/g, m => ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" }[m] || m));
      refreshSoon(); save(); return;
    }
    if (t.dataset.sp) {
      const k = t.dataset.sp;
      let v;
      if (t.type === 'checkbox') v = t.dataset.on !== undefined ? (t.checked ? t.dataset.on : t.dataset.off) : t.checked;
      else if (t.dataset.num !== undefined) v = +t.value;
      else v = t.value;
      snap('sp:' + S.cur + k);
      s[k] = v;
      const out = t.parentElement.querySelector('output'); if (out) out.textContent = /Scale|Overlay/.test(k) ? pctFmt(v) : v;
      if (k === 'hidden' || k === 'build') { renderStage(); updateThumb(S.cur); $$('#rail .th')[S.cur].classList.toggle('hidden-slide', !!s.hidden); }
      refreshSoon(); save(); return;
    }
    if (t.dataset.mwOpt) {
      const mw = t.closest('.mw'); const obj = scopeObj(mw.dataset.mw); const m = SR.get(obj, mw.dataset.path);
      if (!m) return;
      snap();
      m[t.dataset.mwOpt] = t.dataset.on !== undefined ? (t.checked ? t.dataset.on : t.dataset.off) : t.checked;
      refreshSoon(); save();
    }
  });
  insp.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('[data-convert]')) convertType(t.value);
  });
  insp.addEventListener('click', async e => {
    const s = curSlide(); if (!s) return;
    const b = e.target.closest('button,[data-li-toggle]'); if (!b) return;
    if (b.dataset.v) { setVariant(b.dataset.v); return; }
    if (b.dataset.tone) {
      snap(); s.bg = b.dataset.tone;
      if (s.bg === 'custom' && !s.bgColor) s.bgColor = SR.color.mix(S.deck.theme.colors.accent, '#ffffff', 0.15);
      renderInsp(); refreshSoon(); save(); return;
    }
    if (b.dataset.preview !== undefined) { previewAnim(); return; }
    if (b.dataset.sfxTest) { SR.sfx(b.dataset.sfxTest); return; }
    if (b.dataset.icon) { iconPicker(b, b.dataset.icon); return; }
    if (b.dataset.liAdd) {
      const path = b.dataset.liAdd, f = fieldDef(s.type, path); if (!f) return;
      snap(); const arr = SR.get(s.data, path) || [];
      arr.push(clone(f.item)); setPath(s.data, path, arr); S.open[path] = arr.length - 1;
      renderInsp(); refreshSoon(); save(); return;
    }
    const li = b.closest('.li');
    if (li && b.dataset.liAct) {
      e.stopPropagation();
      const path = li.dataset.li, i = +li.dataset.idx, arr = SR.get(s.data, path);
      snap();
      if (b.dataset.liAct === 'del') { arr.splice(i, 1); S.open[path] = Math.min(i, arr.length - 1); }
      if (b.dataset.liAct === 'dup') { arr.splice(i + 1, 0, clone(arr[i])); S.open[path] = i + 1; }
      if (b.dataset.liAct === 'up' && i > 0) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; S.open[path] = i - 1; }
      if (b.dataset.liAct === 'down' && i < arr.length - 1) { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; S.open[path] = i + 1; }
      renderInsp(); refreshSoon(); save(); return;
    }
    if (li && b.matches('[data-li-toggle]')) {
      const path = li.dataset.li, i = +li.dataset.idx;
      S.open[path] = li.classList.contains('open') ? -1 : i;
      $$(`.li[data-li="${path}"]`, insp).forEach(x => x.classList.toggle('open', +x.dataset.idx === S.open[path]));
      return;
    }
    const mw = b.closest('.mw');
    if (mw && b.dataset.mwAct) await mediaAction(mw, b.dataset.mwAct, () => { renderInsp(); refreshSoon(); save(); });
  });
  async function mediaAction(mw, act, done) {
    const scope = mw.dataset.mw, path = mw.dataset.path, obj = scopeObj(scope);
    if (act === 'upload') {
      const f = await pickFile(mw.dataset.accept); if (!f) return;
      const busy = toast('جارٍ تجهيز الملف…');
      try { const m = await mediaFromFile(f); snap(); setPath(obj, path, m); } catch (err) { toast('تعذر حفظ الملف: ' + err.message, 'err'); }
      busy.remove(); done();
    } else if (act === 'url') {
      const r = mw.querySelector('.mw-url'); r.hidden = !r.hidden; if (!r.hidden) r.querySelector('input').focus();
    } else if (act === 'url-ok') {
      const u = mw.querySelector('.mw-url input').value.trim();
      if (!/^https?:\/\//i.test(u)) { toast('أدخل رابطاً يبدأ بـ https://', 'err'); return; }
      const kind = kindOfUrl(u);
      snap(); setPath(obj, path, kind === 'video' ? { src: u, kind, autoplay: true, loop: false, muted: false } : { src: u, kind });
      done();
    } else if (act === 'remove') {
      snap(); setPath(obj, path, null); done();
    }
  }

  /* أيقونات */
  let popEl = null;
  function closePop() { if (popEl) { popEl.remove(); popEl = null; document.removeEventListener('mousedown', popOutside, true); } }
  function popOutside(e) { if (popEl && !popEl.contains(e.target)) closePop(); }
  function popover(anchor, html) {
    closePop();
    popEl = document.createElement('div'); popEl.className = 'pop'; popEl.innerHTML = html;
    document.body.appendChild(popEl);
    const r = anchor.getBoundingClientRect();
    let top = r.bottom + 6; if (top + popEl.offsetHeight > innerHeight - 10) top = Math.max(10, r.top - popEl.offsetHeight - 6);
    const left = Math.min(Math.max(10, r.right - popEl.offsetWidth), innerWidth - popEl.offsetWidth - 10);
    Object.assign(popEl.style, { top: top + 'px', left: left + 'px' });
    setTimeout(() => document.addEventListener('mousedown', popOutside, true));
    return popEl;
  }
  function iconPicker(anchor, path) {
    const s = curSlide(), cur = SR.get(s.data, path);
    const p = popover(anchor, `<div class="lbl">اختر أيقونة</div><div class="icon-grid">${ICONS.map(n => `<button data-n="${n}" class="${n === cur ? 'on' : ''}">${SR.icon(n)}</button>`).join('')}</div>`);
    p.addEventListener('click', e => {
      const b = e.target.closest('[data-n]'); if (!b) return;
      snap(); setPath(s.data, path, b.dataset.n); closePop(); renderInsp(); refreshSoon(); save();
    });
  }

  function previewAnim() {
    const sl = $('#stage .sr-slide'); if (!sl) return;
    sl.classList.remove('play', 'build'); void sl.offsetWidth; sl.classList.add('play');
    const s = curSlide(); const sfx = s.sfx && s.sfx !== 'inherit' ? s.sfx : S.deck.theme.sound; if (sfx) SR.sfx(sfx);
  }

  /* ---------- أحداث المسرح ---------- */
  const stage = $('#stage');
  stage.addEventListener('input', e => {
    const el = e.target.closest('[data-k]'); if (!el) return;
    const s = curSlide(), k = el.dataset.k;
    const v = el.innerText.replace(/\n$/, '');
    snap('st:' + S.cur + k);
    setPath(s.data, k, v);
    const f = insp.querySelector(`[data-path="${CSS.escape(k)}"]`);
    if (f && document.activeElement !== f) f.value = v;
    clearTimeout(refreshT);
    refreshT = setTimeout(() => { updateThumb(S.cur); }, 250);
    save();
  });
  stage.addEventListener('paste', e => {
    const el = e.target.closest('[data-k]'); if (!el || el.contentEditable === 'plaintext-only') return;
    e.preventDefault();
    document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain'));
  });
  stage.addEventListener('keydown', e => {
    if (e.key === 'Escape') e.target.blur();
  });
  stage.addEventListener('focusout', () => { setTimeout(() => { if (!stage.contains(document.activeElement)) renderVariants(); }, 0); });
  stage.addEventListener('click', async e => {
    if (e.target.closest('[data-k]')) return;
    const m = e.target.closest('[data-m]'); if (!m) return;
    const key = m.dataset.m, s = curSlide();
    const f = TYPES[s.type].fields.find(x => x.k === key);
    const file = await pickFile(f ? f.accept : 'image,video'); if (!file) return;
    const busy = toast('جارٍ تجهيز الملف…');
    try { const mo = await mediaFromFile(file); snap(); setPath(s.data, key, mo); } catch (err) { toast('تعذر حفظ الملف', 'err'); }
    busy.remove(); renderStage(); renderInsp(); updateThumb(S.cur); renderVariants(); save();
  });

  /* ---------- الشريط الجانبي ---------- */
  const rail = $('#rail');
  rail.addEventListener('click', e => {
    const th = e.target.closest('.th'); if (!th) return;
    const i = +th.dataset.i, b = e.target.closest('button[data-act]');
    if (!b) { select(i); return; }
    if (b.dataset.act === 'dup') dupSlide(i);
    if (b.dataset.act === 'del') delSlide(i);
    if (b.dataset.act === 'hide') { snap(); S.deck.slides[i].hidden = !S.deck.slides[i].hidden; renderRail(); if (i === S.cur) { renderStage(); renderInsp(); } save(); }
  });
  rail.addEventListener('dblclick', e => { const th = e.target.closest('.th'); if (th) present(+th.dataset.i); });
  let dragFrom = -1;
  rail.addEventListener('dragstart', e => { const th = e.target.closest('.th'); if (!th) return; dragFrom = +th.dataset.i; th.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(dragFrom)); });
  rail.addEventListener('dragover', e => {
    if (dragFrom < 0) return; e.preventDefault();
    $$('.th.drag-over', rail).forEach(x => x.classList.remove('drag-over'));
    const th = e.target.closest('.th'); if (th) th.classList.add('drag-over');
  });
  rail.addEventListener('drop', e => {
    if (dragFrom < 0) return; e.preventDefault();
    const th = e.target.closest('.th');
    const to = th ? +th.dataset.i : S.deck.slides.length;
    const from = dragFrom; dragFrom = -1;
    moveSlide(from, to);
  });
  rail.addEventListener('dragend', () => { dragFrom = -1; $$('.th', rail).forEach(x => x.classList.remove('drag-over', 'dragging')); });

  $('#variants').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) setVariant(b.dataset.v); });
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; S.tab = b.dataset.tab; renderInsp(); });

  /* ---------- نوافذ ---------- */
  function modal(o) {
    const bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal ${o.cls || ''}">
      <div class="modal-h"><div style="flex:1"><h3>${o.title}</h3>${o.sub ? `<p>${o.sub}</p>` : ''}</div><button class="ic-btn" data-close title="إغلاق">${ui.x}</button></div>
      <div class="modal-b">${o.body}</div>${o.foot ? `<div class="modal-f">${o.foot}</div>` : ''}</div>`;
    $('#modal-root').appendChild(bg);
    const onKey = e => { if (e.key === 'Escape' && !popEl) { e.stopPropagation(); close(); } };
    function close() { bg.remove(); document.removeEventListener('keydown', onKey, true); if (o.onClose) o.onClose(); }
    document.addEventListener('keydown', onKey, true);
    bg.addEventListener('mousedown', e => { if (e.target === bg) close(); });
    bg.querySelector('[data-close]').onclick = close;
    return { el: bg, close, $: s => bg.querySelector(s) };
  }
  let toastBox = $('#toasts');
  function toast(msg, kind, action) {
    const t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button>${esc(action.label)}</button>` : ''}`;
    if (action) t.querySelector('button').onclick = () => { action.fn(); t.remove(); };
    toastBox.appendChild(t);
    if (msg.indexOf('جارٍ') !== 0) setTimeout(() => t.remove(), action ? 6000 : 3800);
    return t;
  }
  function progress(title) {
    const el = document.createElement('div'); el.className = 'progress';
    el.innerHTML = `<div class="box"><b>${esc(title)}</b><div class="hint" data-msg>يرجى الانتظار…</div><div class="bar"><i></i></div></div>`;
    document.body.appendChild(el);
    return { set(p, msg) { el.querySelector('.bar i').style.width = Math.round(p * 100) + '%'; if (msg) el.querySelector('[data-msg]').textContent = msg; }, close() { el.remove(); } };
  }

  function openGallery() {
    let type = (curSlide() && curSlide().type) || 'cover';
    const m = modal({
      title: 'إضافة شريحة', sub: 'اختر النمط ثم التصميم — كل التصاميم تأخذ هويتك الحالية تلقائياً',
      body: `<div class="gal"><div class="gal-types">${Object.entries(TYPES).map(([k, T]) => `<button data-t="${k}"><span class="gi">${SR.icon(T.icon)}</span><span>${T.name}<small>${T.desc}</small></span></button>`).join('')}</div><div class="gal-grid"></div></div>`
    });
    const grid = m.$('.gal-grid');
    function show(t) {
      type = t;
      $$('.gal-types button', m.el).forEach(b => b.classList.toggle('on', b.dataset.t === t));
      grid.innerHTML = Object.entries(TYPES[t].variants).map(([v, name]) => `<button class="gal-card" data-v="${v}">${thumb(newSlide(t, v), 0)}<span>${name}</span></button>`).join('');
      scaleThumbs(grid);
    }
    m.$('.gal-types').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) show(b.dataset.t); });
    grid.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; addSlide(type, b.dataset.v); m.close(); });
    show(type);
  }

  /* ---------- الهوية ---------- */
  function hsl2hex(h, s, l) {
    s /= 100; l /= 100;
    const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
  }
  function hex2hsl(hx) {
    const [r, g, b] = SR.color.rgb(hx).map(v => v / 255);
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
    return [h, s * 100, l * 100];
  }
  function paletteFrom(primary, darkMode) {
    const [h, s] = hex2hsl(primary);
    return darkMode
      ? { primary, secondary: hsl2hex((h + 330) % 360, Math.min(80, s), 40), accent: hsl2hex((h + 160) % 360, 80, 62), bg: hsl2hex(h, 30, 8), surface: hsl2hex(h, 25, 14), text: hsl2hex(h, 20, 94), dark: hsl2hex(h, 35, 5) }
      : { primary, secondary: hsl2hex((h + 345) % 360, Math.min(70, s), 22), accent: hsl2hex((h + 160) % 360, 85, 55), bg: hsl2hex(h, 30, 98.5), surface: hsl2hex(h, 28, 94), text: hsl2hex(h, 30, 13), dark: hsl2hex(h, 40, 9) };
  }
  function fontOptions(cur) {
    const t = S.deck.theme;
    const custom = (t.customFonts || []).map(f => `<option value="${esc(f.name)}" ${f.name === cur ? 'selected' : ''}>${esc(f.name)} (مرفوع)</option>`).join('');
    return (custom ? `<optgroup label="خطوطك">${custom}</optgroup>` : '') + `<optgroup label="خطوط عربية">${FONTS.map(f => `<option ${f.name === cur ? 'selected' : ''}>${f.name}</option>`).join('')}</optgroup>`;
  }
  function openTheme() {
    const m = modal({ cls: 'theme-modal', title: 'هوية العرض', sub: 'أي تغيير هنا ينعكس فوراً على كل الشرائح وكل التصاميم', body: '<div class="theme-side"></div><div class="theme-prev"></div>' });
    const side = m.$('.theme-side'), prev = m.$('.theme-prev');
    let prevT = 0;
    function drawPrev() {
      clearTimeout(prevT);
      prevT = setTimeout(() => {
        const sl = S.deck.slides;
        const cur = sl[S.cur]; const pick = (cur ? [cur] : []).concat(['cover', 'stats', 'timeline', 'compare', 'section', 'bullets'].filter(tp => !cur || tp !== cur.type).map(tp => sl.find(x => x.type === tp) || newSlide(tp))).slice(0, 5);
        prev.innerHTML = `<div class="lbl">معاينة مباشرة</div>${thumb(pick[0], S.cur)}<div class="pv-row">${pick.slice(1).map((s, i) => thumb(s, i)).join('')}</div>`;
        scaleThumbs(prev);
      }, 60);
    }
    function draw() {
      const t = S.deck.theme;
      const c = t.colors;
      side.innerHTML = `
        <div class="sec"><div class="sec-t">هويات جاهزة</div>
          <div class="presets">${PRESETS.map(p => `<button class="preset ${t.preset === p.id ? 'on' : ''}" data-preset="${p.id}">
            <div class="sw">${['primary', 'secondary', 'accent', 'bg', 'surface'].map(k => `<i style="background:${p.colors[k]}"></i>`).join('')}</div>
            <b>${p.name}</b><small style="font-family:'${p.fontHead}'">${p.fontHead}</small></button>`).join('')}</div>
        </div>
        <div class="sec"><div class="sec-t">الألوان <button class="btn sm soft" data-gen>${ui.wand} توليد من اللون الرئيسي</button></div>
          <div class="colors">${Object.keys(COLOR_LABELS).map(k => `<label class="clr"><input type="color" data-color="${k}" value="${SR.color.hex(c[k])}"><span>${COLOR_LABELS[k]}</span><code>${SR.color.hex(c[k])}</code></label>`).join('')}</div>
        </div>
        <div class="sec"><div class="sec-t">الخطوط والأحجام</div>
          <div class="fld"><label>خط العناوين</label><select class="sel" data-th="fontHead">${fontOptions(t.fontHead)}</select><div class="font-prev" style="font-family:${SR.fontStack(t.fontHead)};font-weight:${t.headWeight}">إنجازات تتحدث عن نفسها 2026</div></div>
          <div class="fld"><label>خط النصوص</label><select class="sel" data-th="fontBody">${fontOptions(t.fontBody)}</select><div class="font-prev" style="font-family:${SR.fontStack(t.fontBody)};font-size:16px">نص تجريبي لوصف المحتوى داخل الشريحة.</div></div>
          <div class="fld"><label>سماكة العناوين</label><select class="sel" data-th="headWeight" data-num>${[400, 500, 600, 700, 800, 900].map(w => `<option value="${w}" ${+t.headWeight === w ? 'selected' : ''}>${{ 400: 'عادي', 500: 'متوسط', 600: 'شبه عريض', 700: 'عريض', 800: 'عريض جداً', 900: 'أسود' }[w]}</option>`).join('')}</select></div>
          <div class="fld"><label>حجم العناوين</label>${rng('data-th="headScale" data-num', t.headScale || 1, 0.6, 1.5, 0.05, pctFmt)}</div>
          <div class="fld"><label>حجم النصوص</label>${rng('data-th="bodyScale" data-num', t.bodyScale || 1, 0.6, 1.5, 0.05, pctFmt)}</div>
          <button class="btn block" data-font-up>${ui.upload} رفع خط مخصص (TTF / OTF / WOFF)</button>
          ${(t.customFonts || []).length ? `<div style="margin-top:8px">${t.customFonts.map((f, i) => `<div class="row" style="justify-content:space-between;padding:4px 0"><span style="font-family:'${esc(f.name)}';font-size:16px">${esc(f.name)}</span><button class="ic-btn danger" data-font-del="${i}">${ui.trash}</button></div>`).join('')}</div>` : ''}
        </div>
        <div class="sec"><div class="sec-t">الشكل</div>
          <div class="fld"><label>استدارة الزوايا</label>${rng('data-th="radius" data-num', t.radius, 0, 60, 1, v => v + 'px')}</div>
          <div class="fld"><label>الزخارف</label><div class="chips">${Object.entries(DECORS).map(([k, l]) => `<button data-decor="${k}" class="${t.decor === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        </div>
        <div class="sec"><div class="sec-t">العلامة</div>
          <div class="fld"><label>اسم الجهة (يظهر في التذييل)</label><input class="inp" data-th="brand" value="${esc(t.brand || '')}"></div>
          <div class="fld"><label>الشعار</label><div class="logo-box"><div class="lp">${t.logo ? `<img src="${esc(res(t.logo))}">` : ''}</div><button class="btn sm" data-logo>${ui.upload} رفع شعار</button>${t.logo ? '<button class="btn sm danger" data-logo-del>إزالة</button>' : ''}</div></div>
          <label class="tog">إظهار التذييل<input type="checkbox" data-th="footer" ${t.footer !== false ? 'checked' : ''}><span class="sw"></span></label>
          <label class="tog">ترقيم الشرائح<input type="checkbox" data-th="showNumber" ${t.showNumber !== false ? 'checked' : ''}><span class="sw"></span></label>
          <div class="fld"><label>شكل الأرقام</label><div class="chips"><button data-digits="latin" class="${t.digits !== 'arabic' ? 'on' : ''}">123</button><button data-digits="arabic" class="${t.digits === 'arabic' ? 'on' : ''}">١٢٣</button></div></div>
        </div>
        <div class="sec"><div class="sec-t">الحركة والصوت الافتراضية</div>
          <div class="fld"><label>انتقال الشرائح</label><select class="sel" data-th="transition">${opt(TRANSITIONS, t.transition)}</select></div>
          <div class="fld"><label>حركة العناصر</label><select class="sel" data-th="anim">${opt(ANIMS, t.anim)}</select></div>
          <div class="fld"><label>صوت الانتقال</label><div class="row"><select class="sel grow" data-th="sound">${opt(SOUNDS, t.sound)}</select><button class="btn" data-sfx-test title="تجربة">${ui.sound}</button></div></div>
          ${mediaWidget('deck', 'music', S.deck.music, 'audio', 'موسيقى خلفية لكامل العرض')}
        </div>`;
      drawPrev();
    }
    const commit = (redraw, key) => {
      applyFonts();
      if (redraw) draw(); else drawPrev();
      clearTimeout(commit.t);
      commit.t = setTimeout(() => { renderRail(); renderStage(); renderVariants(); if (S.tab !== 'content') renderInsp(); }, 120);
      save();
    };
    side.addEventListener('input', e => {
      const t = e.target, th = S.deck.theme;
      if (t.dataset.color) {
        snap('color:' + t.dataset.color); th.colors[t.dataset.color] = t.value; th.preset = 'custom';
        const code = t.parentElement.querySelector('code'); if (code) code.textContent = t.value;
        $$('.preset', side).forEach(p => p.classList.remove('on'));
        commit(false); return;
      }
      if (t.dataset.th) {
        const k = t.dataset.th;
        const v = t.type === 'checkbox' ? t.checked : (t.dataset.num !== undefined ? +t.value : t.value);
        snap('th:' + k); th[k] = v;
        const out = t.parentElement.querySelector('output'); if (out) out.textContent = k === 'radius' ? v + 'px' : pctFmt(v);
        commit(['fontHead', 'fontBody', 'headWeight'].includes(k)); return;
      }
      if (t.dataset.mwOpt) {
        const mw = t.closest('.mw'); const mm = SR.get(S.deck, mw.dataset.path); if (mm) { snap(); mm[t.dataset.mwOpt] = t.checked; save(); }
      }
    });
    side.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      const th = S.deck.theme;
      if (b.dataset.preset) { snap(); const p = PRESETS.find(x => x.id === b.dataset.preset); S.deck.theme = themeFromPreset(p, th); commit(true); return; }
      if (b.dataset.gen !== undefined) { snap(); th.colors = paletteFrom(th.colors.primary, SR.color.lum(th.colors.bg) < 0.3); th.preset = 'custom'; commit(true); return; }
      if (b.dataset.decor) { snap(); th.decor = b.dataset.decor; commit(true); return; }
      if (b.dataset.digits) { snap(); th.digits = b.dataset.digits; commit(true); return; }
      if (b.dataset.sfxTest !== undefined) { SR.sfx(th.sound); return; }
      if (b.dataset.logo !== undefined) { const f = await pickFile('image'); if (!f) return; const src = await storeFile(f); snap(); th.logo = src; commit(true); return; }
      if (b.dataset.logoDel !== undefined) { snap(); th.logo = ''; commit(true); return; }
      if (b.dataset.fontUp !== undefined) {
        const f = await pickFile('font'); if (!f) return;
        const src = await storeFile(f);
        const name = f.name.replace(/\.[^.]+$/, '').replace(/['";]/g, '').slice(0, 40) || 'خطي';
        snap(); th.customFonts = (th.customFonts || []).concat([{ name, src }]); th.fontHead = name;
        commit(true); toast('أُضيف الخط وطُبّق على العناوين'); return;
      }
      if (b.dataset.fontDel !== undefined) {
        snap(); const [f] = th.customFonts.splice(+b.dataset.fontDel, 1);
        if (th.fontHead === f.name) th.fontHead = 'Tajawal'; if (th.fontBody === f.name) th.fontBody = 'Tajawal';
        commit(true); return;
      }
      const mw = b.closest('.mw');
      if (mw && b.dataset.mwAct) await mediaAction(mw, b.dataset.mwAct, () => { draw(); save(); });
    });
    draw();
  }

  /* ---------- العروض المحفوظة ---------- */
  async function openDecks() {
    let all = [];
    try { all = await Store.all('decks'); } catch (e) { }
    if (!all.find(d => d.id === S.deck.id)) all.push(S.deck);
    all.sort((a, b) => (b.updated || 0) - (a.updated || 0));
    await Promise.all(all.map(d => loadDeckMedia({ t: d.theme, s: d.slides[0] })));
    const m = modal({
      cls: 'md', title: 'عروضي', sub: 'كل العروض محفوظة في هذا المتصفح فقط. استخدم "نسخة احتياطية" لنقلها لجهاز آخر.',
      body: `<div class="decks">
        <button class="deck-new" data-new="starter">${ui.plus}<span>عرض نموذجي</span><small class="hint">يحتوي كل أنماط الشرائح</small></button>
        <button class="deck-new" data-new="blank">${ui.plus}<span>عرض فارغ</span></button>
        ${all.map(d => {
          const s0 = d.slides[0];
          const th = s0 ? `<div class="th-box"><div class="th-scale">${SR.render(s0, d, { res, thumb: true, index: 0, total: d.slides.length })}</div></div>` : '<div class="th-box"></div>';
          return `<div class="deck-card ${d.id === S.deck.id ? 'on' : ''}" data-id="${d.id}">${th}<div class="dc-b"><div><b>${esc(d.title || 'بدون عنوان')}</b><small>${d.slides.length} شريحة · ${new Date(d.updated || Date.now()).toLocaleDateString('ar')}</small></div>
            <button class="ic-btn" data-dact="dup" title="نسخ">${ui.copy}</button><button class="ic-btn danger" data-dact="del" title="حذف">${ui.trash}</button></div></div>`;
        }).join('')}
      </div>`,
      foot: `<button class="btn" data-import>${ui.upload} استيراد نسخة احتياطية (JSON)</button>`
    });
    scaleThumbs(m.el);
    m.el.addEventListener('click', async e => {
      const nb = e.target.closest('[data-new]');
      if (nb) { const d = nb.dataset.new === 'starter' ? starterDeck(S.deck.theme.preset) : blankDeck(); if (nb.dataset.new === 'starter') d.theme = clone(S.deck.theme); await persist(d); await openDeck(d); m.close(); return; }
      if (e.target.closest('[data-import]')) {
        const f = await pickFile('.json,application/json'); if (!f) return;
        try { const d = JSON.parse(await f.text()); await importDeck(d); m.close(); } catch (err) { toast('ملف غير صالح: ' + err.message, 'err'); }
        return;
      }
      const card = e.target.closest('.deck-card'); if (!card) return;
      const d = all.find(x => x.id === card.dataset.id);
      const act = e.target.closest('[data-dact]');
      if (act && act.dataset.dact === 'dup') { const c = clone(d); c.id = uid(); c.title = (c.title || '') + ' (نسخة)'; c.updated = Date.now(); await persist(c); m.close(); openDecks(); return; }
      if (act && act.dataset.dact === 'del') {
        if (!confirm(`حذف العرض "${d.title}" نهائياً من هذا المتصفح؟ لا يمكن التراجع.`)) return;
        await Store.del('decks', d.id).catch(() => { });
        if (d.id === S.deck.id) { const rest = all.filter(x => x.id !== d.id); await openDeck(rest[0] || starterDeck()); if (!rest[0]) await persist(S.deck); }
        await gcMedia(); m.close(); openDecks(); return;
      }
      if (d.id !== S.deck.id) await openDeck(d);
      m.close();
    });
  }
  async function persist(d) { if (!S.memOnly) await Store.put('decks', d); }
  async function importDeck(d) {
    if (!d || !Array.isArray(d.slides)) throw new Error('لا يحتوي على شرائح');
    const busy = progress('جارٍ الاستيراد');
    const map = {};
    const urls = new Set();
    (function walk(v) { if (typeof v === 'string' && v.startsWith('data:')) urls.add(v); else if (v && typeof v === 'object') Object.values(v).forEach(walk); })(d);
    let i = 0;
    for (const u of urls) {
      const blob = await (await fetch(u)).blob();
      map[u] = await storeFile(new File([blob], 'media', { type: blob.type }));
      busy.set(++i / urls.size);
    }
    const fix = v => (typeof v === 'string' ? (map[v] || v) : Array.isArray(v) ? v.map(fix) : (v && typeof v === 'object') ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x)])) : v);
    const nd = migrate(fix(d));
    nd.id = uid(); nd.updated = Date.now();
    await persist(nd); busy.close();
    await openDeck(nd);
    toast('تم استيراد العرض');
  }
  async function gcMedia() {
    if (S.memOnly) return;
    try {
      const decks = await Store.all('decks'); const used = new Set();
      decks.concat([S.deck]).forEach(d => refsOf(d).forEach(x => used.add(x)));
      const keys = await Store.keys('media');
      for (const k of keys) if (!used.has(k)) await Store.del('media', k);
    } catch (e) { }
  }
  async function openDeck(d) {
    migrate(d);
    S.deck = d; S.cur = 0; S.hist = []; S.fut = []; S.open = {};
    await loadDeckMedia(d);
    applyFonts();
    $('#deck-title').value = d.title || '';
    document.title = (d.title ? d.title + ' — ' : '') + 'سلايدِت';
    renderAll(); setSave('ok');
    if (!S.memOnly) Store.put('kv', d.id, 'current').catch(() => { });
  }

  /* ---------- التشغيل والتصدير ---------- */
  function present(from) {
    if (!S.deck.slides.length) return;
    closePop();
    const start = S.deck.slides.slice(0, from || 0).filter(s => !s.hidden).length;
    SR.play(document.body, S.deck, {
      res, start, fullscreen: true,
      onExit: i => {
        const vis = S.deck.slides.map((s, k) => (s.hidden ? -1 : k)).filter(k => k >= 0);
        if (vis[i] != null) select(vis[i]);
      }
    });
  }
  function openExport() {
    const m = modal({
      cls: 'md', title: 'تصدير العرض', sub: 'العرض محفوظ في هذا المتصفح فقط — صدّره لمشاركته أو للاحتفاظ بنسخة',
      body: `<div class="exp-grid">
        <button class="exp" data-x="pptx-edit"><span class="ex-ic" style="background:#c43e1c">PPTX</span><b>PowerPoint قابل للتعديل</b><small>التصميم كخلفية مع نصوص قابلة للتحرير، فيديو وصوت، انتقالات، وملاحظات المقدم.</small></button>
        <button class="exp" data-x="pptx-img"><span class="ex-ic" style="background:#8f2d14">PPTX</span><b>PowerPoint مطابق 100%</b><small>كل شريحة صورة مطابقة تماماً للتصميم، مع الفيديو والانتقالات.</small></button>
        <button class="exp" data-x="pdf"><span class="ex-ic" style="background:#d93025">PDF</span><b>ملف PDF</b><small>يفتح نافذة الطباعة — اختر "حفظ بصيغة PDF". نصوص حادة قابلة للبحث.</small></button>
        <button class="exp" data-x="html"><span class="ex-ic" style="background:#e66a1f">HTML</span><b>عرض تفاعلي HTML</b><small>ملف واحد يعمل في أي متصفح بكل الحركات والأصوات والفيديو.</small></button>
        <button class="exp" data-x="json"><span class="ex-ic" style="background:#3b3f4c">JSON</span><b>نسخة احتياطية</b><small>لنقل العرض بكل وسائطه إلى متصفح أو جهاز آخر (من "عروضي" ← استيراد).</small></button>
      </div>
      <div class="note"><b>عن صيغة PPT القديمة:</b> المتصفح لا يستطيع إنشاء ملفات PPT (97-2003) الثنائية. افتح ملف PPTX في PowerPoint واختر "حفظ باسم ← PowerPoint 97-2003" إن احتجتها.<br>
      <b>الخطوط:</b> ملف PowerPoint يستخدم اسم الخط؛ ثبّت خط "${esc(S.deck.theme.fontHead)}" على الجهاز لتظهر النصوص القابلة للتعديل كما هي.</div>`
    });
    m.el.addEventListener('click', async e => {
      const b = e.target.closest('[data-x]'); if (!b) return;
      m.close();
      const x = b.dataset.x;
      try {
        if (x === 'pptx-edit') await Exporter.pptx(App, 'edit');
        else if (x === 'pptx-img') await Exporter.pptx(App, 'image');
        else if (x === 'pdf') await Exporter.pdf(App);
        else if (x === 'html') await Exporter.html(App);
        else if (x === 'json') await Exporter.json(App);
      } catch (err) {
        console.error(err);
        $$('.progress').forEach(p => p.remove());
        toast('تعذر التصدير: ' + (err && err.message || err), 'err');
      }
    });
  }

  /* ---------- الشريط العلوي واختصارات ---------- */
  $('#btn-add').onclick = openGallery;
  $('#btn-theme').onclick = openTheme;
  $('#btn-play').onclick = () => present(0);
  $('#btn-play-here').onclick = () => present(S.cur);
  $('#btn-preview-anim').onclick = previewAnim;
  $('#btn-export').onclick = openExport;
  $('#btn-decks').onclick = openDecks;
  $('#btn-undo').onclick = undo;
  $('#btn-redo').onclick = redo;
  $('#deck-title').addEventListener('input', e => { snap('title'); S.deck.title = e.target.value; document.title = e.target.value + ' — سلايدِت'; save(); });

  document.addEventListener('keydown', e => {
    if (document.querySelector('.srp')) return;
    const inField = e.target.closest && e.target.closest('input,textarea,select,[contenteditable="true"],[contenteditable="plaintext-only"]');
    const mod = e.ctrlKey || e.metaKey;
    if (e.key === 'F5' || (mod && e.key === 'Enter')) { e.preventDefault(); present(e.shiftKey ? S.cur : 0); return; }
    if ($('#modal-root').children.length) return;
    if (mod && e.code === 'KeyZ' && !inField) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && e.code === 'KeyY' && !inField) { e.preventDefault(); redo(); return; }
    if (mod && e.code === 'KeyD') { e.preventDefault(); dupSlide(S.cur); return; }
    if (mod && e.code === 'KeyM') { e.preventDefault(); openGallery(); return; }
    if (inField) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); select(S.cur + 1); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); select(S.cur - 1); }
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); delSlide(S.cur); }
  });
  new ResizeObserver(() => { fitStage(); }).observe($('#stage-wrap'));
  let rszT = 0;
  window.addEventListener('resize', () => { clearTimeout(rszT); rszT = setTimeout(() => { scaleThumbs($('#rail')); scaleThumbs($('#variants')); }, 100); });
  document.fonts && document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => { fitStage(); });

  /* ---------- البدء ---------- */
  (async function boot() {
    let deck = null;
    try {
      const id = await Store.get('kv', 'current');
      if (id) deck = await Store.get('decks', id);
      if (!deck) { const all = await Store.all('decks'); deck = all.sort((a, b) => (b.updated || 0) - (a.updated || 0))[0]; }
      if (!deck) { deck = starterDeck(); await Store.put('decks', deck); }
    } catch (e) {
      S.memOnly = true;
      deck = starterDeck();
      toast('التخزين المحلي غير متاح في هذا المتصفح — لن تُحفظ التعديلات', 'err');
    }
    await openDeck(deck);
    gcMedia();
  })();
})();
