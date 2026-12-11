/* ==========================================================
   nav.js — шапка (зменшення при скролі), активний пункт меню,
   мобільне меню (Esc, фокус усередині), липка панель, рік.
   ========================================================== */
(function () {
  var root = document.documentElement;
  var header = document.getElementById('site-header');
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  var sticky = document.getElementById('sticky-bar');

  /* ---------- Шапка при скролі ---------- */
  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Активний пункт ---------- */
  var current = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link, .menu__link').forEach(function (a) {
    if (a.getAttribute('href') === current) a.setAttribute('aria-current', 'page');
  });

  /* ---------- Мобільне меню ---------- */
  function openMenu() {
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    root.classList.add('is-locked');
    var first = menu.querySelector('a, button');
    if (first) first.focus();
  }

  function closeMenu(returnFocus) {
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    root.classList.remove('is-locked');
    if (returnFocus) burger.focus();
  }

  burger.addEventListener('click', function () {
    if (menu.classList.contains('is-open')) closeMenu(true);
    else openMenu();
  });

  // Клік по посиланню або кнопці запису в меню — закриваємо меню
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a, [data-open-booking]')) closeMenu(false);
  });

  // Esc і утримання фокусу всередині меню
  document.addEventListener('keydown', function (e) {
    if (!menu.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      closeMenu(true);
      return;
    }
    if (e.key === 'Tab') {
      var focusable = [burger].concat(
        Array.prototype.slice.call(menu.querySelectorAll('a[href], button:not([disabled])'))
      );
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Якщо меню відкрите і екран став широким — закриваємо
  window.matchMedia('(min-width: 900px)').addEventListener('change', function (e) {
    if (e.matches) closeMenu(false);
  });

  /* ---------- Липка панель (мобільна) ----------
     З’являється після проходження hero (data-sticky-start),
     ховається, коли у viewport фінальний CTA або футер (data-sticky-hide). */
  if (sticky) {
    var passed = false;
    var hidden = false;

    var update = function () {
      var show = passed && !hidden;
      sticky.classList.toggle('is-visible', show);
      sticky.setAttribute('aria-hidden', String(!show));
      sticky.inert = !show;
    };

    var startEl = document.querySelector('[data-sticky-start]');
    if (startEl && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          passed = !en.isIntersecting && en.boundingClientRect.top < 0;
        });
        update();
      }).observe(startEl);
    } else {
      var byScroll = function () {
        passed = window.scrollY > 300;
        update();
      };
      window.addEventListener('scroll', byScroll, { passive: true });
      byScroll();
    }

    var hideEls = document.querySelectorAll('[data-sticky-hide]');
    if ('IntersectionObserver' in window && hideEls.length) {
      var states = [];
      hideEls.forEach(function (el, i) {
        states[i] = false;
        new IntersectionObserver(function (entries) {
          states[i] = entries[entries.length - 1].isIntersecting;
          hidden = states.indexOf(true) !== -1;
          update();
        }).observe(el);
      });
    }

    update();
  }

  /* ---------- Плавна прокрутка до розділів ----------
     Власна анімація (0.9 с, ease-in-out), бо вбудована smooth у браузерах швидка й різка.
     На головній «Послуги» і «Майстри» в меню прокручують до своїх розділів,
     на інших сторінках — звичайний перехід із плавним згасанням. */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var onHome = /(^|\/)(index\.html)?$/.test(location.pathname);
  var pageName = location.pathname.split('/').pop() || 'index.html';
  var homeMap = { 'posluhy.html': 'poslugy', 'maistry.html': 'maistry' };
  var scrollRaf = 0;

  function ease(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function scrollToY(target, done) {
    cancelAnimationFrame(scrollRaf);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    target = Math.max(0, Math.min(target, max));
    var start = window.scrollY;
    var dist = target - start;
    if (reduceMotion || Math.abs(dist) < 2) {
      window.scrollTo(0, target);
      if (done) done();
      return;
    }
    var dur = Math.min(1100, 500 + Math.abs(dist) * 0.25);
    var t0 = null;
    root.style.scrollBehavior = 'auto';
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      window.scrollTo(0, start + dist * ease(p));
      if (p < 1) {
        scrollRaf = requestAnimationFrame(step);
      } else {
        root.style.scrollBehavior = '';
        if (done) done();
      }
    }
    scrollRaf = requestAnimationFrame(step);
  }

  // Користувач крутить сам — зупиняємо анімацію
  ['wheel', 'touchstart', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, function () {
      if (scrollRaf) { cancelAnimationFrame(scrollRaf); scrollRaf = 0; root.style.scrollBehavior = ''; }
    }, { passive: true });
  });

  function scrollToId(id, push) {
    var el = document.getElementById(id);
    if (!el) return false;
    var pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    var y = el.getBoundingClientRect().top + window.scrollY - pad;
    scrollToY(y);
    if (push && history.pushState) history.pushState(null, '', '#' + id);
    return true;
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var href = a.getAttribute('href');
    if (/^(mailto:|tel:|viber:|https?:|\/\/)/i.test(href)) return;

    var parts = href.split('#');
    var file = parts[0];
    var hash = parts[1] || '';

    // Посилання на розділ поточної сторінки
    if ((file === '' || file === pageName || (onHome && file === 'index.html')) && hash) {
      if (scrollToId(hash, true)) e.preventDefault();
      return;
    }

    // Меню «Послуги» / «Майстри» на головній → прокрутка до розділу
    var inMenu = a.closest('.nav, .menu, .site-footer__list');
    if (onHome && inMenu && !hash && homeMap[file]) {
      if (document.getElementById(homeMap[file])) {
        e.preventDefault();
        // чекаємо кадр: мобільне меню закривається і знімає блокування скролу
        requestAnimationFrame(function () { scrollToId(homeMap[file], true); });
        return;
      }
    }

    // Перехід на іншу сторінку сайту: коротке згасання
    if (file && /\.html$/.test(file) && !reduceMotion) {
      e.preventDefault();
      root.classList.add('is-leaving');
      setTimeout(function () { location.href = href; }, 220);
    }
  });

  // Повернення назад з кешу браузера не повинно лишати сторінку згаслою
  window.addEventListener('pageshow', function () {
    root.classList.remove('is-leaving');
  });

  // Якщо відкрили сторінку з #якорем — плавно під'їжджаємо до нього
  if (location.hash && onHome) {
    var hid = decodeURIComponent(location.hash.slice(1));
    window.addEventListener('load', function () {
      setTimeout(function () { scrollToId(hid, false); }, 150);
    });
  }

  /* ---------- Рік у футері ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
