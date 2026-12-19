/*
 * SlideIt runtime — يرسم الشرائح ويشغّل العرض.
 * هذه الدالة مكتفية بذاتها: تُحوَّل إلى نص وتُضمَّن داخل ملف HTML المُصدَّر،
 * لذلك لا تعتمد على أي شيء خارجها.
 */
function SlideRuntime() {
  'use strict';
  const R = {};

  /* ---------- أدوات عامة ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nl = s => esc(s).replace(/\n/g, '<br>');
  const get = (o, path) => String(path).split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  R.esc = esc; R.get = get;

  /* ---------- الألوان ---------- */
  function hex(c) {
    c = String(c || '#000000').trim();
    if (c[0] !== '#') return '#000000';
    if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
    return /^#[0-9a-f]{6}/i.test(c) ? c.slice(0, 7).toLowerCase() : '#000000';
  }
  const rgb = c => { c = hex(c); return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); };
  const rgba = (c, a) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${a})`; };
  function lum(c) {
    const v = rgb(c).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  const contrast = (a, b) => { const A = lum(a) + 0.05, B = lum(b) + 0.05; return A > B ? A / B : B / A; };
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const onColor = c => (contrast('#ffffff', c) >= contrast('#111111', c) * 0.75 ? '#ffffff' : '#111111');
  R.color = { hex, rgb, rgba, lum, contrast, mix, onColor };

  R.baseColors = { primary: '#0e7c66', secondary: '#12355b', accent: '#f2b33d', bg: '#fbfaf7', surface: '#f1eee6', text: '#1b2430', dark: '#0b1f2a' };

  /* الخلفية الافتراضية لكل نمط/تصميم عند اختيار "تلقائي" */
  R.defaultTone = {
    cover: { _: 'gradient', split: 'light', bold: 'light', image: 'dark' },
    section: { _: 'primary', band: 'light', minimal: 'dark' },
    bullets: { _: 'light' },
    stats: { _: 'light', big: 'primary' },
    timeline: { _: 'light', steps: 'surface' },
    tree: { _: 'light', mind: 'surface' },
    compare: { _: 'light' },
    quote: { _: 'surface', side: 'light' },
    media: { _: 'light', full: 'dark' },
    blank: { _: 'accent' },
    closing: { _: 'gradient', contact: 'light' }
  };
  R.toneKey = s => {
    let k = s.bg || 'auto';
    if (k === 'auto') { const d = R.defaultTone[s.type] || {}; k = d[s.variant] || d._ || 'light'; }
    return k;
  };

  function palette(t, s) {
    const c = Object.assign({}, R.baseColors, t.colors || {});
    Object.keys(c).forEach(k => { c[k] = hex(c[k]); });
    const k = R.toneKey(s);
    let base, css;
    switch (k) {
      case 'surface': base = c.surface; break;
      case 'primary': base = c.primary; break;
      case 'secondary': base = c.secondary; break;
      case 'accent': base = c.accent; break;
      case 'dark': base = c.dark; break;
      case 'custom': base = hex(s.bgColor || c.bg); break;
      case 'gradient':
        base = mix(c.primary, c.secondary, 0.5);
        css = `linear-gradient(135deg, ${c.primary} 0%, ${c.secondary} 100%)`; break;
      case 'custom-gradient':
        base = mix(hex(s.bgColor || c.primary), hex(s.bgColor2 || c.secondary), 0.5);
        css = `linear-gradient(135deg, ${hex(s.bgColor || c.primary)} 0%, ${hex(s.bgColor2 || c.secondary)} 100%)`; break;
      default: base = c.bg;
    }
    css = css || base;
    const dark = lum(base) < 0.36;
    let fg = dark ? (lum(c.text) > 0.6 ? c.text : '#ffffff') : (lum(c.text) < 0.25 ? c.text : '#16181d');
    if (contrast(fg, base) < 4.2) fg = dark ? '#ffffff' : '#111111';
    const lightTone = ['light', 'surface', 'custom'].includes(k) && !dark;
    const baseTone = ['light', 'surface', 'custom'].includes(k);
    const cands = baseTone ? [c.primary, c.secondary, c.accent, c.text] : [c.accent, c.primary, c.secondary, c.bg];
    const ok = cands.filter(x => contrast(x, base) >= 2.4);
    const hi = ok[0] || fg;
    const hi2 = ok.find(x => x !== hi && contrast(x, hi) > 1.25) || mix(hi, dark ? '#ffffff' : '#000000', 0.3);
    let card;
    if (k === 'light' && contrast(c.surface, base) > 1.03) card = c.surface;
    else card = dark ? 'rgba(255,255,255,.09)' : 'rgba(255,255,255,.66)';
    return {
      k, base, css, dark, fg, hi, hi2, hiFg: onColor(hi), card, c,
      muted: rgba(fg, 0.7), line: rgba(fg, dark ? 0.2 : 0.13),
      a1: rgba(hi, 0.13), a2: rgba(hi, 0.26), f1: rgba(fg, 0.05), f2: rgba(fg, 0.1),
      d1: lightTone ? rgba(hi, 0.1) : rgba(fg, 0.07), d2: lightTone ? rgba(hi, 0.22) : rgba(fg, 0.16)
    };
  }
  R.palette = palette;

  R.fontStack = name => `'${String(name || 'Tajawal').replace(/['";]/g, '')}', 'Tajawal', 'Segoe UI', Tahoma, sans-serif`;

  function vars(t, p, s) {
    const f = R.fontStack;
    return [
      `--bg:${p.css}`, `--base:${p.base}`, `--fg:${p.fg}`, `--muted:${p.muted}`, `--hi:${p.hi}`, `--hi2:${p.hi2}`, `--hifg:${p.hiFg}`,
      `--card:${p.card}`, `--line:${p.line}`, `--a1:${p.a1}`, `--a2:${p.a2}`, `--f1:${p.f1}`, `--f2:${p.f2}`, `--d1:${p.d1}`, `--d2:${p.d2}`,
      `--fh:${f(t.fontHead)}`, `--fb:${f(t.fontBody)}`, `--hw:${+t.headWeight || 800}`,
      `--hs:${+t.headScale || 1}`, `--bs:${+t.bodyScale || 1}`, `--ts:${+s.textScale || 1}`,
      `--r:${t.radius == null ? 24 : +t.radius}px`, `--sh:${p.dark ? 'none' : '0 26px 60px -30px rgba(15,20,40,.30)'}`
    ].join(';');
  }

  /* ---------- الأرقام ---------- */
  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const toLatin = s => String(s).replace(/[٠-٩]/g, d => AR_DIGITS.indexOf(d)).replace(/٫/g, '.').replace(/٬/g, ',');
  const toArabic = s => String(s).replace(/[0-9]/g, d => AR_DIGITS[d]);
  R.toLatin = toLatin; R.toArabic = toArabic;
  function parseVal(str) {
    const raw = String(str == null ? '' : str);
    const m = toLatin(raw).match(/^([^\d]*?)(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/);
    if (!m) return null;
    const num = m[2];
    return {
      pre: m[1], suf: m[3], to: parseFloat(num.replace(/,/g, '')),
      dec: (num.split('.')[1] || '').length, group: num.includes(','), ar: /[٠-٩]/.test(raw)
    };
  }
  R.parseVal = parseVal;
  const pctOf = (it) => {
    if (it.pct !== undefined && it.pct !== '' && !isNaN(parseFloat(toLatin(it.pct)))) return Math.max(0, Math.min(100, parseFloat(toLatin(it.pct))));
    const v = parseVal(it.value);
    if (v && /%|٪/.test(String(it.value))) return Math.max(0, Math.min(100, v.to));
    return 75;
  };
  const isLtr = s => /[A-Za-z0-9+]/.test(toLatin(s || '')) && !/[\u0600-\u06FF]/.test(String(s || '').replace(/[٠-٩٪٫٬]/g, ''));

  /* ---------- الأيقونات ---------- */
  const IC = {
    star: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13 17 22l-5-3-5 3 1.5-9"/>',
    users: '<circle cx="9" cy="7" r="4"/><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    user: '<circle cx="12" cy="8" r="4.5"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 16v-3M12 16V9M17 16V5"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    pie: '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
    rocket: '<path d="M5 15c-1.5 1.3-2 4.5-2 4.5s3.2-.5 4.5-2"/><path d="M14.5 4.5C17 2 21.5 2.5 21.5 2.5S22 7 19.5 9.5L12 17l-5-5z"/><path d="M12 7 7 7l-3 3 4 1M17 12v5l-3 3-1-4"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    building: '<path d="M3 21h18M5 21V5l7-3v19M19 21V9l-7-3"/><path d="M9 9h.01M9 13h.01M9 17h.01M15 13h.01M15 17h.01"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5.1-6"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    tree: '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-5h14v5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    play: '<path d="M7 4v16l13-8z" fill="currentColor"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    quote: '<path fill="currentColor" stroke="none" d="M9.6 6C6.4 7.3 4 10.3 4 14.2 4 16.9 5.6 19 8 19c2 0 3.5-1.5 3.5-3.4 0-1.9-1.4-3.3-3.2-3.3-.3 0-.7 0-.9.1.3-1.8 2-3.7 3.8-4.6zm9.5 0c-3.2 1.3-5.6 4.3-5.6 8.2 0 2.7 1.6 4.8 4 4.8 2 0 3.5-1.5 3.5-3.4 0-1.9-1.4-3.3-3.2-3.3-.3 0-.7 0-.9.1.3-1.8 2-3.7 3.8-4.6z"/>'
  };
  R.icons = IC;
  R.icon = (n, cls) => `<svg class="sr-ico ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || IC.star}</svg>`;
  const contactIcon = (label, i) => {
    const l = String(label || '');
    if (/بريد|mail|ايميل|إيميل/i.test(l)) return 'mail';
    if (/هاتف|جوال|phone|تلفون|اتصال/i.test(l)) return 'phone';
    if (/موقع|web|رابط|site/i.test(l)) return 'globe';
    if (/عنوان|مقر|address/i.test(l)) return 'pin';
    return ['mail', 'globe', 'phone', 'pin', 'link'][i % 5];
  };

  /* ---------- الوسائط ---------- */
  R.youtubeId = url => {
    const m = String(url || '').match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
    return m ? m[1] : null;
  };

  /* ---------- مساعد القوالب ---------- */
  function helper(ctx, deck, s, p, data) {
    let ai = 0;
    const t = deck.theme || {};
    const res = ctx.res || (x => (x && x.src) || x || '');
    const ar = t.digits === 'arabic';
    const h = {
      ctx, t, p, s, d: data, res,
      num: v => (ar ? toArabic(v == null ? '' : v) : (v == null ? '' : String(v))),
      /* عنصر متحرك */
      a: (cls, extra) => `class="${cls || ''} a" style="--i:${ai++};${extra || ''}"`,
      /* عنصر متحرك يظهر بالتتابع عند النقر */
      f: (cls, extra) => `class="${cls || ''} a f" style="--i:${ai++};${extra || ''}"`,
      /* نص قابل للتحرير */
      t(tag, cls, key, ph, anim, extra, digits) {
        let v = get(data, key);
        v = v == null ? '' : String(v);
        if (digits) v = h.num(v);
        const st = anim ? ` style="--i:${ai++}"` : '';
        return `<${tag} class="${cls}${anim ? ' a' : ''}" data-k="${key}" data-ph="${esc(ph || '')}"${st}${extra || ''}>${nl(v)}</${tag}>`;
      },
      /* قيمة رقمية مع عدّاد */
      val(tag, cls, key, ph) {
        const raw = String(get(data, key) == null ? '' : get(data, key));
        const shown = h.num(raw);
        const pv = parseVal(shown);
        let at = '';
        if (pv && ctx.player) at = ` data-count="${pv.to}" data-dec="${pv.dec}" data-pre="${esc(pv.pre)}" data-suf="${esc(pv.suf)}" data-group="${pv.group ? 1 : 0}" data-ar="${pv.ar ? 1 : 0}" data-final="${esc(shown)}"`;
        const dir = isLtr(raw) ? ' dir="ltr"' : '';
        return `<${tag} class="${cls}" data-k="${key}" data-ph="${esc(ph || '')}"${dir}${at}>${nl(shown)}</${tag}>`;
      },
      kicker: (key = 'kicker') => h.t('div', 'sr-kicker', key, 'عنوان صغير', 1),
      head(cls, opt) {
        opt = opt || {};
        return `<div class="sr-head ${cls || ''}">${opt.noKicker ? '' : h.kicker()}${h.t('h2', 'sr-h sr-title', 'title', 'العنوان', 1)}${opt.sub ? h.t('p', 'sr-sub', 'subtitle', 'وصف مختصر', 1) : ''}</div>`;
      },
      list: (key) => { const v = get(data, key); return Array.isArray(v) ? v : []; },
      icon: R.icon,
      logo(cls) {
        if (!t.logo) return '';
        const u = res(t.logo);
        return u ? `<img class="sr-logo ${cls || ''}" src="${esc(u)}" alt="">` : '';
      },
      /* صورة أو فيديو */
      media(m, key, cls, opt) {
        opt = opt || {};
        const src = m && (typeof m === 'string' ? m : m.src);
        const editAttr = ctx.edit ? ` data-m="${key}"` : '';
        if (!src) {
          if (opt.optional && !ctx.edit) return '';
          const hint = ctx.edit ? `<span>${R.icon('image')}<b>${opt.optional ? 'أضف صورة (اختياري)' : 'انقر لإضافة صورة أو فيديو'}</b></span>` : '';
          return `<div class="sr-ph ${cls || ''} ${opt.optional ? 'is-opt' : ''}"${editAttr}>${hint}</div>`;
        }
        const mm = typeof m === 'string' ? { src: m } : m;
        const yt = R.youtubeId(src);
        const kind = yt ? 'youtube' : (mm.kind || (/\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i.test(src) ? 'video' : 'image'));
        const fit = mm.fit === 'contain' ? 'contain' : 'cover';
        const url = res(src);
        const posterUrl = mm.poster ? res(mm.poster) : (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : '');
        const vidAttr = ` data-vid="${esc(src)}" data-kind="${kind}"`;
        if (kind === 'image') {
          return `<div class="sr-mbox ${cls || ''}"${editAttr}><img class="sr-mel" src="${esc(url)}" style="object-fit:${fit}" alt=""></div>`;
        }
        if (!ctx.player) {
          /* معاينة ثابتة: صورة الغلاف + زر تشغيل */
          const inner = posterUrl
            ? `<img class="sr-mel" src="${esc(posterUrl)}" style="object-fit:${fit}" alt="">`
            : (ctx.edit && kind === 'video' ? `<video class="sr-mel" src="${esc(url)}" preload="metadata" muted style="object-fit:${fit}"></video>` : '');
          return `<div class="sr-mbox is-video ${cls || ''}"${editAttr}${vidAttr}>${inner}<i class="sr-play">${R.icon('play')}</i></div>`;
        }
        if (kind === 'youtube') {
          const q = `rel=0&playsinline=1&modestbranding=1${mm.loop ? `&loop=1&playlist=${yt}` : ''}${mm.muted ? '&mute=1' : ''}`;
          return `<div class="sr-mbox is-video ${cls || ''}"${vidAttr}><iframe class="sr-mel sr-yt" data-src="https://www.youtube-nocookie.com/embed/${yt}?${q}" data-auto="${mm.autoplay === false ? 0 : 1}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen frameborder="0"></iframe></div>`;
        }
        return `<div class="sr-mbox is-video ${cls || ''}"${vidAttr}><video class="sr-mel" src="${esc(url)}"${posterUrl ? ` poster="${esc(posterUrl)}"` : ''} playsinline preload="auto"${mm.loop ? ' loop' : ''}${mm.muted ? ' muted' : ''}${mm.controls === false ? '' : ' controls'} data-auto="${mm.autoplay === false ? 0 : 1}" style="object-fit:${fit}"></video></div>`;
      }
    };
    return h;
  }

  /* ---------- التصاميم ---------- */
  const L = R.layouts = {};

  L.cover = {
    center: (d, h) => `
      ${h.logo('cv-logo a')}
      <div class="cv-wrap">
        ${h.t('div', 'cv-pill', 'kicker', 'عنوان صغير', 1)}
        ${h.t('h1', 'sr-h cv-title', 'title', 'عنوان العرض', 1)}
        ${h.t('p', 'cv-sub', 'subtitle', 'وصف مختصر', 1)}
      </div>
      ${h.t('div', 'cv-meta', 'meta', 'التاريخ · اسم المقدم', 1)}`,
    split: (d, h) => `
      <div class="cs-text">
        ${h.logo('cv-logo a')}
        ${h.kicker()}
        ${h.t('h1', 'sr-h cs-title', 'title', 'عنوان العرض', 1)}
        ${h.t('p', 'sr-sub', 'subtitle', 'وصف مختصر', 1)}
        ${h.t('div', 'cs-meta', 'meta', 'التاريخ · اسم المقدم', 1)}
      </div>
      <div ${h.a('cs-art')}>
        ${h.media(d.image, 'image', 'cs-media', { optional: true })}
        <i class="cs-c1"></i><i class="cs-c2"></i><i class="cs-c3"></i>
      </div>`,
    bold: (d, h) => `
      <i class="cb-orb"></i><i class="cb-ring"></i>
      <div class="cb-top">${h.kicker()}${h.logo('cv-logo')}</div>
      ${h.t('h1', 'sr-h cb-title', 'title', 'عنوان العرض', 1)}
      <i ${h.a('cb-bar')}></i>
      <div class="cb-row">
        ${h.t('p', 'sr-sub cb-sub', 'subtitle', 'وصف مختصر', 1)}
        ${h.t('div', 'cb-meta', 'meta', 'التاريخ · اسم المقدم', 1)}
      </div>`,
    image: (d, h) => `
      <div class="ci-bg">${h.media(d.image, 'image', 'ci-media')}</div>
      <i class="ci-ov"></i>
      <div class="ci-text">
        ${h.logo('cv-logo a')}
        ${h.kicker()}
        ${h.t('h1', 'sr-h ci-title', 'title', 'عنوان العرض', 1)}
        ${h.t('p', 'sr-sub', 'subtitle', 'وصف مختصر', 1)}
        ${h.t('div', 'cs-meta', 'meta', 'التاريخ · اسم المقدم', 1)}
      </div>`
  };

  L.section = {
    number: (d, h) => `
      <div class="sn-text">
        <i ${h.a('sn-bar')}></i>
        ${h.t('h2', 'sr-h sn-title', 'title', 'عنوان القسم', 1)}
        ${h.t('p', 'sr-sub', 'subtitle', 'وصف القسم', 1)}
      </div>
      ${h.t('div', 'sn-num', 'num', '01', 1, ' data-keepimg dir="ltr"', 1)}`,
    band: (d, h) => `
      <div class="sx-band">
        <i class="sx-ring"></i>
        <div class="sx-label a" style="--i:0">القسم</div>
        ${h.t('div', 'sx-num', 'num', '01', 1, ' dir="ltr"', 1)}
      </div>
      <div class="sx-text">
        ${h.kicker()}
        ${h.t('h2', 'sr-h sx-title', 'title', 'عنوان القسم', 1)}
        ${h.t('p', 'sr-sub', 'subtitle', 'وصف القسم', 1)}
      </div>`,
    minimal: (d, h) => `
      ${h.t('div', 'sm-num', 'num', '01', 1, '', 1)}
      ${h.t('h2', 'sr-h sm-title', 'title', 'عنوان القسم', 1)}
      ${h.t('p', 'sr-sub sm-sub', 'subtitle', 'وصف القسم', 1)}`
  };

  L.bullets = {
    list: (d, h) => {
      const it = h.list('items');
      return `${h.head('', { sub: true })}
      <div class="bl-list ${it.length > 3 ? 'c2' : ''}">
        ${it.map((x, i) => `<div ${h.f('bl-item')}>
          <div class="bl-n">${h.num(String(i + 1).padStart(2, '0'))}</div>
          <div>${h.t('div', 'bl-t', `items.${i}.title`, 'العنوان')}${h.t('div', 'bl-d', `items.${i}.text`, 'الوصف')}</div>
        </div>`).join('')}
      </div>`;
    },
    cards: (d, h) => {
      const it = h.list('items');
      const cols = it.length === 4 ? 4 : Math.min(3, Math.max(1, it.length));
      return `${h.head('', { sub: true })}
      <div class="bc-grid" style="--cols:${cols}">
        ${it.map((x, i) => `<div ${h.f('bc-card')}>
          <span class="bc-no">${h.num(String(i + 1).padStart(2, '0'))}</span>
          <div class="bc-ic">${h.icon(x.icon || 'star')}</div>
          ${h.t('div', 'bc-t', `items.${i}.title`, 'العنوان')}
          ${h.t('div', 'bc-d', `items.${i}.text`, 'الوصف')}
        </div>`).join('')}
      </div>`;
    },
    media: (d, h) => {
      const it = h.list('items');
      return `<div class="bm-text">
        ${h.head('', { sub: false })}
        <div class="bm-list">
          ${it.map((x, i) => `<div ${h.f('bm-item')}>
            <span class="bm-ck">${h.icon(x.icon || 'check')}</span>
            <div>${h.t('div', 'bm-t', `items.${i}.title`, 'العنوان')}${h.t('div', 'bm-d', `items.${i}.text`, 'الوصف')}</div>
          </div>`).join('')}
        </div>
      </div>
      <div ${h.a('bm-media')}>${h.media(d.image, 'image', 'bm-m')}</div>`;
    }
  };

  L.stats = {
    cards: (d, h) => {
      const it = h.list('items');
      const cols = it.length >= 4 ? 4 : Math.max(1, it.length);
      return `${h.head('', { sub: true })}
      <div class="st-grid" style="--cols:${cols}">
        ${it.map((x, i) => `<div ${h.f('st-card')}>
          <div class="st-ic">${h.icon(x.icon || 'star')}</div>
          ${h.val('div', 'st-v', `items.${i}.value`, '0')}
          ${h.t('div', 'st-l', `items.${i}.label`, 'الوصف')}
        </div>`).join('')}
      </div>`;
    },
    big: (d, h) => {
      const it = h.list('items');
      return `${h.head('st-center', { sub: false })}
      <div class="st-row">
        ${it.map((x, i) => `<div ${h.f('st-it')}>
          <div class="st-bic">${h.icon(x.icon || 'star')}</div>
          ${h.val('div', 'st-bv', `items.${i}.value`, '0')}
          ${h.t('div', 'st-bl', `items.${i}.label`, 'الوصف')}
        </div>`).join('')}
      </div>`;
    },
    rings: (d, h) => {
      const it = h.list('items');
      const C = 540.35;
      return `${h.head('', { sub: true })}
      <div class="st-rings">
        ${it.map((x, i) => `<div ${h.f('st-ring')}>
          <div class="st-rw">
            <svg viewBox="0 0 200 200"><circle class="rt" cx="100" cy="100" r="86"/><circle class="rf" cx="100" cy="100" r="86" style="stroke-dashoffset:${(C * (1 - pctOf(x) / 100)).toFixed(1)}"/></svg>
            ${h.val('div', 'st-rv', `items.${i}.value`, '0')}
          </div>
          ${h.t('div', 'st-rl', `items.${i}.label`, 'الوصف')}
        </div>`).join('')}
      </div>`;
    },
    bars: (d, h) => {
      const it = h.list('items');
      return `<div class="st-bh">${h.head('', { sub: true })}</div>
      <div class="st-bars">
        ${it.map((x, i) => `<div ${h.f('st-bar')}>
          <div class="st-bt">
            <div class="st-bln">${h.icon(x.icon || 'star')}${h.t('span', '', `items.${i}.label`, 'الوصف')}</div>
            ${h.val('div', 'st-bvv', `items.${i}.value`, '0')}
          </div>
          <div class="st-track"><i class="st-fill" style="width:${pctOf(x)}%"></i></div>
        </div>`).join('')}
      </div>`;
    },
    hero: (d, h) => {
      const it = h.list('items');
      const f = it[0] || {};
      return `<div ${h.a('st-hp')}>
        <span class="st-hic">${h.icon(f.icon || 'trophy')}</span>
        <i class="st-hring"></i>
        ${it.length ? h.val('div', 'st-hv', 'items.0.value', '0') : ''}
        ${it.length ? h.t('div', 'st-hl', 'items.0.label', 'الوصف') : ''}
      </div>
      <div class="st-hr">
        ${h.head('', { sub: true })}
        <div class="st-hlist">
          ${it.slice(1).map((x, j) => `<div ${h.f('st-hrow')}>
            ${h.val('div', 'v', `items.${j + 1}.value`, '0')}
            ${h.t('div', 'l', `items.${j + 1}.label`, 'الوصف')}
          </div>`).join('')}
        </div>
      </div>`;
    }
  };

  L.timeline = {
    horizontal: (d, h) => {
      const it = h.list('items');
      return `${h.head('', { sub: false })}
      <div class="tl-h">
        <div class="tl-line"><i class="tl-fill"></i></div>
        ${it.map((x, i) => `<div ${h.f('tl-i ' + (i % 2 ? 'dn' : 'up'))}>
          <span class="tl-dot"></span>
          <div class="tl-c">
            ${h.t('div', 'tl-d', `items.${i}.date`, 'التاريخ')}
            ${h.t('div', 'tl-t', `items.${i}.title`, 'الحدث')}
            ${h.t('div', 'tl-x', `items.${i}.text`, 'تفاصيل')}
          </div>
        </div>`).join('')}
      </div>`;
    },
    vertical: (d, h) => {
      const it = h.list('items');
      return `<div class="tl-vh">${h.head('', { sub: true })}</div>
      <div class="tl-v ${it.length > 5 ? 'dense' : ''}">
        ${it.map((x, i) => `<div ${h.f('tl-vi')}>
          ${h.t('div', 'tl-d', `items.${i}.date`, 'التاريخ')}
          <div>${h.t('div', 'tl-t', `items.${i}.title`, 'الحدث')}${h.t('div', 'tl-x', `items.${i}.text`, 'تفاصيل')}</div>
        </div>`).join('')}
      </div>`;
    },
    steps: (d, h) => {
      const it = h.list('items');
      const n = Math.max(1, it.length - 1);
      return `${h.head('', { sub: false })}
      <div class="tl-s">
        ${it.map((x, i) => {
          const c = mix(h.p.hi, h.p.hi2, i / n);
          return `<div ${h.f('tl-si')}>
            <div class="tl-ar" style="background:${c};color:${onColor(c)}">
              <span class="tl-sn">${h.num(String(i + 1).padStart(2, '0'))}</span>
              ${h.t('div', 'tl-sd', `items.${i}.date`, 'التاريخ')}
            </div>
            <div class="tl-sb">
              ${h.t('div', 'tl-t', `items.${i}.title`, 'المرحلة')}
              ${h.t('div', 'tl-x', `items.${i}.text`, 'تفاصيل')}
            </div>
          </div>`;
        }).join('')}
      </div>`;
    }
  };

  /* ---------- شجرة: قسم رئيسي وفروع ---------- */
  function trSubs(h, i, x, cls) {
    const subs = Array.isArray(x.subs) ? x.subs : [];
    if (!subs.length) return '';
    return `<div class="${cls}">${subs.map((sb, j) => `<div class="tr-si">${h.t('div', 'tr-sub', `items.${i}.subs.${j}.title`, 'بند')}</div>`).join('')}</div>`;
  }
  const trRoot = (h, cls) => `<div ${h.a('tr-root ' + (cls || ''))}>
      ${h.t('div', 'tr-rt', 'root.title', 'القسم الرئيسي')}
      ${h.t('div', 'tr-rx', 'root.text', 'وصف مختصر')}
    </div>`;
  const trKidHead = (h, x, i) => `<div class="tr-kh"><span class="tr-ic">${h.icon(x.icon || 'star')}</span>${h.t('div', 'tr-kt', `items.${i}.title`, 'اسم الفرع')}</div>`;
  const trDense = it => {
    const most = it.reduce((m, x) => Math.max(m, Array.isArray(x.subs) ? x.subs.length : 0), 0);
    return most > 4 ? ' dense' : '';
  };
  L.tree = {
    org: (d, h) => {
      const it = h.list('items');
      return `${h.head('', { sub: false })}
      <div class="tr-org${trDense(it)}${it.length > 4 ? ' many' : ''}">
        ${trRoot(h)}
        <div class="tr-kids ${it.length === 1 ? 'one' : ''}">
          ${it.map((x, i) => `<div ${h.f('tr-k')}>
            <div class="tr-card">${trKidHead(h, x, i)}</div>
            ${trSubs(h, i, x, 'tr-subs')}
          </div>`).join('')}
        </div>
      </div>`;
    },
    side: (d, h) => {
      const it = h.list('items');
      return `${h.head('', { sub: true })}
      <div class="tr-sd${trDense(it)}${it.length > 4 ? ' many' : ''}">
        ${trRoot(h, 'tall')}
        <i class="tr-link"></i>
        <div class="tr-rows ${it.length === 1 ? 'one' : ''}">
          ${it.map((x, i) => `<div ${h.f('tr-row')}>
            <div class="tr-card">${trKidHead(h, x, i)}</div>
            ${trSubs(h, i, x, 'tr-chips')}
          </div>`).join('')}
        </div>
      </div>`;
    },
    mind: (d, h) => {
      const it = h.list('items');
      const half = Math.ceil(it.length / 2);
      const col = (from, to, side) => {
        const part = it.slice(from, to);
        return `<div class="tr-col ${side} ${part.length === 1 ? 'one' : ''}">${part.map((x, k) => {
          const i = from + k;
          return `<div ${h.f('tr-mk')}><div class="tr-card">${trKidHead(h, x, i)}${trSubs(h, i, x, 'tr-chips')}</div></div>`;
        }).join('')}</div>`;
      };
      return `${h.head('st-center', { sub: false })}
      <div class="tr-mind${trDense(it)}${it.length > 4 ? ' many' : ''}">
        ${col(0, half, 'r')}
        <i class="tr-link"></i>
        ${trRoot(h, 'orb')}
        ${it.length > 1 ? '<i class="tr-link"></i>' : '<span></span>'}
        ${col(half, it.length, 'l')}
      </div>`;
    }
  };

  const yesNo = v => { const s = String(v || '').trim(); return /^(✓|✔|✅|نعم|yes)$/i.test(s) ? ' cp-yes' : (/^(✗|✕|×|❌|لا|no)$/i.test(s) ? ' cp-no' : ''); };
  function cpCol(h, side, rows) {
    return `<div class="cp-ch">
      ${h.t('div', 'cp-ct', `${side}.title`, side === 'a' ? 'الخيار الأول' : 'الخيار الثاني')}
      ${h.t('div', 'cp-cs', `${side}.sub`, 'وصف')}
    </div>
    ${rows.map((r, i) => `<div class="cp-row">
      ${h.t('div', 'cp-rl', `rows.${i}.label`, 'المعيار')}
      ${h.t('div', 'cp-rv' + yesNo(r[side]), `rows.${i}.${side}`, '—')}
    </div>`).join('')}`;
  }
  L.compare = {
    vs: (d, h) => {
      const rows = h.list('rows');
      return `${h.head('', { sub: false })}
      <div class="cp-vs">
        <div ${h.f('cp-col a')}>${cpCol(h, 'a', rows)}</div>
        <div ${h.a('cp-badge')}>VS</div>
        <div ${h.f('cp-col b')}>${cpCol(h, 'b', rows)}</div>
      </div>`;
    },
    table: (d, h) => {
      const rows = h.list('rows');
      return `${h.head('', { sub: false })}
      <div class="cp-tb">
        <div ${h.a('cp-tr cp-th')}>
          <div class="c-l">${h.t('span', '', 'labelHead', 'المعيار')}</div>
          <div class="c-a">${h.t('div', 'cp-ct', 'a.title', 'الخيار الأول')}${h.t('div', 'cp-cs', 'a.sub', 'وصف')}</div>
          <div class="c-b">${h.t('div', 'cp-ct', 'b.title', 'الخيار الثاني')}${h.t('div', 'cp-cs', 'b.sub', 'وصف')}</div>
        </div>
        ${rows.map((r, i) => `<div ${h.f('cp-tr')}>
          <div class="c-l">${h.t('span', '', `rows.${i}.label`, 'المعيار')}</div>
          <div class="c-a">${h.t('span', 'cp-rv' + yesNo(r.a), `rows.${i}.a`, '—')}</div>
          <div class="c-b">${h.t('span', 'cp-rv' + yesNo(r.b), `rows.${i}.b`, '—')}</div>
        </div>`).join('')}
      </div>`;
    },
    proscons: (d, h) => {
      const rows = h.list('rows');
      const col = side => `<div ${h.f('cp-pcol ' + side)}>
        <div class="cp-ph"><span class="cp-pi">${h.icon(side === 'a' ? 'plus' : 'minus')}</span>
          <div>${h.t('div', 'cp-ct', `${side}.title`, side === 'a' ? 'المزايا' : 'التحديات')}${h.t('div', 'cp-cs', `${side}.sub`, 'وصف')}</div></div>
        ${rows.map((r, i) => `<div class="cp-pr"><span class="cp-pm">${h.icon(side === 'a' ? 'check' : 'x')}</span>
          <div>${h.t('div', 'cp-prl', `rows.${i}.label`, 'المعيار')}${h.t('div', 'cp-prv', `rows.${i}.${side}`, 'التفاصيل')}</div></div>`).join('')}
      </div>`;
      return `${h.head('', { sub: false })}<div class="cp-pc">${col('a')}${col('b')}</div>`;
    },
    split: (d, h) => {
      const rows = h.list('rows');
      return `<div class="cp-top">${h.t('div', 'cp-topt', 'title', 'العنوان', 1)}</div>
      <div ${h.f('cp-half a')}>${cpCol(h, 'a', rows)}</div>
      <div ${h.f('cp-half b')}>${cpCol(h, 'b', rows)}</div>
      <div ${h.a('cp-badge')}>VS</div>`;
    }
  };

  const initials = s => { const w = String(s || '').trim().split(/\s+/); return w[0] ? w[0][0] : '“'; };
  L.quote = {
    center: (d, h) => `
      <div ${h.a('qt-mark')}>${h.icon('quote')}</div>
      ${h.t('blockquote', 'sr-h qt-text', 'quote', 'نص الاقتباس', 1)}
      <div ${h.a('qt-by')}>
        <div class="qt-av">${d.image ? h.media(d.image, 'image', 'qt-avm') : `<span>${esc(initials(d.author))}</span>`}</div>
        <div>${h.t('div', 'qt-an', 'author', 'اسم القائل')}${h.t('div', 'qt-ar', 'role', 'المنصب')}</div>
      </div>`,
    side: (d, h) => `
      <div ${h.a('qt-pic')}>
        ${d.image ? h.media(d.image, 'image', 'qt-pm') : `<span class="qt-ini">${esc(initials(d.author))}</span>${h.ctx.edit ? h.media(null, 'image', 'qt-pm', { optional: true }) : ''}`}
        <i class="qt-c1"></i>
      </div>
      <div class="qt-body">
        <div ${h.a('qt-mark sm')}>${h.icon('quote')}</div>
        ${h.t('blockquote', 'sr-h qt-text', 'quote', 'نص الاقتباس', 1)}
        <div ${h.a('qt-by st')}>
          <i class="qt-line"></i>
          <div>${h.t('div', 'qt-an', 'author', 'اسم القائل')}${h.t('div', 'qt-ar', 'role', 'المنصب')}</div>
        </div>
      </div>`
  };

  L.media = {
    full: (d, h) => `
      <div class="md-bg">${h.media(d.media, 'media', 'md-fm')}</div>
      <i class="md-shade"></i>
      <div class="md-cap">
        ${h.kicker()}
        ${h.t('h2', 'sr-h sr-title', 'title', 'العنوان', 1)}
        ${h.t('p', 'sr-sub', 'caption', 'وصف الصورة أو الفيديو', 1)}
      </div>`,
    split: (d, h) => `
      <div class="md-text">
        ${h.kicker()}
        ${h.t('h2', 'sr-h sr-title', 'title', 'العنوان', 1)}
        ${h.t('p', 'sr-sub', 'caption', 'وصف الصورة أو الفيديو', 1)}
      </div>
      <div ${h.a('md-box')}>${h.media(d.media, 'media', 'md-m')}</div>`,
    framed: (d, h) => `
      <div class="sr-head st-center">${h.kicker()}${h.t('h2', 'sr-h sr-title', 'title', 'العنوان', 1)}</div>
      <div ${h.a('md-frame')}>${h.media(d.media, 'media', 'md-m')}</div>
      ${h.t('p', 'md-fc', 'caption', 'وصف الصورة أو الفيديو', 1)}`
  };

  L.blank = {
    plain: (d, h) => `${h.t('h2', 'sr-h bk-t', 'title', 'نص اختياري', 1)}`,
    note: (d, h) => `${h.t('h2', 'sr-h sr-title', 'title', 'العنوان', 1)}${h.t('p', 'bk-x', 'text', 'اكتب ملاحظتك هنا', 1)}`,
    statement: (d, h) => `${h.t('h2', 'sr-h bk-s', 'title', 'عبارة مؤثرة', 1)}<i ${h.a('bk-bar')}></i>${h.t('p', 'sr-sub bk-ss', 'text', 'توضيح اختياري', 1)}`
  };

  L.closing = {
    thanks: (d, h) => {
      const it = h.list('items');
      return `${h.logo('cv-logo a')}
      ${h.t('h2', 'sr-h cl-t', 'title', 'شكراً لكم', 1)}
      ${h.t('p', 'cl-s', 'subtitle', 'رسالة ختامية', 1)}
      <div class="cl-chips">
        ${it.map((x, i) => `<div ${h.f('cl-chip')}>${h.icon(contactIcon(x.label, i))}${h.t('span', 'v', `items.${i}.value`, 'القيمة', 0, isLtr(x.value) ? ' dir="ltr"' : '')}</div>`).join('')}
      </div>`;
    },
    contact: (d, h) => {
      const it = h.list('items');
      return `<div class="cl-left">
        ${h.logo('cv-logo a')}
        ${h.kicker()}
        ${h.t('h2', 'sr-h cl-t2', 'title', 'شكراً لكم', 1)}
        ${h.t('p', 'sr-sub', 'subtitle', 'رسالة ختامية', 1)}
      </div>
      <div class="cl-list">
        ${it.map((x, i) => `<div ${h.f('cl-card')}>
          <span class="cl-ic">${h.icon(contactIcon(x.label, i))}</span>
          <div>${h.t('div', 'cl-l', `items.${i}.label`, 'النوع')}${h.t('div', 'cl-v', `items.${i}.value`, 'القيمة', 0, isLtr(x.value) ? ' dir="ltr"' : '')}</div>
        </div>`).join('')}
      </div>`;
    }
  };

  R.variantOf = s => { const L2 = R.layouts[s.type] || R.layouts.blank; return L2[s.variant] ? s.variant : Object.keys(L2)[0]; };

  /* ---------- رسم الشريحة ---------- */
  R.render = function (s, deck, ctx) {
    ctx = ctx || {};
    const t = deck.theme || {};
    const type = R.layouts[s.type] ? s.type : 'blank';
    const vk = R.variantOf(s);
    const p = palette(t, s);
    const data = s.data || {};
    const h = helper(ctx, deck, s, p, data);
    let inner = '';
    try { inner = R.layouts[type][vk](data, h); } catch (e) { inner = `<div class="sr-err">تعذر رسم الشريحة: ${esc(e.message)}</div>`; }
    const decorKey = s.decor === 'none' ? 'none' : (t.decor || 'blobs');
    const decor = decorKey === 'none' ? '' : '<div class="sr-decor" aria-hidden="true"><i></i><i></i><i></i></div>';
    let bg = '';
    if (s.bgImage && s.bgImage.src) {
      const u = h.res(s.bgImage.src);
      const isVid = s.bgImage.kind === 'video';
      const ov = s.bgOverlay == null ? 0.55 : +s.bgOverlay;
      if (isVid && ctx.player) bg = `<video class="sr-bgv" src="${esc(u)}" autoplay muted loop playsinline></video>`;
      else if (isVid) { const pu = s.bgImage.poster ? h.res(s.bgImage.poster) : ''; bg = pu ? `<div class="sr-bgimg" style="background-image:url('${esc(pu).replace(/'/g, '%27')}')"></div>` : ''; }
      else bg = `<div class="sr-bgimg" style="background-image:url('${esc(u).replace(/'/g, '%27')}')"></div>`;
      bg += `<div class="sr-bgov" style="opacity:${ov}"></div>`;
    }
    let foot = '';
    const footTypes = !['cover', 'closing', 'blank'].includes(type) && !(type === 'media' && vk === 'full');
    if (t.footer !== false && footTypes && !s.noFooter) {
      const total = ctx.total || 1, idx = (ctx.index || 0) + 1;
      const logo = t.logo ? h.res(t.logo) : '';
      foot = `<div class="sr-foot">
        <div class="sr-brand">${logo ? `<img src="${esc(logo)}" alt="">` : ''}${t.brand ? `<span data-t>${esc(t.brand)}</span>` : ''}</div>
        ${t.showNumber === false ? '' : `<div class="sr-num" data-t dir="ltr">${h.num(idx)} / ${h.num(total)}</div>`}
      </div>`;
    }
    const anim = (s.anim && s.anim !== 'inherit') ? s.anim : (t.anim || 'up');
    const cls = ['sr-slide', 'sr-' + type, 'v-' + vk, 'tone-' + p.k, p.dark ? 'is-dark' : 'is-light', 'decor-' + decorKey,
      s.build ? 'build' : '', ctx.edit ? 'sr-edit' : '', ctx.thumb ? 'sr-thumb' : '', s.align === 'center' ? 'al-center' : ''].join(' ');
    return `<div class="${cls}" data-anim="${esc(anim)}" style="${vars(t, p, s)}">${bg}${decor}<div class="sr-in">${inner}</div>${foot}</div>`;
  };

  /* خطوط مخصصة مرفوعة */
  R.fontCSS = (t, res) => (t.customFonts || []).map(f => {
    const u = (res || (x => x))(f.src);
    return u ? `@font-face{font-family:'${String(f.name).replace(/['";]/g, '')}';src:url('${u}');font-display:swap;}` : '';
  }).join('\n');

  /* ---------- المؤثرات الصوتية (مولدة بدون ملفات) ---------- */
  let AC = null;
  const ac = () => { if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); } if (AC.state === 'suspended') AC.resume(); return AC; };
  function tone(f, at, dur, type, vol, f2) {
    const a = ac(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + at;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise(dur, f0, f1, vol) {
    const a = ac(); if (!a) return;
    const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
    const src = a.createBufferSource(), bp = a.createBiquadFilter(), g = a.createGain(), t0 = a.currentTime;
    src.buffer = buf; bp.type = 'bandpass'; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(f0, t0); bp.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.value = vol || 0.35; src.connect(bp).connect(g).connect(a.destination); src.start();
  }
  R.sfx = function (kind) {
    try {
      switch (kind) {
        case 'soft': tone(520, 0, 0.18, 'sine', 0.09, 780); break;
        case 'whoosh': noise(0.45, 300, 3200, 0.5); break;
        case 'chime': tone(880, 0, 0.5, 'sine', 0.08); tone(1320, 0.09, 0.6, 'sine', 0.06); break;
        case 'pop': tone(240, 0, 0.12, 'triangle', 0.18, 700); break;
        case 'click': tone(1500, 0, 0.04, 'square', 0.03); break;
        case 'swipe': noise(0.25, 1800, 500, 0.3); break;
        case 'tick': tone(980, 0, 0.07, 'sine', 0.05); break;
      }
    } catch (e) { /* الصوت اختياري */ }
  };

  /* ---------- مشغّل العرض ---------- */
  R.play = function (root, deck, opts) {
    opts = opts || {};
    const t = deck.theme || {};
    const slides = (deck.slides || []).filter(s => !s.hidden);
    const res = opts.res || (x => x);
    const el = document.createElement('div');
    el.className = 'srp'; el.dir = 'rtl'; el.tabIndex = -1;
    el.innerHTML = `
      <div class="srp-stage"><div class="srp-scaler"></div></div>
      <div class="srp-bar"><i></i></div>
      <div class="srp-notes" hidden></div>
      <div class="srp-ui">
        <button data-a="prev" title="السابق (→)"><svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg></button>
        <span class="srp-count"></span>
        <button data-a="next" title="التالي (←)"><svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg></button>
        <i class="srp-sep"></i>
        <button data-a="grid" title="كل الشرائح (O)"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg></button>
        <button data-a="notes" title="الملاحظات (N)"><svg viewBox="0 0 24 24"><path d="M4 4h16v16H4zM8 9h8M8 13h8M8 17h5"/></svg></button>
        <button data-a="sound" title="الصوت (M)"><svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg></button>
        <button data-a="full" title="ملء الشاشة (F)"><svg viewBox="0 0 24 24"><path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6"/></svg></button>
        ${opts.onExit ? '<button data-a="exit" title="خروج (Esc)"><svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg></button>' : ''}
      </div>
      <div class="srp-ov" hidden><div class="srp-ovg"></div></div>
      <div class="srp-black" hidden></div>`;
    root.appendChild(el);
    if (!slides.length) { el.querySelector('.srp-stage').innerHTML = '<p class="srp-empty">لا توجد شرائح</p>'; }
    const $ = s => el.querySelector(s);
    const scaler = $('.srp-scaler');
    const ctxFor = i => ({ res, player: true, index: i, total: slides.length });
    const layers = slides.map((s, i) => {
      const l = document.createElement('div'); l.className = 'srp-layer';
      l.innerHTML = R.render(s, deck, ctxFor(i)); scaler.appendChild(l); return l;
    });
    let cur = -1, step = 0, offTimer = 0, autoTimer = 0, uiTimer = 0;
    let muted = !!opts.muted;
    const music = deck.music && deck.music.src ? new Audio(res(deck.music.src)) : null;
    if (music) { music.loop = true; music.volume = deck.music.volume == null ? 0.35 : +deck.music.volume; }
    let slideAudio = null;

    function fit() {
      const w = el.clientWidth || innerWidth, hh = el.clientHeight || innerHeight;
      scaler.style.transform = `translate(-50%,-50%) scale(${Math.min(w / 1920, hh / 1080)})`;
    }
    const trOf = s => (s.transition && s.transition !== 'inherit') ? s.transition : (t.transition || 'slide');
    const sfxOf = s => (s.sfx && s.sfx !== 'inherit') ? s.sfx : (t.sound || 'none');
    const frags = i => (slides[i] && slides[i].build) ? [...layers[i].querySelectorAll('.f')] : [];

    function countUp(e) {
      if (e._raf) cancelAnimationFrame(e._raf);
      const to = parseFloat(e.dataset.count), dec = +e.dataset.dec || 0, pre = e.dataset.pre || '', suf = e.dataset.suf || '';
      const grp = e.dataset.group === '1', arD = e.dataset.ar === '1', fin = e.dataset.final;
      const fmt = v => { let s = v.toFixed(dec); if (grp) { const [a, b] = s.split('.'); s = a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (b ? '.' + b : ''); } return arD ? toArabic(s) : s; };
      const t0 = performance.now() + 350, dur = 1700;
      e.textContent = pre + fmt(0) + suf;
      const f = now => {
        const k = Math.max(0, Math.min(1, (now - t0) / dur));
        e.textContent = k >= 1 ? fin : pre + fmt(to * (1 - Math.pow(1 - k, 3))) + suf;
        if (k < 1) e._raf = requestAnimationFrame(f);
      };
      e._raf = requestAnimationFrame(f);
    }
    function activate(scope, all) {
      scope.querySelectorAll('[data-count]').forEach(e => { if (!all && e.closest('.f:not(.shown)')) return; countUp(e); });
      scope.querySelectorAll('video[data-auto="1"]').forEach(v => { if (!all && v.closest('.f:not(.shown)')) return; try { v.currentTime = 0; const pr = v.play(); if (pr) pr.catch(() => { v.muted = true; v.play().catch(() => { }); }); } catch (e) { } });
      scope.querySelectorAll('iframe.sr-yt').forEach(f => { if (!all && f.closest('.f:not(.shown)')) return; f.src = f.dataset.src + (f.dataset.auto === '1' ? '&autoplay=1' : ''); });
    }
    function enter(i, back) {
      const sl = layers[i];
      activate(sl, back);
      sl.querySelectorAll('.sr-bgv').forEach(v => { v.play().catch(() => { }); });
      const s = slides[i];
      if (s.audio && s.audio.src) {
        slideAudio = new Audio(res(s.audio.src)); slideAudio.loop = !!s.audio.loop; slideAudio.volume = s.audio.volume == null ? 1 : +s.audio.volume; slideAudio.muted = muted;
        slideAudio.play().catch(() => { });
      }
      if (+s.auto > 0) autoTimer = setInterval(next, +s.auto * 1000);
      const nt = $('.srp-notes'); nt.textContent = s.notes || 'لا توجد ملاحظات لهذه الشريحة';
    }
    function leave(i) {
      const sl = layers[i]; if (!sl) return;
      sl.querySelectorAll('video').forEach(v => { try { v.pause(); } catch (e) { } });
      sl.querySelectorAll('iframe.sr-yt').forEach(f => { f.removeAttribute('src'); });
      sl.querySelectorAll('[data-count]').forEach(e => { if (e._raf) cancelAnimationFrame(e._raf); });
      if (slideAudio) { slideAudio.pause(); slideAudio = null; }
      clearInterval(autoTimer);
    }
    function go(n, dir, silent) {
      if (n < 0 || n >= layers.length || n === cur) return;
      dir = dir || (n > cur ? 1 : -1);
      const prev = layers[cur], nx = layers[n], s = slides[n];
      const tr = cur < 0 ? 'fade' : trOf(s);
      clearTimeout(offTimer);
      layers.forEach(l => { if (l !== prev && l !== nx) l.className = 'srp-layer'; });
      if (prev) { leave(cur); prev.dataset.tr = tr; prev.className = 'srp-layer off ' + (dir > 0 ? 'fwd' : 'back'); }
      nx.dataset.tr = tr; nx.className = 'srp-layer on ' + (dir > 0 ? 'fwd' : 'back');
      const sl = nx.firstElementChild; sl.classList.remove('play'); void sl.offsetWidth; sl.classList.add('play');
      const fr = frags(n); fr.forEach(f => f.classList.toggle('shown', dir < 0)); step = dir < 0 ? fr.length : 0;
      cur = n; enter(n, dir < 0);
      offTimer = setTimeout(() => { if (prev && prev !== layers[cur]) prev.className = 'srp-layer'; }, 1100);
      $('.srp-bar i').style.width = ((n + 1) / layers.length * 100) + '%';
      $('.srp-count').textContent = `${n + 1} / ${layers.length}`;
      if (!silent && !muted) R.sfx(sfxOf(s));
      if (opts.hash) history.replaceState(null, '', '#' + (n + 1));
      if (opts.onChange) opts.onChange(n);
    }
    function next() {
      const fr = frags(cur);
      if (step < fr.length) { const f = fr[step++]; f.classList.add('shown'); activate(f, true); if (!muted && sfxOf(slides[cur]) !== 'none') R.sfx('tick'); return; }
      if (cur < layers.length - 1) go(cur + 1, 1);
    }
    function prev() {
      const fr = frags(cur);
      if (step > 0 && fr.length) { step--; fr[step].classList.remove('shown'); return; }
      if (cur > 0) go(cur - 1, -1);
    }
    function overview(show) {
      const ov = $('.srp-ov');
      if (show === undefined) show = ov.hidden;
      if (show) {
        const g = $('.srp-ovg');
        g.innerHTML = slides.map((s, i) => `<button class="srp-th ${i === cur ? 'cur' : ''}" data-i="${i}"><div class="srp-thb"><div class="srp-ths">${R.render(s, deck, { res, thumb: true, index: i, total: slides.length })}</div></div><span>${i + 1}</span></button>`).join('');
        requestAnimationFrame(() => {
          g.querySelectorAll('.srp-thb').forEach(b => { b.firstElementChild.style.transform = `scale(${b.clientWidth / 1920})`; });
          const c = g.querySelector('.cur'); if (c) c.scrollIntoView({ block: 'center' });
        });
      }
      ov.hidden = !show;
    }
    function toggleFull() {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
      else (el.requestFullscreen ? el.requestFullscreen() : Promise.reject()).catch(() => { });
    }
    function setMuted(m) {
      muted = m; el.classList.toggle('is-muted', muted);
      if (music) music.muted = muted; if (slideAudio) slideAudio.muted = muted;
      layers.forEach(l => l.querySelectorAll('video:not(.sr-bgv)').forEach(v => { if (!v.hasAttribute('muted')) v.muted = muted; }));
    }
    function exit() { destroy(); if (opts.onExit) opts.onExit(cur); }

    function onKey(e) {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      const k = e.key, c = e.code;
      if (!$('.srp-ov').hidden && k === 'Escape') { overview(false); return; }
      if (['ArrowLeft', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); next(); }
      else if (['ArrowRight', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
      else if (k === 'Home') go(0, -1); else if (k === 'End') go(layers.length - 1, 1);
      else if (c === 'KeyF') toggleFull();
      else if (c === 'KeyO' || c === 'KeyG') overview();
      else if (c === 'KeyM') setMuted(!muted);
      else if (c === 'KeyN') { const n = $('.srp-notes'); n.hidden = !n.hidden; }
      else if (c === 'KeyB' || k === '.') { const b = $('.srp-black'); b.hidden = !b.hidden; }
      else if (k === 'Escape' && opts.onExit && !document.fullscreenElement) exit();
    }
    function onClick(e) {
      if (e.target.closest('.srp-ui,.srp-notes,video,iframe,a,.srp-ov')) return;
      if (!$('.srp-black').hidden) { $('.srp-black').hidden = true; return; }
      next();
    }
    function onUi(e) {
      const b = e.target.closest('button[data-a]'); if (!b) return;
      e.stopPropagation();
      ({ prev, next, grid: () => overview(), notes: () => { const n = $('.srp-notes'); n.hidden = !n.hidden; }, sound: () => setMuted(!muted), full: toggleFull, exit })[b.dataset.a]();
    }
    function onOv(e) { const b = e.target.closest('.srp-th'); if (b) { overview(false); go(+b.dataset.i); } else if (e.target === $('.srp-ov')) overview(false); }
    function onMove() { el.classList.add('ui-on'); clearTimeout(uiTimer); uiTimer = setTimeout(() => el.classList.remove('ui-on'), 2600); }
    let tx = 0, ty = 0;
    const onTs = e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; };
    const onTe = e => {
      const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { e.preventDefault(); dx > 0 ? next() : prev(); }
    };
    const onCtx = e => { if (!e.target.closest('video,iframe')) { e.preventDefault(); prev(); } };

    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', fit);
    document.addEventListener('fullscreenchange', fit);
    el.addEventListener('click', onClick);
    el.addEventListener('contextmenu', onCtx);
    $('.srp-ui').addEventListener('click', onUi);
    $('.srp-ov').addEventListener('click', onOv);
    el.addEventListener('mousemove', onMove);
    el.addEventListener('touchstart', onTs, { passive: true });
    el.addEventListener('touchend', onTe);

    function destroy() {
      leave(cur);
      if (music) music.pause();
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', fit);
      document.removeEventListener('fullscreenchange', fit);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
      el.remove();
    }

    fit(); setMuted(muted); onMove();
    let start = opts.start || 0;
    if (opts.hash) { const h = parseInt(location.hash.slice(1), 10); if (h > 0) start = h - 1; }
    if (layers.length) go(Math.min(Math.max(0, start), layers.length - 1), 1, true);
    if (music) { const pm = () => music.play().catch(() => { }); pm(); el.addEventListener('pointerdown', pm, { once: true }); document.addEventListener('keydown', pm, { once: true }); }
    if (opts.fullscreen) toggleFull();
    el.focus({ preventScroll: true });
    return { go, next, prev, destroy, el };
  };

  return R;
}
window.SR = SlideRuntime();
