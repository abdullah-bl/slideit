/* التصدير: PPTX (قابل للتعديل / مطابق)، PDF، HTML، JSON */
window.Exporter = (() => {
  'use strict';
  const PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
  /* تُحمَّل المكتبات عند الحاجة فقط: من مجلد vendor إن وُجد (للعمل دون إنترنت)، وإلا من CDN */
  const LIBS = {
    PptxGenJS: ['vendor/pptxgen.bundle.js', 'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js'],
    htmlToImage: ['vendor/html-to-image.js', 'https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js'],
    JSZip: ['vendor/jszip.min.js', 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js']
  };
  const loadScript = src => new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.onload = resolve; s.onerror = () => { s.remove(); reject(new Error(src)); };
    document.head.appendChild(s);
  });
  async function need(name) {
    if (window[name]) return;
    for (const u of LIBS[name]) {
      try { await loadScript(u); if (window[name]) return; } catch (e) { /* جرّب المصدر التالي */ }
    }
    throw new Error('تعذر تحميل مكتبة التصدير (' + name + ') — تأكد من الاتصال بالإنترنت');
  }

  const blobToDataURL = b => new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = () => reject(r.error); r.readAsDataURL(b); });
  async function urlToDataURL(u) { try { return await blobToDataURL(await (await fetch(u)).blob()); } catch (e) { return null; } }
  async function blobOf(src) {
    if (!src) return null;
    if (src.startsWith('idb:')) { const r = await Store.get('media', src.slice(4)); return r ? r.blob : null; }
    try { const r = await fetch(src); return r.ok ? await r.blob() : null; } catch (e) { return null; }
  }
  const fname = t => (String(t || 'عرض').replace(/[\\/:*?"<>|\n\r]+/g, ' ').trim() || 'عرض').slice(0, 90);
  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  function waitAssets(el, ms) {
    const imgs = [...el.querySelectorAll('img')];
    return Promise.race([
      Promise.all(imgs.map(i => (i.complete ? (i.decode ? i.decode().catch(() => { }) : 0) : new Promise(r => { i.onload = i.onerror = r; })))),
      new Promise(r => setTimeout(r, ms || 6000))
    ]);
  }

  /* يستبدل مراجع idb: بروابط data: ليصبح الملف مكتفياً بذاته */
  async function inlineDeck(deck, onp) {
    const d = JSON.parse(JSON.stringify(deck));
    const ids = [...App.refsOf(d)];
    const map = {};
    for (let i = 0; i < ids.length; i++) {
      const b = await blobOf('idb:' + ids[i]);
      if (b) map['idb:' + ids[i]] = await blobToDataURL(b);
      if (onp) onp((i + 1) / ids.length);
    }
    const fix = v => (typeof v === 'string' ? (map[v] || v) : Array.isArray(v) ? v.map(fix) : (v && typeof v === 'object') ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x)])) : v);
    return fix(d);
  }

  /* ---------- JSON ---------- */
  async function json(App) {
    const pr = App.progress('تجهيز النسخة الاحتياطية');
    const d = await inlineDeck(App.deck, p => pr.set(p * 0.95));
    d.format = 'slideit/1';
    download(new Blob([JSON.stringify(d)], { type: 'application/json' }), fname(d.title) + '.slideit.json');
    pr.close(); App.toast('تم حفظ النسخة الاحتياطية');
  }

  /* ---------- HTML ---------- */
  function fontLinks(t) {
    const fonts = [...new Set([t.fontHead, t.fontBody])].map(n => SCHEMA.FONTS.find(f => f.name === n)).filter(Boolean);
    if (!fonts.length) return '';
    return `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts.map(f => `family=${encodeURIComponent(f.name).replace(/%20/g, '+')}:wght@${f.w}`).join('&')}&display=swap">`;
  }
  async function html(App) {
    const pr = App.progress('تجهيز ملف HTML التفاعلي');
    const d = await inlineDeck(App.deck, p => pr.set(p * 0.9));
    const t = d.theme;
    const data = JSON.stringify(d).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    const doc = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="SlideIt">
<title>${SR.esc(d.title || 'عرض')}</title>
${fontLinks(t)}
<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}
${SR_CSS}
${SR.fontCSS(t, x => x)}
.srp-hint{position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:2147483647;background:rgba(0,0,0,.7);color:#fff;font:14px system-ui,sans-serif;padding:8px 14px;border-radius:10px;pointer-events:none;transition:opacity .6s;direction:rtl}
</style>
</head>
<body>
<script>window.SR=(${SlideRuntime.toString()})();</script>
<script>
var DECK=${data};
SR.play(document.body, DECK, { hash: true });
(function(){var h=document.createElement('div');h.className='srp-hint';h.textContent='← → للتنقل · F ملء الشاشة · O كل الشرائح · M الصوت';document.body.appendChild(h);setTimeout(function(){h.style.opacity=0},3500);})();
</script>
</body>
</html>`;
    download(new Blob([doc], { type: 'text/html;charset=utf-8' }), fname(d.title) + '.html');
    pr.close(); App.toast('تم تصدير ملف HTML');
  }

  /* ---------- PDF (طباعة المتصفح) ---------- */
  async function pdf(App) {
    const deck = App.deck;
    const slides = deck.slides.filter(s => !s.hidden);
    const root = document.getElementById('print-root');
    root.innerHTML = slides.map((s, i) => `<div class="pr-page">${SR.render(s, deck, { res: App.res, static: true, index: i, total: slides.length })}</div>`).join('');
    const pr = App.progress('تجهيز ملف PDF');
    pr.set(0.5, 'تحميل الصور والخطوط…');
    await waitAssets(root);
    if (document.fonts) await document.fonts.ready;
    pr.close();
    const oldTitle = document.title;
    document.title = fname(deck.title);
    const done = () => { root.innerHTML = ''; document.title = oldTitle; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(() => { window.print(); }, 60);
    App.toast('اختر "حفظ بصيغة PDF" في نافذة الطباعة');
  }

  /* ---------- PPTX ---------- */
  const W = 13.333, H = 7.5, K = W / 1920;
  function cssColor(c) {
    const m = String(c).match(/rgba?\(([^)]+)\)/);
    if (!m) return { hex: '000000', a: 1 };
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { hex: p.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), a: p[3] == null ? 1 : p[3] };
  }
  /* يقسم النص إلى أسطره كما تظهر فعلاً في التصميم، لتطابق فواصل الأسطر في PowerPoint */
  function visualLines(e) {
    const walker = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    const r = document.createRange();
    const lines = []; let cur = '', top = null, n;
    while ((n = walker.nextNode())) {
      const s = n.data;
      for (let i = 0; i < s.length; i++) {
        r.setStart(n, i); r.setEnd(n, i + 1);
        const rect = r.getClientRects()[0];
        if (!rect || (/\s/.test(s[i]) && rect.width === 0)) { cur += s[i]; continue; }
        const mid = rect.top + rect.height / 2;
        if (top === null) top = mid;
        else if (Math.abs(mid - top) > rect.height * 0.6) { lines.push(cur); cur = ''; top = mid; }
        cur += s[i];
      }
    }
    lines.push(cur);
    return lines.map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  }
  function collectTexts(el) {
    const base = el.getBoundingClientRect();
    const fallback = cssColor(getComputedStyle(el).getPropertyValue('--hi').trim().replace(/^#(..)(..)(..)$/, (m, r, g, b) => `rgb(${parseInt(r, 16)},${parseInt(g, 16)},${parseInt(b, 16)})`));
    const out = [];
    el.querySelectorAll('[data-k],[data-t]').forEach(e => {
      if (e.hasAttribute('data-keepimg')) return;
      if (!(e.innerText || '').trim()) return;
      const text = visualLines(e).join('\n');
      if (!text) return;
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return;
      const r = e.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      const pl = parseFloat(cs.paddingLeft) || 0, prr = parseFloat(cs.paddingRight) || 0, pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0;
      let x = r.left - base.left + pl, y = r.top - base.top + pt, w = r.width - pl - prr, h = r.height - pt - pb;
      const fs = parseFloat(cs.fontSize) || 30;
      const rtl = cs.direction === 'rtl';
      let al = cs.textAlign;
      if (al === 'start' || al === 'justify' || al === '-webkit-auto') al = rtl ? 'right' : 'left';
      else if (al === 'end') al = rtl ? 'left' : 'right';
      if (cs.display.startsWith('inline') && cs.display !== 'inline-block') al = rtl ? 'right' : 'left';
      if (cs.display === 'grid' || cs.display === 'inline-grid') al = 'center';
      const slack = Math.max(fs * 0.8, w * 0.07);
      if (al === 'right') x -= slack; else if (al === 'center') x -= slack / 2;
      w += slack; h += fs * 0.35;
      const lh = cs.lineHeight === 'normal' ? 1.2 : parseFloat(cs.lineHeight) / fs;
      let col = cssColor(cs.color);
      if (col.a < 0.05) col = fallback;
      const fam = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim();
      const o = {
        x: +(x * K).toFixed(3), y: +(y * K).toFixed(3), w: +(w * K).toFixed(3), h: +(h * K).toFixed(3),
        fontSize: +(fs * 0.5).toFixed(1), fontFace: fam, color: col.hex, bold: (parseInt(cs.fontWeight, 10) || 400) >= 600,
        align: al, valign: (/grid/.test(cs.display) && cs.alignItems === 'center') || cs.placeItems === 'center' ? 'middle' : 'top', margin: 0, rtlMode: rtl, lang: rtl ? 'ar-SA' : 'en-US',
        lineSpacing: +(fs * lh * 0.5).toFixed(1), fit: 'none', wrap: true, isTextBox: true
      };
      const op = col.a * (parseFloat(cs.opacity) || 1);
      if (op < 0.98) o.transparency = Math.round((1 - op) * 100);
      out.push({ text, opts: o });
    });
    return out;
  }
  function collectMedia(el) {
    const base = el.getBoundingClientRect();
    return [...el.querySelectorAll('[data-vid]')].map(e => {
      const r = e.getBoundingClientRect();
      const img = e.querySelector('img');
      return { src: e.dataset.vid, kind: e.dataset.kind, poster: img ? img.src : null, x: (r.left - base.left) * K, y: (r.top - base.top) * K, w: r.width * K, h: r.height * K };
    }).filter(m => m.w > 0.1 && m.h > 0.1);
  }
  const extOf = type => ({ 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'video/x-m4v': 'm4v', 'video/ogg': 'ogv', 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac' }[type] || (type.split('/')[1] || 'mp4'));
  async function addVideo(sl, md) {
    const pos = { x: md.x, y: md.y, w: md.w, h: md.h };
    if (md.kind === 'youtube') {
      const id = SR.youtubeId(md.src);
      const cover = md.poster ? await urlToDataURL(md.poster) : null;
      sl.addMedia(Object.assign(pos, { type: 'online', link: `https://www.youtube.com/embed/${id}` }, cover && cover.includes('base64,') ? { cover } : {}));
      return true;
    }
    const blob = await blobOf(md.src);
    if (!blob) {
      sl.addText('▶ تشغيل الفيديو', { x: md.x, y: md.y + md.h - 0.6, w: Math.min(3, md.w), h: 0.5, fontSize: 14, color: 'FFFFFF', fill: { color: '000000', transparency: 40 }, hyperlink: { url: md.src }, align: 'center', rtlMode: true });
      return false;
    }
    const data = (await blobToDataURL(blob)).replace(/^data:/, '');
    const cover = md.poster ? await urlToDataURL(md.poster) : null;
    sl.addMedia(Object.assign(pos, { type: 'video', data, extn: extOf(blob.type) }, cover && cover.includes('base64,') ? { cover } : {}));
    return true;
  }
  async function addAudio(sl, a) {
    const blob = await blobOf(a.src);
    if (!blob) return;
    const data = (await blobToDataURL(blob)).replace(/^data:/, '');
    sl.addMedia({ type: 'audio', data, extn: extOf(blob.type), x: 0.25, y: H - 0.75, w: 0.5, h: 0.5 });
  }
  const TRX = { fade: '<p:fade/>', slide: '<p:push dir="r"/>', zoom: '<p:zoom/>', flip: '<p:split orient="vert" dir="out"/>', rise: '<p:cover dir="u"/>', wipe: '<p:wipe dir="l"/>', circle: '<p:circle/>' };
  function transXML(tr, auto) {
    const inner = TRX[tr] || '';
    if (!inner && !auto) return '';
    return `<p:transition spd="med"${auto ? ` advTm="${Math.round(auto * 1000)}"` : ''}>${inner}</p:transition>`;
  }

  async function pptx(App, mode) {
    const pr = App.progress(mode === 'edit' ? 'تصدير PowerPoint قابل للتعديل' : 'تصدير PowerPoint مطابق للتصميم');
    try {
      pr.set(0.02, 'تحميل أدوات التصدير…');
      await need('PptxGenJS'); await need('htmlToImage'); await need('JSZip');
      if (document.fonts) await document.fonts.ready;
      const deck = App.deck, t = deck.theme;
      const slides = deck.slides.filter(s => !s.hidden);
      const P = new PptxGenJS();
      P.layout = 'LAYOUT_WIDE';
      P.rtlMode = true;
      P.title = deck.title || 'عرض';
      P.company = t.brand || '';
      P.author = t.brand || 'SlideIt';
      P.theme = { headFontFace: t.fontHead, bodyFontFace: t.fontBody };
      const host = document.getElementById('export-host');
      let fontCSS = null;
      const trs = [];
      for (let i = 0; i < slides.length; i++) {
        const s = slides[i];
        pr.set(0.05 + 0.85 * i / slides.length, `الشريحة ${i + 1} من ${slides.length}`);
        host.innerHTML = SR.render(s, deck, { res: App.res, static: true, index: i, total: slides.length });
        const el = host.firstElementChild;
        await waitAssets(el);
        await new Promise(r => requestAnimationFrame(() => r()));
        const texts = mode === 'edit' ? collectTexts(el) : [];
        const medias = collectMedia(el);
        if (mode === 'edit') el.classList.add('x-notext');
        if (fontCSS === null) { try { fontCSS = await htmlToImage.getFontEmbedCSS(el); } catch (e) { fontCSS = ''; } }
        const png = await htmlToImage.toPng(el, Object.assign({ width: 1920, height: 1080, pixelRatio: 1, cacheBust: false, imagePlaceholder: PX }, fontCSS ? { fontEmbedCSS: fontCSS } : { skipFonts: true }));
        const sl = P.addSlide();
        sl.background = { data: png };
        texts.forEach(tx => sl.addText(tx.text, tx.opts));
        for (const md of medias) { try { await addVideo(sl, md); } catch (e) { console.warn('video', e); } }
        if (s.audio && s.audio.src) { try { await addAudio(sl, s.audio); } catch (e) { console.warn('audio', e); } }
        if (s.notes) sl.addNotes(s.notes);
        trs.push(transXML((s.transition && s.transition !== 'inherit') ? s.transition : (t.transition || 'slide'), +s.auto || 0));
      }
      host.innerHTML = '';
      pr.set(0.92, 'إنشاء الملف…');
      const ab = await P.write({ outputType: 'arraybuffer' });
      const zip = await JSZip.loadAsync(ab);
      for (let i = 0; i < trs.length; i++) {
        if (!trs[i]) continue;
        const f = `ppt/slides/slide${i + 1}.xml`;
        const file = zip.file(f); if (!file) continue;
        const x = await file.async('string');
        const y = x.includes('</p:clrMapOvr>') ? x.replace('</p:clrMapOvr>', '</p:clrMapOvr>' + trs[i]) : x.replace('</p:cSld>', '</p:cSld>' + trs[i]);
        zip.file(f, y);
      }
      const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
      download(blob, fname(deck.title) + '.pptx');
      App.toast('تم تصدير ملف PowerPoint');
    } finally {
      document.getElementById('export-host').innerHTML = '';
      pr.close();
    }
  }

  return { pptx, pdf, html, json, inlineDeck };
})();
