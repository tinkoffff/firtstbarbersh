/* ==========================================================
   booking.js — панель запису (<dialog>), текст повідомлення,
   копіювання, трекінг подій.
   ========================================================== */

// Трекінг: зараз пише в консоль; для GA4 / Meta Pixel замінити тіло функції.
window.track = function (event, data) {
  console.debug('[track]', event, data || {});
};

(function () {
  var S = window.SITE || {};
  var dialog = document.getElementById('booking');
  if (!dialog) return;

  var ctx = document.getElementById('booking-context');
  var msgEl = document.getElementById('booking-message');
  var copyBtn = document.getElementById('booking-copy');
  var copyStatus = document.getElementById('booking-copy-status');
  var root = document.documentElement;

  var lastTrigger = null;
  var current = { service: null, barber: null };

  function findById(list, id) {
    return (list || []).filter(function (x) { return x.id === id; })[0] || null;
  }

  // «Комплекс» → «комплекс», але «[НАЗВА]» не чіпаємо
  function lowerFirst(s) {
    return s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
  }

  function buildMessage() {
    var svc = current.service ? (current.service.name || '[НАЗВА ПОСЛУГИ]') : null;
    var bar = current.barber ? (current.barber.name || '[ІМʼЯ]') : null;
    var text;
    if (bar && svc) {
      text = 'Добрий день! Хочу записатися до ' + bar + '. Послуга: ' + svc + '. ';
    } else if (bar) {
      text = 'Добрий день! Хочу записатися до ' + bar + '. ';
    } else if (svc) {
      text = 'Добрий день! Хочу записатися. Послуга: ' + lowerFirst(svc) + '. ';
    } else {
      text = 'Добрий день! Хочу записатися. ';
    }
    return text + 'Зручний час: ';
  }

  function buildContext() {
    var lines = [];
    if (current.service) {
      var s = current.service;
      var price = s.price ? s.price + ' ₴' : '[XXX] ₴';
      lines.push('Послуга: ' + (s.name || '[НАЗВА ПОСЛУГИ]') + ' · ' + price);
    }
    if (current.barber) {
      lines.push('Майстер: ' + (current.barber.name || '[ІМʼЯ]'));
    }
    return lines.join('\n');
  }

  function open(trigger) {
    lastTrigger = trigger;
    var sid = trigger.getAttribute('data-service');
    var bid = trigger.getAttribute('data-barber');
    current.service = sid ? findById(S.services, sid) : null;
    current.barber = bid ? findById(S.barbers, bid) : null;

    var context = buildContext();
    ctx.textContent = context;
    ctx.hidden = !context;
    msgEl.textContent = buildMessage();
    copyStatus.textContent = '';

    root.classList.add('is-locked');
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }

    track('booking_open', {
      place: trigger.getAttribute('data-cta') || 'unknown',
      service: sid || null,
      barber: bid || null
    });
  }

  // Плавне закриття: спершу програємо анімацію (клас is-closing), потім dialog.close()
  var closing = false;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function requestClose() {
    if (!dialog.open || closing) return;
    if (reduceMotion) { dialog.close(); return; }
    closing = true;
    dialog.classList.add('is-closing');
    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      dialog.removeEventListener('animationend', onEnd);
      dialog.classList.remove('is-closing');
      closing = false;
      dialog.close();
    }
    function onEnd(e) {
      if (e.target === dialog) finish();
    }
    dialog.addEventListener('animationend', onEnd);
    setTimeout(finish, 600); // запасний варіант, якщо animationend не спрацював
  }

  // Esc теж закриває плавно
  dialog.addEventListener('cancel', function (e) {
    e.preventDefault();
    requestClose();
  });

  dialog.addEventListener('close', function () {
    root.classList.remove('is-locked');
    var t = lastTrigger;
    lastTrigger = null;
    // Фокус повертаємо на кнопку, що відкрила панель (якщо вона видима)
    if (t && t.getClientRects().length) {
      t.focus();
    } else {
      var burger = document.getElementById('burger');
      if (burger && burger.getClientRects().length) burger.focus();
    }
  });

  // Клік по підкладці (поза внутрішнім блоком) закриває панель
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) requestClose();
  });

  copyBtn.addEventListener('click', function () {
    var text = msgEl.textContent;

    function done() {
      copyStatus.textContent = 'Скопійовано';
      track('copy_message', {
        service: current.service ? current.service.id : null,
        barber: current.barber ? current.barber.id : null
      });
    }

    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      ta.remove();
      copyStatus.textContent = ok ? 'Скопійовано' : 'Не вдалося. Виділіть текст вручну.';
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  });

  // Делеговані кліки: відкриття панелі, закриття, трекінг
  document.addEventListener('click', function (e) {
    var openBtn = e.target.closest('[data-open-booking]');
    if (openBtn) {
      e.preventDefault();
      open(openBtn);
      return;
    }

    if (e.target.closest('[data-close-booking]')) {
      requestClose();
      return;
    }

    var cta = e.target.closest('[data-cta]');
    if (cta) track('cta_click', { place: cta.getAttribute('data-cta') });

    var ch = e.target.closest('[data-channel]');
    if (ch) track('channel_click', { channel: ch.getAttribute('data-channel') });
  });
})();
