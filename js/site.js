/* ساند الشمال للخدمات التجارية — منطق الموقع */
(function () {
  'use strict';

  /* حسابات التواصل الاجتماعي: يُكتب المعرّف فقط بدون @ */
  var SOCIAL = { instagram: 'sanedalshamal.sa', x: '' };
  var EMAIL = 'info@sanedalshamal.sa';

  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 12H4M10 6l-6 6 6 6"/></svg>';

  var SERVICES = [
    { t: 'المقاولات العامة والتنفيذ', s: 'تنفيذ المباني السكنية والتجارية من الأعمال الإنشائية حتى التسليم.', d: 'تنفيذ متكامل للمباني والمنشآت، بإشراف يومي في الموقع والتزام بالمخططات والجدول الزمني.', l: ['الأعمال الإنشائية والمعمارية', 'الواجهات والأسوار والبوابات', 'الأعمال الكهربائية والميكانيكية', 'الأعمال الخارجية وتنسيق الموقع'], img: 'nabu-01', alt: 'واجهة بيت نابو' },
    { t: 'إعادة التأهيل والتحويل', s: 'تحويل المباني القائمة إلى استخدام جديد، كتحويل الفلل السكنية إلى نُزل فندقية.', d: 'إعادة تهيئة المباني القائمة لتؤدي وظيفة جديدة، مع الحفاظ على ما يستحق البقاء وتحديث ما يحتاج إلى تحديث.', l: ['تحويل الفلل السكنية إلى نُزل فندقية', 'إعادة توزيع الفراغات الداخلية', 'تحديث التمديدات والأنظمة', 'معالجة الواجهات والمداخل'], img: 'opal-01', alt: 'فيلا أوبال بعد تحويلها إلى نُزل فندقي' },
    { t: 'التشطيب والتجهيز الداخلي', s: 'تشطيبات وأثاث وإضاءة وتفاصيل نهائية تجعل المكان جاهزاً للاستخدام.', d: 'تشطيبات داخلية وتجهيز كامل بالأثاث والإضاءة والمفروشات، حتى يصل المكان إلى صورته النهائية.', l: ['الأرضيات والجدران والأسقف', 'النجارة والأثاث المخصص', 'الإضاءة والستائر والمفروشات', 'المطابخ ودورات المياه'], img: 'nabu-04', alt: 'غرفة مجهزة في بيت نابو' },
    { t: 'تجهيز المكاتب وبيئات العمل', s: 'مكاتب إدارية وقاعات اجتماعات ومساحات استقبال مجهزة بالكامل.', d: 'تجهيز المقرات الإدارية بما يخدم طبيعة العمل: مكاتب، وقاعات اجتماعات، وقواطع زجاجية، ومساحات استقبال واستراحة.', l: ['المكاتب وقاعات الاجتماعات', 'القواطع الزجاجية والخشبية', 'مساحات الاستقبال والاستراحة', 'اللوحات والهوية داخل المقر'], img: 'dalil-01', alt: 'قاعة الاجتماعات في مكاتب دليل العلا' },
    { t: 'المنشآت السياحية والمخيمات', s: 'مخيمات ومنتجعات صحراوية بغرف جاهزة ومطاعم ومطابخ.', d: 'إنشاء وتجهيز المخيمات والمنتجعات الصحراوية داخل المزارع والمحميات، بحلول تناسب طبيعة الموقع وتحافظ عليه.', l: ['الغرف والوحدات الجاهزة', 'المطاعم والمطابخ', 'الممرات والجلسات الخارجية', 'تجهيزات الموقع والخدمات'], img: 'resort-01', alt: 'منتجع صحراوي بين جبال العلا' },
    { t: 'التشغيل والصيانة', s: 'تشغيل المنشآت وصيانتها الدورية والطارئة بعد التسليم.', d: 'خدمات تشغيل وصيانة تُبقي المنشأة في أفضل حالاتها، بعقود دورية أو عند الطلب.', l: ['الصيانة الوقائية الدورية', 'الصيانة الطارئة', 'صيانة الأنظمة الكهربائية والميكانيكية', 'العناية بالمرافق والمساحات الخارجية'], img: null }
  ];

  var VALUES = [
    { t: 'الإتقان', d: 'نعتني بالتفاصيل التي لا يراها أحد كما نعتني بالتي يراها الجميع.' },
    { t: 'الالتزام', d: 'الموعد المتفق عليه والتكلفة المعلنة عهدٌ لا يُتجاوز.' },
    { t: 'الأمانة', d: 'وضوح في البنود والمواد والأسعار من أول يوم.' },
    { t: 'احترام المكان', d: 'للعلا هويتها وطبيعتها، وعملنا ينسجم معها ولا يطغى عليها.' },
    { t: 'الشراكة', d: 'نبقى مع العميل بعد التسليم، تشغيلاً وصيانةً ومتابعة.' }
  ];


  function ico(d) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
  var SI = [
    '<path d="M4 21V7l8-4 8 4v14M2 21h20M9 21v-6h6v6M9 10h.01M15 10h.01"/>',
    '<path d="M4 12a8 8 0 0114-5.300M20 4v4h-4M20 12a8 8 0 01-14 5.300M4 20v-4h4"/>',
    '<path d="M5 11V8a2 2 0 012-2h10a2 2 0 012 2v3M3 11h18v6H3zM6 17v2M18 17v2"/>',
    '<path d="M3 8h18v11H3zM9 8V5h6v3M3 13h18M12 12v2"/>',
    '<path d="M12 4L3 20h18L12 4zM12 4V2M9.500 20L12 14l2.500 6"/>',
    '<path d="M15 5a4 4 0 00-5 5l-6 6 4 4 6-6a4 4 0 005-5l-3 3-3-3 3-3z"/>'
  ];
  var VI = [
    '<path d="M6 4h12l3 5-9 11L3 9zM3 9h18M9 4l3 5 3-5"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM9 12l2 2 4-4"/>',
    '<path d="M2 20l7-11 4 6 2-3 7 8zM17 6a2 2 0 100-.01"/>',
    '<circle cx="9" cy="12" r="5.500"/><circle cx="15" cy="12" r="5.500"/>'
  ];
  function seq(p, n) { var a = []; for (var i = 1; i <= n; i++) a.push(p + '-' + (i < 10 ? '0' + i : i)); return a; }

  var CATS = [['all', 'الكل'], ['hosp', 'الضيافة'], ['office', 'المكاتب'], ['tour', 'السياحة'], ['culture', 'الثقافة']];
  var CATNAME = { hosp: 'الضيافة', office: 'المكاتب', tour: 'السياحة', culture: 'الثقافة' };

  var PROJECTS = [
    { id: 'opal', cat: 'hosp', t: 'فيلا أوبال', s: 'إعادة تهيئة فيلا سكنية إلى نُزل فندقي', year: '2024',
      d: 'تحويل فيلا سكنية قائمة إلى نُزل فندقي بطابع كلاسيكي: إعادة تهيئة البهو والصالات وغرف النوم والمطبخ ودورات المياه، وتجهيز السطح والجلسات الخارجية.',
      scope: 'إعادة تهيئة وتشطيب وتجهيز', imgs: ['opal-01', 'opal-04', 'opal-05', 'opal-08', 'opal-11', 'opal-14'] },
    { id: 'dalil', cat: 'office', t: 'مكاتب دليل العلا', s: 'تجهيز مقر إداري متكامل', year: '2023',
      d: 'تجهيز مقر دليل العلا: مكاتب إدارية وقاعة اجتماعات رئيسية بقواطع زجاجية، ومساحات استقبال، وجلسة خارجية مظللة على السطح.',
      scope: 'تشطيب وتجهيز مكتبي', imgs: ['dalil-01', 'dalil-02', 'dalil-04', 'dalil-06', 'dalil-09', 'dalil-10'] },
    { id: 'nabu', cat: 'hosp', t: 'بيت نابو', s: 'سكن تنفيذي بين النخيل', year: '',
      d: 'مبنى سكني تنفيذي وسط مزرعة نخيل عند مدخل العلا، يضم عشرين غرفة وجناحاً بمطابخ خاصة، ومساحات جلوس خارجية ومرافق ضيافة.',
      scope: 'تنفيذ وتجهيز', imgs: ['nabu-01', 'nabu-02', 'nabu-03', 'nabu-04', 'nabu-06', 'nabu-09'] },
    { id: 'resort', cat: 'tour', t: 'منتجع صحراوي داخل محمية', s: 'غرف جاهزة ومطعم ومطبخ', year: '',
      d: 'منتجع صحراوي بين التكوينات الصخرية داخل محمية: غرف جاهزة، وقاعة بواجهات زجاجية، ومطعم ومطبخ ومجلس، وساحة جلسات وممرات حجرية ومسطحات خضراء.',
      scope: 'إنشاء وتجهيز', imgs: seq('resort', 6) },
    { id: 'theatre', cat: 'culture', t: 'مسرح البلدة القديمة', s: 'مسرح في بلدة العلا القديمة', year: '',
      d: 'تجهيز مسرح مفتوح في ساحة حجرية داخل بلدة العلا القديمة: منصة العرض، وهياكل الإضاءة، وتجهيزات الموقع، بما ينسجم مع الطابع العمراني للمكان.',
      scope: 'تنفيذ وتجهيز', imgs: seq('theatre', 6) },
    { id: 'camp', cat: 'tour', t: 'مخيم سياحي صحراوي', s: 'إنشاء وتجهيز مخيم داخل مزرعة', year: '',
      d: 'إنشاء وتجهيز مخيم سياحي صحراوي داخل مزرعة في العلا: خيام فندقية على منصات خشبية بغرف مؤثثة، وقبة زجاجية مجهزة للإقامة.',
      scope: 'إنشاء وتجهيز', imgs: seq('camp', 6) }
  ];

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  var LANG = 'ar', EN = window.SANED_EN || {};
  function ar(n) { return LANG === 'en' ? String(n) : String(n).replace(/\d/g, function (d) { return AR[d]; }); }
  function T(s) { return LANG === 'en' && EN[s] ? EN[s] : s; }
  function lat(s) { return s.replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x660; }); }
  function enOf(t) {
    if (EN[t]) return EN[t];
    if (t.indexOf(' · ') > -1) return t.split(' · ').map(function (x) { return EN[x] || lat(x); }).join(' · ');
    return lat(t);
  }
  function tr(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (n) {
      var pe = n.parentNode; if (!pe || pe.tagName === 'SCRIPT' || pe.tagName === 'STYLE' || (pe.closest && pe.closest('#maniT'))) return;
      if (n.__ar === undefined) n.__ar = n.nodeValue;
      var o = n.__ar, t = o.trim(); if (!t) return;
      if (LANG === 'en') { var i = o.indexOf(t); n.nodeValue = o.slice(0, i) + enOf(t) + o.slice(i + t.length); }
      else n.nodeValue = o;
    });
  }
  function pad(n) { return ar(n < 10 ? '0' + n : n); }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ───── بناء المحتوى ───── */
  $('#marq').innerHTML = [0, 1].map(function () {
    return SERVICES.map(function (s) { return '<span>' + s.t + '</span>'; }).join('');
  }).join('');

  $('#svGrid').innerHTML = SERVICES.map(function (s, i) {
    return '<a class="sv" href="#services" data-r style="--d:' + (i % 3) + '"><div class="top"><span class="num">' + pad(i + 1) + '</span>' + ico(SI[i]) + '</div><h3>' + s.t + '</h3><p class="muted">' + s.s + '</p></a>';
  }).join('');

  $('#svRows').innerHTML = SERVICES.map(function (s, i) {
    var media = s.img
      ? '<div class="s-img wipe ' + (i % 2 ? 'arch-r' : 'arch') + '"><img class="par" src="img/' + s.img + '.jpg" alt="' + s.alt + '" loading="lazy"></div>'
      : '<div class="s-img wipe s-none ' + (i % 2 ? 'arch-r' : 'arch') + '"><img src="img/mark.png" alt=""></div>';
    return '<div class="srow">' + media + '<div><div data-r>' + ico(SI[i]) + '</div><span class="num" data-r>' + pad(i + 1) + '</span><h3 data-r>' + s.t + '</h3><p class="lead muted" data-r style="--d:1">' + s.d + '</p><ul data-r style="--d:2">' +
      s.l.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></div>';
  }).join('');

  $('#valsHome').innerHTML = VALUES.map(function (v, i) {
    return '<div class="val" data-r style="--d:' + i + '">' + ico(VI[i]) + '<b>' + v.t + '</b><p class="muted">' + v.d + '</p></div>';
  }).join('');
  $('#valsAbout').innerHTML = VALUES.map(function (v, i) {
    return '<div class="vrow" data-r style="--d:' + i + '">' + ico(VI[i]) + '<h3>' + v.t + '</h3><p class="muted">' + v.d + '</p></div>';
  }).join('');

  function meta(p) { return CATNAME[p.cat] + (p.year ? ' · ' + ar(p.year) : ''); }
  $('#plist').innerHTML = PROJECTS.map(function (p, i) {
    return '<button class="pl" data-open="' + p.id + '" data-img="img/t/' + p.imgs[0] + '.jpg" data-r style="--d:' + i + '"><span class="pl-n">' + pad(i + 1) + '</span><span class="pl-img"><img src="img/t/' + p.imgs[0] + '.jpg" alt="" loading="lazy"></span><span class="pl-t">' + p.t + '</span><span class="pl-m">' + meta(p) + '</span><span class="pl-a">' + ARROW + '</span></button>';
  }).join('');

  $('#chips').innerHTML = CATS.map(function (c, i) {
    return '<button class="chip' + (i ? '' : ' on') + '" role="tab" aria-selected="' + (i ? 'false' : 'true') + '" data-cat="' + c[0] + '">' + c[1] + '</button>';
  }).join('');

  $('#projList').innerHTML = PROJECTS.map(function (p, i) {
    return '<article class="chap" data-cat="' + p.cat + '">' +
      '<div class="chap-bg" data-open="' + p.id + '"><img src="img/' + p.imgs[0] + '.jpg" alt="' + p.t + '" loading="lazy"></div>' +
      '<div class="wrap chap-in"><div class="chap-tx"><span class="chap-n">' + pad(i + 1) + ' <i>/ ' + pad(PROJECTS.length) + '</i></span><span class="cat">' + meta(p) + '</span><h2>' + p.t + '</h2><p class="chap-s">' + p.s + '</p><p class="chap-d">' + p.d + '</p>' +
      '<button class="btn gold" data-open="' + p.id + '">مشاهدة المشروع ' + ARROW + '</button></div>' +
      '<div class="chap-th">' + p.imgs.map(function (im, k) { return '<button data-open="' + p.id + '" data-i="' + k + '" aria-label="' + p.t + '، صورة ' + ar(k + 1) + '"><img src="img/t/' + im + '.jpg" alt="" loading="lazy"></button>'; }).join('') + '</div>' +
      '</div></article>';
  }).join('');

  $('#yr').textContent = ar(new Date().getFullYear());

  /* حسابات التواصل */
  var SOC_URL = { instagram: 'https://www.instagram.com/', x: 'https://x.com/' };
  $$('[data-soc]').forEach(function (a) {
    var k = a.getAttribute('data-soc'), h = SOCIAL[k];
    if (h) { a.href = SOC_URL[k] + h; var l = $('[data-soc-label]', a); if (l) l.textContent = '@' + h; }
    else { a.removeAttribute('target'); a.addEventListener('click', function (e) { e.preventDefault(); }); }
  });

  /* ───── الظهور عند التمرير ───── */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' }) : null;
  var REVEAL = '[data-r],.split,.wipe,.rule,.chap';
  function arm(view) {
    $$(REVEAL, view).forEach(function (el) {
      if (!io || reduce) { el.classList.add('in'); return; }
      el.classList.remove('in'); io.observe(el);
    });
  }

  /* ───── التنقل بين الصفحات ───── */
  var VIEWS = ['home', 'about', 'services', 'projects', 'equipment', 'contact'];
  var curtain = $('#curtain'), nav = $('#nav'), current = null, busy = false;
  function route() { var h = (location.hash || '').replace('#', ''); return VIEWS.indexOf(h) > -1 ? h : 'home'; }
  function show(name) {
    VIEWS.forEach(function (v) { $('#v-' + v).classList.toggle('on', v === name); });
    $$('[data-nav]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-nav') === name); });
    window.scrollTo(0, 0);
    current = name;
    setTitle();
  }
  function setTitle() {
    var a = { home: 'ساند الشمال للخدمات التجارية | العلا', about: 'من نحن | ساند الشمال', services: 'الخدمات | ساند الشمال', projects: 'المشاريع | ساند الشمال', equipment: 'تأجير المعدات | ساند الشمال', contact: 'تواصل معنا | ساند الشمال' };
    document.title = (LANG === 'en' && EN.__titles ? EN.__titles : a)[current] || a.home;
  }
  function setLang(l, save) {
    LANG = l === 'en' ? 'en' : 'ar';
    document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'en' ? 'ltr' : 'rtl';
    tr(document.body); maniBuild(); maniUpdate(); if (current) setTitle();
    var lb = $('#lang'); lb.textContent = LANG === 'en' ? 'ع' : 'EN'; lb.setAttribute('aria-label', LANG === 'en' ? 'العربية' : 'English');
    if (save) { try { localStorage.setItem('saned-lang', LANG); } catch (e) {} }
  }
  function go() {
    var name = route();
    closeMenu();
    if (name === current || busy) return;
    if (reduce) { show(name); arm($('#v-' + name)); return; }
    busy = true;
    curtain.classList.add('quick', 'down'); curtain.classList.remove('up');
    void curtain.offsetWidth;
    curtain.style.transitionDuration = '.55s';
    curtain.classList.remove('down');
    setTimeout(function () {
      show(name);
      setTimeout(function () {
        curtain.style.transitionDuration = '';
        curtain.classList.add('up');
        setTimeout(function () { arm($('#v-' + name)); }, 260);
        setTimeout(function () { busy = false; if (route() !== current) go(); }, 900);
      }, 90);
    }, 580);
  }
  window.addEventListener('hashchange', go);

  /* ───── تأجير المعدات: قائمة تبدّل صورة العرض ───── */
  (function () {
    var tabs = $$('.eqx-t'), slides = $$('.eqx-s'), list = $('.eqx-list');
    if (!tabs.length) return;
    function pick(i) {
      tabs.forEach(function (t, k) { t.classList.toggle('on', k === i); t.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      slides.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      var t = tabs[i]; if (list.scrollWidth > list.clientWidth && t.scrollIntoView) t.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i); });
      t.addEventListener('mouseenter', function () { if (window.matchMedia('(hover:hover)').matches) pick(i); });
    });
  })();


  /* القائمة */
  var burger = $('#burger');
  function closeMenu() { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () {
    var o = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
  });
  $$('#links a').forEach(function (a) { a.addEventListener('click', closeMenu); });

  /* الشريط العلوي + الحركة مع التمرير */
  var lastY = 0, tick = false;
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('solid', y > 40);
    nav.classList.toggle('hide', y > 500 && y > lastY && !document.body.classList.contains('menu-open'));
    lastY = y;
    var dh = document.documentElement.scrollHeight - window.innerHeight;
    progEl.style.transform = 'scaleX(' + (dh > 0 ? Math.min(1, y / dh) : 0).toFixed(4) + ')';
    maniUpdate();
    if (current === 'projects') stackUpdate();
    if (!reduce) {
      var vh = window.innerHeight;
      $$('.view.on .par').forEach(function (im) {
        var r = im.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        im.style.transform = 'translateY(' + (p * -34).toFixed(1) + 'px) scale(1.12)';
      });
      var hb = $('.view.on .hero-bg');
      if (hb && y < vh) hb.style.transform = 'translateY(' + (y * 0.22).toFixed(1) + 'px)';
    }
    tick = false;
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* قائمة المشاريع: صورة تتبع المؤشر */
  var prev = $('#plPrev'), pimg = $('img', prev), px = 0, py = 0, tx = 0, ty = 0, pOn = false, raf = 0;
  function pX(e) { return LANG === 'en' ? Math.min(window.innerWidth - prev.offsetWidth - 20, e.clientX + 46) : Math.max(20, e.clientX - prev.offsetWidth - 46); }
  function pLoop() {
    px += (tx - px) * 0.14; py += (ty - py) * 0.14;
    prev.style.transform = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)';
    raf = pOn || Math.abs(tx - px) > 0.5 ? requestAnimationFrame(pLoop) : 0;
  }
  if (window.matchMedia && matchMedia('(hover:hover)').matches && !reduce) {
    $$('.pl').forEach(function (row) {
      row.addEventListener('mouseenter', function (e) {
        pimg.src = row.getAttribute('data-img');
        if (!pOn) { px = tx = pX(e); py = ty = e.clientY - prev.offsetHeight / 2; }
        pOn = true; prev.classList.add('on'); if (!raf) raf = requestAnimationFrame(pLoop);
      });
      row.addEventListener('mousemove', function (e) { tx = pX(e); ty = e.clientY - prev.offsetHeight / 2; });
      row.addEventListener('mouseleave', function () { pOn = false; prev.classList.remove('on'); });
    });
  }

  /* واجهة متبدلة */
  var slides = $$('.hs'), hsI = 0, hsBar = $('#hsBar'), hsT = 0;
  function hsRun() { hsBar.classList.remove('run'); void hsBar.offsetWidth; hsBar.classList.add('run'); }
  function hsNext() {
    slides[hsI].classList.remove('on'); hsI = (hsI + 1) % slides.length; slides[hsI].classList.add('on');
    $('#hsNow').textContent = pad(hsI + 1); hsRun();
  }
  function hsStart() { if (reduce || hsT) return; hsRun(); hsT = setInterval(function () { if (current === 'home' && !document.hidden) hsNext(); }, 6500); }

  /* النص المضيء مع التمرير */
  var maniT = $('#maniT'), maniAr = maniT.textContent.trim(), maniW = [];
  function maniBuild() {
    maniT.innerHTML = (LANG === 'en' && EN.__mani ? EN.__mani : maniAr).split(/\s+/).map(function (w) { return '<span>' + w + '</span>'; }).join(' ');
    maniW = $$('span', maniT);
  }
  maniBuild();
  function maniUpdate() {
    if (current !== 'home') return;
    var r = maniT.getBoundingClientRect(), vh = window.innerHeight;
    var p = (vh * 0.82 - r.top) / (r.height + vh * 0.42);
    var n = Math.round(Math.max(0, Math.min(1, p)) * maniW.length);
    for (var k = 0; k < maniW.length; k++) maniW[k].classList.toggle('lit', reduce || k < n);
  }
  var progEl = $('#prog');
  /* تراكم بطاقات المشاريع */
  function stackUpdate() {
    var vh = window.innerHeight, cs = $$('.chap').filter(function (c) { return !c.classList.contains('off'); });
    cs.forEach(function (c, i) {
      var nx = cs[i + 1], p = 0;
      if (nx && !reduce) p = Math.max(0, Math.min(1, 1 - nx.getBoundingClientRect().top / vh));
      c.style.setProperty('--p', p.toFixed(3));
    });
  }

  /* تصنيف المشاريع */
  $('#chips').addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    var c = b.getAttribute('data-cat');
    $$('.chip').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
    $$('.chap').forEach(function (p) {
      var off = c !== 'all' && p.getAttribute('data-cat') !== c;
      p.classList.toggle('off', off);
      if (!off) p.classList.add('in');
    });
    stackUpdate();
  });

  /* معرض الصور */
  var lb = $('#lb'), stage = $('#lbStage'), lbN = 0, lbI = 0, lastFocus = null;
  function lbGo(i) {
    lbI = Math.max(0, Math.min(lbN - 1, i));
    stage.scrollTo({ left: lbI * stage.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
    $('#lbCount').textContent = ar(lbI + 1) + ' / ' + ar(lbN);
  }
  function lbOpen(id, at) {
    var p = PROJECTS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    if (!p.imgs.length) { location.hash = '#projects'; return; }
    lastFocus = document.activeElement;
    $('#lbTitle').textContent = T(p.t); $('#lbSub').textContent = T(p.s);
    stage.innerHTML = p.imgs.map(function (im, i) { return '<figure><img src="img/' + im + '.jpg" alt="' + p.t + '، صورة ' + ar(i + 1) + '"' + '></figure>'; }).join('');
    lbN = p.imgs.length; lbI = 0;
    $('.lb-bot').style.visibility = lbN > 1 ? 'visible' : 'hidden';
    lb.classList.add('open'); document.body.classList.add('lock');
    lbI = Math.max(0, Math.min(lbN - 1, at || 0));
    $('#lbCount').textContent = ar(lbI + 1) + ' / ' + ar(lbN);
    requestAnimationFrame(function () { stage.scrollLeft = lbI * stage.clientWidth; lb.classList.add('show'); $('#lbX').focus(); });
  }
  function lbClose() {
    lb.classList.remove('show');
    setTimeout(function () { lb.classList.remove('open'); stage.innerHTML = ''; document.body.classList.remove('lock'); if (lastFocus) lastFocus.focus(); }, 300);
  }
  document.addEventListener('click', function (e) { var o = e.target.closest('[data-open]'); if (o) lbOpen(o.getAttribute('data-open'), parseInt(o.getAttribute('data-i') || '0', 10)); });
  document.addEventListener('keydown', function (e) {
    if (lb.classList.contains('open')) {
      if (e.key === 'Escape') lbClose();
      var fw = LANG === 'en' ? 'ArrowRight' : 'ArrowLeft', bk = LANG === 'en' ? 'ArrowLeft' : 'ArrowRight';
      if (e.key === fw) lbGo(lbI + 1);
      if (e.key === bk) lbGo(lbI - 1);
    }
  });
  $('#lbX').addEventListener('click', lbClose);
  $('#lbNext').addEventListener('click', function () { lbGo(lbI + 1); });
  $('#lbPrev').addEventListener('click', function () { lbGo(lbI - 1); });
  var st;
  stage.addEventListener('scroll', function () {
    clearTimeout(st); st = setTimeout(function () {
      if (!stage.clientWidth) return;
      lbI = Math.round(stage.scrollLeft / stage.clientWidth);
      $('#lbCount').textContent = ar(lbI + 1) + ' / ' + ar(lbN);
    }, 90);
  }, { passive: true });

  /* نموذج التواصل: يجهّز الرسالة ولا يرسلها بنفسه */
  $('#form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, out = $('#fOut');
    var name = f.name.value.trim(), msg = f.msg.value.trim();
    if (!name || !msg) {
      out.className = 'f-out on'; out.textContent = T('يُرجى إدخال الاسم وتفاصيل المشروع.');
      (name ? f.msg : f.name).focus(); return;
    }
    var body = T('الاسم:') + ' ' + name + '\n' + (f.phone.value ? T('الجوال:') + ' ' + f.phone.value + '\n' : '') + (f.email.value ? T('البريد:') + ' ' + f.email.value + '\n' : '') + T('نوع المشروع:') + ' ' + f.type.value + '\n\n' + msg;
    var href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(T('طلب استشارة:') + ' ' + f.type.value) + '&body=' + encodeURIComponent(body);
    out.className = 'f-out on';
    out.innerHTML = '<b>' + T('الرسالة جاهزة ولم تُرسل بعد.') + '</b><pre></pre><a href="' + href + '">' + T('فتح البريد لإرسالها') + '</a><button type="button">' + T('نسخ النص') + '</button><div style="margin-top:10px;font-size:14px;opacity:.75">' + T('العنوان:') + ' <span class="ltr">' + EMAIL + '</span></div>';
    $('pre', out).textContent = body;
    $('button', out).addEventListener('click', function (ev) {
      var b = ev.currentTarget;
      try { navigator.clipboard.writeText(body).then(function () { b.textContent = T('تم النسخ'); }, function () { b.textContent = T('تعذّر النسخ'); }); }
      catch (err) { b.textContent = T('تعذّر النسخ'); }
    });
  });

  /* ───── البدء ───── */
  $('#lang').addEventListener('click', function () { setLang(LANG === 'en' ? 'ar' : 'en', true); closeMenu(); });
  show(route());
  var savedLang = 'ar'; try { savedLang = localStorage.getItem('saned-lang') || 'ar'; } catch (e) {}
  if (savedLang === 'en') setLang('en', false);
  function start() {
    document.body.classList.remove('lock');
    curtain.classList.add('up');
    setTimeout(function () { arm($('#v-' + current)); hsStart(); }, reduce ? 0 : 320);
    onScroll();
  }
  var started = false;
  function once() { if (started) return; started = true; setTimeout(start, reduce ? 0 : 1250); }
  if (document.readyState === 'complete') once(); else { window.addEventListener('load', once); setTimeout(once, 2600); }
})();
