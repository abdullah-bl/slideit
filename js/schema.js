/* تعريفات المحرر: الخطوط، الهويات الجاهزة، أنماط الشرائح وحقولها */
window.SCHEMA = (() => {
  const FONTS = [
    { name: 'Tajawal', w: '400;500;700;800;900' },
    { name: 'Cairo', w: '400;600;700;800;900' },
    { name: 'IBM Plex Sans Arabic', w: '400;500;600;700' },
    { name: 'Almarai', w: '400;700;800' },
    { name: 'Noto Kufi Arabic', w: '400;500;700;800;900' },
    { name: 'Readex Pro', w: '400;500;600;700' },
    { name: 'El Messiri', w: '400;500;600;700' },
    { name: 'Changa', w: '400;500;600;700;800' },
    { name: 'Rubik', w: '400;500;700;800;900' },
    { name: 'Baloo Bhaijaan 2', w: '400;500;600;700;800' },
    { name: 'Reem Kufi', w: '400;500;600;700' },
    { name: 'Lemonada', w: '400;500;600;700' },
    { name: 'Noto Naskh Arabic', w: '400;500;600;700' },
    { name: 'Amiri', w: '400;700' },
    { name: 'Lalezar', w: '400' },
    { name: 'Marhey', w: '400;500;600;700' }
  ];

  const PRESETS = [
    { id: 'green', name: 'أخضر', colors: { primary: '#00a05a', secondary: '#29504d', accent: '#b2bec4', bg: '#ffffff', surface: '#eef2f3', text: '#23413f', dark: '#29504d' }, fontHead: 'Tajawal', fontBody: 'Tajawal', radius: 6, decor: 'none', headWeight: 800 },
    { id: 'plain', name: 'مخصص', colors: { primary: '#2f6fed', secondary: '#16233b', accent: '#f5a524', bg: '#ffffff', surface: '#f3f5f8', text: '#14161a', dark: '#111827' }, fontHead: 'IBM Plex Sans Arabic', fontBody: 'IBM Plex Sans Arabic', radius: 14, decor: 'none', headWeight: 700 },
    { id: 'nour', name: 'نور', colors: { primary: '#0e7c66', secondary: '#12355b', accent: '#f2b33d', bg: '#fbfaf7', surface: '#f1eee6', text: '#1b2430', dark: '#0b1f2a' }, fontHead: 'Tajawal', fontBody: 'Tajawal', radius: 26, decor: 'blobs', headWeight: 800 },
    { id: 'royal', name: 'ملكي', colors: { primary: '#5b2a86', secondary: '#1f1147', accent: '#e8b04b', bg: '#ffffff', surface: '#f4f0fa', text: '#1e1530', dark: '#150b2e' }, fontHead: 'El Messiri', fontBody: 'Tajawal', radius: 18, decor: 'rings', headWeight: 700 },
    { id: 'desert', name: 'صحراء', colors: { primary: '#c0612b', secondary: '#6b3e26', accent: '#2f7d79', bg: '#faf5ee', surface: '#f1e6d8', text: '#2b1d14', dark: '#24160e' }, fontHead: 'Cairo', fontBody: 'Cairo', radius: 14, decor: 'lines', headWeight: 800 },
    { id: 'night', name: 'ليلي', colors: { primary: '#7c5cff', secondary: '#22d3ee', accent: '#f472b6', bg: '#0f1222', surface: '#1a1f36', text: '#edeff7', dark: '#070914' }, fontHead: 'IBM Plex Sans Arabic', fontBody: 'IBM Plex Sans Arabic', radius: 22, decor: 'grid', headWeight: 700 },
    { id: 'ocean', name: 'بحري', colors: { primary: '#1565c0', secondary: '#0d2b52', accent: '#00b8a9', bg: '#f7fafd', surface: '#e9f1fa', text: '#10243e', dark: '#081a30' }, fontHead: 'Readex Pro', fontBody: 'Readex Pro', radius: 20, decor: 'dots', headWeight: 700 },
    { id: 'oasis', name: 'واحة', colors: { primary: '#006c35', secondary: '#00432a', accent: '#c8a24a', bg: '#ffffff', surface: '#eef5f0', text: '#13261b', dark: '#062014' }, fontHead: 'Noto Kufi Arabic', fontBody: 'Tajawal', radius: 12, decor: 'shape', headWeight: 800 },
    { id: 'coral', name: 'مرجاني', colors: { primary: '#e4572e', secondary: '#29335c', accent: '#f3a712', bg: '#fffdf9', surface: '#fff1e6', text: '#29335c', dark: '#1b2140' }, fontHead: 'Almarai', fontBody: 'Almarai', radius: 30, decor: 'blobs', headWeight: 800 },
    { id: 'mono', name: 'أحادي', colors: { primary: '#111111', secondary: '#3a3a3a', accent: '#ff4d2e', bg: '#f5f5f2', surface: '#e9e9e4', text: '#111111', dark: '#0b0b0b' }, fontHead: 'Changa', fontBody: 'IBM Plex Sans Arabic', radius: 4, decor: 'corner', headWeight: 800 },
    { id: 'rose', name: 'وردي', colors: { primary: '#c2185b', secondary: '#4a148c', accent: '#ffb74d', bg: '#fff8fa', surface: '#fdeaf1', text: '#2a1020', dark: '#1d0a17' }, fontHead: 'Lemonada', fontBody: 'Tajawal', radius: 34, decor: 'dots', headWeight: 700 },
    { id: 'forest', name: 'غابة', colors: { primary: '#2e7d32', secondary: '#1b3a2b', accent: '#ffca28', bg: '#0f1a14', surface: '#18271e', text: '#e8f2ea', dark: '#08100b' }, fontHead: 'Rubik', fontBody: 'Rubik', radius: 18, decor: 'rings', headWeight: 800 }
  ];

  const COLOR_LABELS = { primary: 'الرئيسي', secondary: 'الثانوي', accent: 'المميز', bg: 'الخلفية', surface: 'البطاقات', text: 'النص', dark: 'الداكن' };

  const DECORS = { none: 'بدون أشكال', blobs: 'دوائر ناعمة', dots: 'نقاط', grid: 'شبكة', lines: 'خطوط', rings: 'حلقات', shape: 'أشكال', corner: 'زوايا' };
  const TONES = { auto: 'تلقائي', light: 'فاتح', surface: 'هادئ', primary: 'رئيسي', secondary: 'ثانوي', accent: 'مميز', dark: 'داكن', gradient: 'متدرج', custom: 'لون مخصص', 'custom-gradient': 'تدرج مخصص' };
  const TRANSITIONS = { none: 'بدون', fade: 'تلاشي', slide: 'انزلاق', zoom: 'تكبير', flip: 'قلب', rise: 'صعود', wipe: 'مسح', circle: 'دائرة' };
  const ANIMS = { none: 'بدون', up: 'صعود', fade: 'تلاشي', zoom: 'تكبير', blur: 'ضبابي', side: 'جانبي', pop: 'قفزة', flip: 'انقلاب' };
  const SOUNDS = { none: 'بدون', soft: 'ناعم', whoosh: 'هواء', swipe: 'سحب', chime: 'جرس', pop: 'نقرة', click: 'طقطقة' };
  const ICONS = ['star', 'trophy', 'award', 'users', 'user', 'chart', 'trend', 'pie', 'rocket', 'target', 'heart', 'globe', 'clock', 'bulb', 'shield', 'flag', 'book', 'money', 'zap', 'building', 'leaf', 'cog', 'chat', 'mail', 'phone', 'pin', 'link', 'check', 'tree'];

  const media = (k, l, accept) => ({ k, l, t: 'media', accept: accept || 'image,video' });

  const TYPES = {
    cover: {
      name: 'غلاف', icon: 'flag', desc: 'افتتاحية العرض',
      variants: { center: 'مركزي', split: 'منقسم', bold: 'جريء', image: 'صورة كاملة' },
      fields: [{ k: 'kicker', l: 'عنوان صغير' }, { k: 'title', l: 'العنوان', t: 'area' }, { k: 'subtitle', l: 'العنوان الفرعي', t: 'area' }, { k: 'meta', l: 'التاريخ / المقدم' }, media('image', 'صورة الغلاف')],
      sample: { kicker: 'التقرير السنوي', title: 'رحلة عام من\nالنمو والإنجاز', subtitle: 'ملخص لأبرز النتائج والمحطات والخطط القادمة', meta: 'ديسمبر 2026 · فريق الاستراتيجية' }
    },
    section: {
      name: 'فاصل قسم', icon: 'book', desc: 'بداية محور جديد',
      variants: { number: 'رقم كبير', band: 'شريط جانبي', minimal: 'بسيط' },
      fields: [{ k: 'num', l: 'رقم القسم' }, { k: 'kicker', l: 'عنوان صغير' }, { k: 'title', l: 'العنوان', t: 'area' }, { k: 'subtitle', l: 'الوصف', t: 'area' }],
      sample: { num: '01', kicker: 'المحور الأول', title: 'أبرز الإنجازات', subtitle: 'ما حققناه خلال العام بالأرقام والوقائع' }
    },
    bullets: {
      name: 'محتوى ونقاط', icon: 'check', desc: 'أفكار ومحاور',
      variants: { cards: 'بطاقات', list: 'قائمة مرقمة', media: 'نص مع صورة' },
      fields: [{ k: 'kicker', l: 'عنوان صغير' }, { k: 'title', l: 'العنوان', t: 'area' }, { k: 'subtitle', l: 'الوصف', t: 'area' }, media('image', 'الصورة (لتصميم نص مع صورة)'),
        { k: 'items', l: 'العناصر', t: 'list', item: { icon: 'star', title: 'عنوان جديد', text: 'وصف مختصر' }, fields: [{ k: 'icon', l: 'الأيقونة', t: 'icon' }, { k: 'title', l: 'العنوان' }, { k: 'text', l: 'الوصف', t: 'area' }] }],
      sample: {
        kicker: 'محاور العمل', title: 'ثلاثة محاور قادت نمونا', subtitle: 'ركّزنا على ما يصنع فرقاً حقيقياً للعميل والفريق',
        items: [
          { icon: 'target', title: 'التركيز على العميل', text: 'إعادة تصميم رحلة العميل وتقليص زمن الاستجابة.' },
          { icon: 'rocket', title: 'التحول الرقمي', text: 'إطلاق أربع منصات رقمية خدمت أكثر من مليون مستخدم.' },
          { icon: 'users', title: 'تمكين الفريق', text: 'برامج تطوير مهني شملت 80% من الموظفين.' }
        ]
      }
    },
    stats: {
      name: 'إنجازات وأرقام', icon: 'trophy', desc: 'مؤشرات وأرقام متحركة',
      variants: { cards: 'بطاقات', big: 'أرقام عملاقة', rings: 'حلقات تقدم', bars: 'أشرطة تقدم', hero: 'رقم بارز' },
      fields: [{ k: 'kicker', l: 'عنوان صغير' }, { k: 'title', l: 'العنوان', t: 'area' }, { k: 'subtitle', l: 'الوصف', t: 'area' },
        { k: 'items', l: 'الأرقام', t: 'list', item: { icon: 'star', value: '100', label: 'وصف الرقم', pct: '' }, fields: [{ k: 'icon', l: 'الأيقونة', t: 'icon' }, { k: 'value', l: 'القيمة (مثل +250 أو 98%)' }, { k: 'label', l: 'الوصف' }, { k: 'pct', l: 'النسبة للحلقات والأشرطة (0-100)', t: 'num' }] }],
      sample: {
        kicker: 'بالأرقام', title: 'إنجازات تتحدث عن نفسها', subtitle: 'مؤشرات الأداء الرئيسية لعام 2026',
        items: [
          { icon: 'users', value: '+1.2M', label: 'مستخدم نشط', pct: '85' },
          { icon: 'trend', value: '38%', label: 'نمو في الإيرادات', pct: '' },
          { icon: 'star', value: '4.8', label: 'تقييم رضا العملاء', pct: '96' },
          { icon: 'award', value: '12', label: 'جائزة محلية ودولية', pct: '60' }
        ]
      }
    },
    timeline: {
      name: 'تسلسل زمني', icon: 'clock', desc: 'مراحل ومحطات',
      variants: { horizontal: 'أفقي', vertical: 'عمودي', steps: 'خطوات' },
      fields: [{ k: 'kicker', l: 'عنوان صغير' }, { k: 'title', l: 'العنوان', t: 'area' }, { k: 'subtitle', l: 'الوصف', t: 'area' },
        { k: 'items', l: 'المحطات', t: 'list', item: { date: 'التاريخ', title: 'محطة جديدة', text: 'تفاصيل' }, fields: [{ k: 'date', l: 'التاريخ' }, { k: 'title', l: 'الحدث' }, { k: 'text', l: 'التفاصيل', t: 'area' }] }],
      sample: {
        kicker: 'المسيرة', title: 'محطات رئيسية خلال العام', subtitle: 'من الفكرة إلى الأثر',
        items: [
          { date: 'يناير', title: 'إطلاق الاستراتيجية', text: 'اعتماد خطة التحول' },
          { date: 'أبريل', title: 'المنصة الرقمية', text: 'إطلاق النسخة الأولى' },
          { date: 'يوليو', title: 'التوسع الإقليمي', text: 'افتتاح 3 فروع جديدة' },
          { date: 'أكتوبر', title: 'شراكات جديدة', text: 'توقيع 5 اتفاقيات' },
          { date: 'ديسمبر', title: 'الجائزة الذهبية', text: 'أفضل تجربة عميل' }
        ]
      }
    },
    tree: {
      name: 'شجرة', icon: 'tree', desc: 'قسم رئيسي وتحته فروع',
      variants: { org: 'هيكل تنظيمي', side: 'أفقي', mind: 'خريطة ذهنية' },
      fields: [{ k: 'kicker', l: 'عنوان صغير' }, { k: 'title', l: 'العنوان', t: 'area' }, { k: 'subtitle', l: 'الوصف (للتصميم الأفقي)', t: 'area' },
        { k: 'root.title', l: 'القسم الرئيسي' }, { k: 'root.text', l: 'وصف القسم الرئيسي' },
        { k: 'items', l: 'الفروع', t: 'list', item: { icon: 'star', title: 'فرع جديد', subs: [{ title: 'بند' }] }, fields: [{ k: 'icon', l: 'الأيقونة', t: 'icon' }, { k: 'title', l: 'اسم الفرع' },
          { k: 'subs', l: 'البنود تحت الفرع', t: 'list', item: { title: 'بند جديد' }, fields: [{ k: 'title', l: 'البند' }] }] }],
      sample: {
        kicker: 'الهيكل', title: 'الهيكل التنظيمي', subtitle: 'الإدارات الرئيسية والأقسام التابعة لها',
        root: { title: 'الإدارة العامة', text: 'القيادة والتوجيه الاستراتيجي' },
        items: [
          { icon: 'money', title: 'المالية', subs: [{ title: 'المحاسبة' }, { title: 'الميزانية' }, { title: 'المشتريات' }] },
          { icon: 'users', title: 'الموارد البشرية', subs: [{ title: 'التوظيف' }, { title: 'التدريب' }, { title: 'شؤون الموظفين' }] },
          { icon: 'cog', title: 'العمليات', subs: [{ title: 'الإنتاج' }, { title: 'الجودة' }, { title: 'سلاسل الإمداد' }] },
          { icon: 'rocket', title: 'التقنية', subs: [{ title: 'التطوير' }, { title: 'البنية التحتية' }, { title: 'أمن المعلومات' }] }
        ]
      }
    },
    compare: {
      name: 'مقارنة', icon: 'pie', desc: 'خياران جنباً إلى جنب',
      variants: { vs: 'مواجهة', table: 'جدول', proscons: 'مزايا وتحديات', split: 'نصفين' },
      fields: [{ k: 'kicker', l: 'عنوان صغير' }, { k: 'title', l: 'العنوان', t: 'area' },
        { k: 'a.title', l: 'اسم الخيار الأول' }, { k: 'a.sub', l: 'وصف الخيار الأول' }, { k: 'b.title', l: 'اسم الخيار الثاني' }, { k: 'b.sub', l: 'وصف الخيار الثاني' }, { k: 'labelHead', l: 'عنوان عمود المعايير (الجدول)' },
        { k: 'rows', l: 'المعايير', t: 'list', item: { label: 'معيار', a: '—', b: '—' }, fields: [{ k: 'label', l: 'المعيار' }, { k: 'a', l: 'قيمة الخيار الأول (✓ أو ✗ أو نص)' }, { k: 'b', l: 'قيمة الخيار الثاني' }] }],
      sample: {
        kicker: 'مقارنة', title: 'قبل التحول وبعده', labelHead: 'المعيار',
        a: { title: 'النظام السابق', sub: '2025' }, b: { title: 'النظام الجديد', sub: '2026' },
        rows: [
          { label: 'زمن الاستجابة', a: '48 ساعة', b: '4 ساعات' },
          { label: 'رضا العملاء', a: '72%', b: '94%' },
          { label: 'الخدمات الرقمية', a: '✗', b: '✓' },
          { label: 'تكلفة التشغيل', a: 'مرتفعة', b: 'أقل بـ 30%' }
        ]
      }
    },
    quote: {
      name: 'اقتباس', icon: 'chat', desc: 'كلمة أو شهادة',
      variants: { center: 'مركزي', side: 'مع صورة' },
      fields: [{ k: 'quote', l: 'نص الاقتباس', t: 'area' }, { k: 'author', l: 'القائل' }, { k: 'role', l: 'المنصب' }, media('image', 'صورة القائل', 'image')],
      sample: { quote: 'النجاح ليس محطة نصل إليها، بل طريقة نسير بها كل يوم.', author: 'سارة العتيبي', role: 'الرئيس التنفيذي' }
    },
    media: {
      name: 'صورة / فيديو', icon: 'image', desc: 'وسائط مع شرح',
      variants: { split: 'منقسم', full: 'شاشة كاملة', framed: 'إطار' },
      fields: [{ k: 'kicker', l: 'عنوان صغير' }, { k: 'title', l: 'العنوان', t: 'area' }, { k: 'caption', l: 'الوصف', t: 'area' }, media('media', 'الصورة أو الفيديو')],
      sample: { kicker: 'شاهد', title: 'قصة نجاحنا في دقيقتين', caption: 'فيلم قصير يلخص رحلة العام وأثرها على عملائنا' }
    },
    blank: {
      name: 'شريحة فارغة', icon: 'zap', desc: 'لون الهوية أو لون مخصص',
      variants: { plain: 'فارغة', statement: 'عبارة', note: 'ملاحظة' },
      fields: [{ k: 'title', l: 'النص الرئيسي', t: 'area' }, { k: 'text', l: 'نص إضافي', t: 'area' }],
      sample: { title: '', text: '' },
      samples: { statement: { title: 'التميّز عادة، وليس حدثاً عابراً', text: '' }, note: { title: 'ملاحظة', text: 'اكتب هنا أي محتوى حر.' } }
    },
    closing: {
      name: 'ختام', icon: 'heart', desc: 'شكر وتواصل',
      variants: { thanks: 'شكر', contact: 'تواصل' },
      fields: [{ k: 'kicker', l: 'عنوان صغير' }, { k: 'title', l: 'العنوان', t: 'area' }, { k: 'subtitle', l: 'رسالة ختامية', t: 'area' },
        { k: 'items', l: 'وسائل التواصل', t: 'list', item: { label: 'الموقع', value: 'www.example.com' }, fields: [{ k: 'label', l: 'النوع (بريد، هاتف، موقع...)' }, { k: 'value', l: 'القيمة' }] }],
      sample: {
        kicker: 'تواصل معنا', title: 'شكراً لكم', subtitle: 'نتطلع لعام جديد من الإنجازات',
        items: [{ label: 'البريد', value: 'hello@example.com' }, { label: 'الموقع', value: 'www.example.com' }, { label: 'الهاتف', value: '920000000' }]
      }
    }
  };

  const sampleFor = (type, variant) => {
    const T = TYPES[type];
    return JSON.parse(JSON.stringify((T.samples && T.samples[variant]) || T.sample));
  };

  return { FONTS, PRESETS, COLOR_LABELS, DECORS, TONES, TRANSITIONS, ANIMS, SOUNDS, ICONS, TYPES, sampleFor };
})();
