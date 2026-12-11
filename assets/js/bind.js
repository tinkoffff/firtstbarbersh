/* ==========================================================
   bind.js — підстановка даних з config.js у сторінку:
   тексти, посилання, прайс, майстри, відгуки, години, статус
   «відчинено / зачинено» (за часом Києва).
   ========================================================== */
(function () {
  var S = window.SITE || {};
  var DAY_ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  var DAY_SHORT = { mon: 'Пн', tue: 'Вт', wed: 'Ср', thu: 'Чт', fri: 'Пт', sat: 'Сб', sun: 'Нд' };
  var DAY_LONG = { mon: 'Понеділок', tue: 'Вівторок', wed: 'Середа', thu: 'Четвер', fri: 'П’ятниця', sat: 'Субота', sun: 'Неділя' };

  if (S.showPlaceholders === false) {
    document.documentElement.classList.add('ph-off');
  }

  /* ---------- Допоміжні функції ---------- */
  function esc(v) {
    return String(v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Значення або заповнювач у квадратних дужках
  function val(v, placeholder) {
    return v && String(v).trim()
      ? esc(v)
      : '<span class="ph">' + esc(placeholder) + '</span>';
  }

  function digits(p) {
    return String(p || '').replace(/[^\d+]/g, '');
  }

  function img(file, alt, ratioClass, w, h, eager) {
    return '<figure class="media ' + ratioClass + '">' +
      '<img src="assets/img/' + esc(file) + '" alt="' + esc(alt) + '" width="' + w + '" height="' + h + '"' +
      ' loading="' + (eager ? 'eager' : 'lazy') + '" decoding="async"' +
      (eager ? ' fetchpriority="high"' : '') +
      ' onerror="this.closest(\'.media\').classList.add(\'is-missing\')">' +
      '<figcaption class="media__slot">Фото: ' + esc(file) + '</figcaption>' +
      '</figure>';
  }

  /* ---------- Посилання ---------- */
  var LINKS = {
    phone: S.phone ? 'tel:' + digits(S.phone) : 'kontakty.html',
    telegram: S.telegram ? 'https://t.me/' + S.telegram : 'kontakty.html',
    viber: S.viber ? 'viber://chat?number=%2B' + digits(S.viber).replace(/^\+/, '') : 'kontakty.html',
    instagram: S.instagram ? 'https://ig.me/m/' + S.instagram : 'kontakty.html',
    instagramProfile: S.instagram ? 'https://www.instagram.com/' + S.instagram + '/' : 'kontakty.html',
    google: S.googleReviews || 'kontakty.html',
    map: S.mapLink || 'kontakty.html'
  };

  var TEXT = {
    phone: val(S.phone, '[ТЕЛЕФОН]'),
    address: val(S.address, '[АДРЕСА]'),
    addressShort: val(S.addressShort, '[АДРЕСА]'),
    orientation: val(S.orientation, '[ОРІЄНТИРИ: вхід, поверх, парковка]'),
    instagram: S.instagram ? '@' + esc(S.instagram) : '<span class="ph">[@INSTAGRAM]</span>',
    telegram: S.telegram ? '@' + esc(S.telegram) : '<span class="ph">[@TELEGRAM]</span>',
    city: esc(S.city || '')
  };

  document.querySelectorAll('[data-bind]').forEach(function (el) {
    var k = el.getAttribute('data-bind');
    if (Object.prototype.hasOwnProperty.call(TEXT, k)) el.innerHTML = TEXT[k];
  });

  document.querySelectorAll('[data-bind-href]').forEach(function (el) {
    var k = el.getAttribute('data-bind-href');
    if (Object.prototype.hasOwnProperty.call(LINKS, k)) el.setAttribute('href', LINKS[k]);
  });

  /* ---------- Прайс ---------- */
  function priceHTML(s) {
    return s.price ? esc(s.price) + ' ₴' : '<span class="ph">[XXX] ₴</span>';
  }

  function timeHTML(s) {
    return s.duration ? esc(s.duration) + ' хв' : '<span class="ph">[XX] хв</span>';
  }

  function serviceRow(s) {
    var id = esc(s.id);
    var name = s.name || 'послуга';
    return '<div class="price-row">' +
      '<div class="price-row__main">' +
        '<h3 class="price-row__name">' + val(s.name, '[НАЗВА ПОСЛУГИ]') + '</h3>' +
        '<p class="price-row__desc">' + val(s.desc, '[ОПИС ПОСЛУГИ, ЧЕРНЕТКА]') + '</p>' +
      '</div>' +
      '<p class="price-row__time mono">' + timeHTML(s) + '</p>' +
      '<p class="price-row__price mono">' + priceHTML(s) + '</p>' +
      '<button class="price-row__cta" type="button" data-open-booking data-service="' + id + '"' +
        ' data-cta="service-' + id + '" aria-label="Записатися: ' + esc(name) + '">' +
        'Записатися <span class="btn__arrow" aria-hidden="true">→</span>' +
      '</button>' +
    '</div>';
  }

  var servicesHome = document.querySelector('[data-render="services-home"]');
  if (servicesHome) {
    servicesHome.innerHTML = (S.services || [])
      .filter(function (s) { return s.home; })
      .map(serviceRow).join('');
  }

  var servicesPage = document.querySelector('[data-render="services-page"]');
  if (servicesPage) {
    servicesPage.innerHTML = (S.categories || []).map(function (cat, i) {
      var rows = (S.services || [])
        .filter(function (s) { return s.category === cat; })
        .map(serviceRow).join('');
      return '<section class="group" aria-labelledby="cat-' + i + '">' +
        '<h2 class="group__title" id="cat-' + i + '">' + esc(cat) + '</h2>' +
        '<div class="price-list">' + rows + '</div>' +
      '</section>';
    }).join('');
  }

  /* ---------- Майстри ---------- */
  function findBarber(id) {
    return (S.barbers || []).filter(function (b) { return b.id === id; })[0] || null;
  }

  function barberName(b) {
    return b.name ? esc(b.name) : '<span class="ph">[ІМʼЯ БАРБЕРА]</span>';
  }

  var barbersHome = document.querySelector('[data-render="barbers-home"]');
  if (barbersHome) {
    barbersHome.innerHTML = (S.barbers || []).map(function (b, i) {
      return '<article class="barber-preview' + (i === 1 ? ' is-offset' : '') + '">' +
        img(b.photo, 'Майстер BlackWood, портрет', 'r-34', 900, 1200, false) +
        '<h3 class="barber-preview__name">' + barberName(b) + '</h3>' +
        '<p class="barber-preview__meta mono">' + val(b.specialty, '[ПОСАДА]') + ' / ' + val(b.experience, '[СТАЖ]') + '</p>' +
        '<button class="btn btn--secondary btn--sm barber-preview__cta" type="button"' +
          ' data-open-booking data-barber="' + esc(b.id) + '" data-cta="barber-' + esc(b.id) + '">' +
          'Записатися до майстра</button>' +
      '</article>';
    }).join('');
  }

  var barbersPage = document.querySelector('[data-render="barbers-page"]');
  if (barbersPage) {
    barbersPage.innerHTML = (S.barbers || []).map(function (b, i) {
      var id = esc(b.id);
      // Роботи цього майстра: з config.js → works за полем barber
      var works = (S.works || []).filter(function (w) { return w.barber === b.id; }).map(function (w) {
        return '<a class="work" href="assets/img/' + esc(w.file) + '" data-lightbox aria-label="Відкрити фото: ' + esc(w.alt) + '">' +
          img(w.file, w.alt, 'r-11', 800, 800, false) + '</a>';
      }).join('');
      return '<article class="barber' + (i % 2 === 1 ? ' barber--reverse' : '') + '">' +
        '<div class="barber__media">' + img(b.photo, 'Майстер BlackWood, портрет', 'r-34', 900, 1200, false) + '</div>' +
        '<div class="barber__info">' +
          '<p class="eyebrow"><span class="num">0' + (i + 1) + '</span> Майстер</p>' +
          '<h2 class="barber__name">' + barberName(b) + '</h2>' +
          '<div class="barber__meta mono">' +
            '<span>Стаж: ' + val(b.experience, '[СТАЖ]') + '</span>' +
            '<span>Спеціалізація: ' + val(b.specialty, '[СПЕЦІАЛІЗАЦІЯ]') + '</span>' +
          '</div>' +
          '<p class="barber__works-title mono">Роботи: ' + barberName(b) + '</p>' +
          '<div class="barber__works">' + works + '</div>' +
          '<div class="barber__cta">' +
            '<button class="btn btn--primary" type="button" data-open-booking data-barber="' + id + '" data-cta="barber-' + id + '">' +
              'Записатися до ' + (b.name ? esc(b.name) : '<span class="ph">[ІМʼЯ]</span>') +
              ' <span class="btn__arrow" aria-hidden="true">→</span></button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  /* ---------- Роботи на головній ---------- */
  var worksEl = document.querySelector('[data-render="works-home"]');
  if (worksEl) {
    // 1 велике + 6 малих; кожне фото підписане іменем майстра
    var list = (S.works || []).slice(0, 7);
    if (list.length) {
      var large = list[0];
      var small = list.slice(1);
      var linkFor = function (w, cls, ratio) {
        var owner = findBarber(w.barber);
        var label = owner ? barberName(owner) : '';
        return '<a class="work' + cls + '" href="assets/img/' + esc(w.file) + '" data-lightbox aria-label="Відкрити фото: ' + esc(w.alt) + '">' +
          img(w.file, w.alt, ratio, 1200, 1200, false) +
          (label ? '<span class="work__caption mono">' + label + '</span>' : '') + '</a>';
      };
      worksEl.innerHTML =
        '<div class="works__large">' + linkFor(large, '', 'r-45') + '</div>' +
        '<div class="works__small">' + small.map(function (w) { return linkFor(w, '', 'r-11'); }).join('') + '</div>';
    }
  }

  /* ---------- Факти ---------- */
  var factsEl = document.querySelector('[data-render="facts"]');
  if (factsEl) {
    var st = S.stats || {};
    factsEl.innerHTML =
      '<span class="fact">' + val(st.years, '[N]') + ' років досвіду майстрів</span>' +
      '<span class="fact">' + val(st.chairs, '[N]') + ' крісел</span>' +
      '<span class="fact">Запис без черги</span>';
  }

  /* ---------- Відгуки (перемикач) ---------- */
  var reviewsEl = document.querySelector('[data-render="reviews"]');
  var reviews = S.reviews && S.reviews.length ? S.reviews : [{ text: '', name: '' }];

  function drawReview(i) {
    var r = reviews[i] || {};
    reviewsEl.innerHTML =
      '<figure class="review" aria-live="polite">' +
        '<blockquote class="review__quote"><p>' + val(r.text, '[ТЕКСТ ВІДГУКУ КЛІЄНТА]') + '</p></blockquote>' +
        '<figcaption class="review__author">' + val(r.name, '[ІМʼЯ]') + '</figcaption>' +
      '</figure>' +
      '<div class="review__switch" role="group" aria-label="Перемикач відгуків">' +
        reviews.map(function (_, j) {
          return '<button class="review__btn" type="button" data-idx="' + j + '" aria-pressed="' + (j === i) + '">0' + (j + 1) + '</button>';
        }).join('') +
        '<a class="link-line review__more" href="' + esc(LINKS.google) + '">Читати відгуки в Google <span aria-hidden="true">→</span></a>' +
      '</div>';
  }

  if (reviewsEl) {
    drawReview(0);
    reviewsEl.addEventListener('click', function (e) {
      var btn = e.target.closest('.review__btn');
      if (btn) drawReview(Number(btn.getAttribute('data-idx')));
    });
  }

  /* ---------- Години роботи і статус ---------- */
  function hoursText(day) {
    var h = S.hours && S.hours[day];
    return h ? esc(h[0]) + '–' + esc(h[1]) : '<span class="ph">[ГОДИНИ]</span>';
  }

  var hoursEl = document.querySelector('[data-render="hours"]');
  if (hoursEl) {
    hoursEl.innerHTML = '<table class="hours-table"><caption class="sr-only">Години роботи</caption><tbody>' +
      DAY_ORDER.map(function (d) {
        return '<tr data-day="' + d + '"><th scope="row">' + DAY_LONG[d] + '</th><td>' + hoursText(d) + '</td></tr>';
      }).join('') +
      '</tbody></table>';
  }

  // Поточний день і час у Києві
  function kyivNow() {
    var parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Kyiv',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    return { day: o.weekday.toLowerCase(), min: Number(o.hour) * 60 + Number(o.minute) };
  }

  function toMin(t) {
    var p = t.split(':');
    return Number(p[0]) * 60 + Number(p[1]);
  }

  function getStatus() {
    var hours = S.hours || {};
    var now = kyivNow();
    var known = DAY_ORDER.some(function (d) { return !!hours[d]; });
    if (!known) return { open: null, text: 'Години уточнюються' };

    var today = hours[now.day];
    if (today) {
      var o = toMin(today[0]);
      var c = toMin(today[1]);
      if (now.min >= o && now.min < c) return { open: true, text: 'Сьогодні працюємо до ' + today[1] };
      if (now.min < o) return { open: false, text: 'Сьогодні відкриємось о ' + today[0] };
    }

    var idx = DAY_ORDER.indexOf(now.day);
    for (var i = 1; i <= 7; i++) {
      var d = DAY_ORDER[(idx + i) % 7];
      if (hours[d]) {
        return {
          open: false,
          text: (i === 1 ? 'Відкриємось завтра о ' : 'Відкриємось ' + DAY_SHORT[d] + ' о ') + hours[d][0]
        };
      }
    }
    return { open: null, text: 'Години уточнюються' };
  }

  function applyStatus() {
    var s = getStatus();
    document.querySelectorAll('[data-status]').forEach(function (el) {
      el.textContent = s.text;
      el.classList.toggle('is-open', s.open === true);
      el.classList.toggle('is-closed', s.open === false);
    });
    var today = kyivNow().day;
    document.querySelectorAll('tr[data-day]').forEach(function (tr) {
      tr.classList.toggle('is-today', tr.getAttribute('data-day') === today);
    });
  }

  applyStatus();
  setInterval(applyStatus, 60000);

  /* ---------- Карта: iframe лише після кліку ---------- */
  document.querySelectorAll('[data-map-load]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!S.mapEmbed) {
        window.open(LINKS.map, '_blank', 'noopener');
        return;
      }
      var box = document.querySelector('[data-map]');
      if (!box) return;
      var frame = document.createElement('iframe');
      frame.className = 'map__frame';
      frame.src = S.mapEmbed;
      frame.title = 'Карта BlackWood на Google Maps';
      frame.loading = 'lazy';
      frame.referrerPolicy = 'no-referrer-when-downgrade';
      box.appendChild(frame);
      btn.hidden = true;
    });
  });
})();
