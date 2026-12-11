/* ==========================================================
   gallery.js — лайтбокс для робіт (<dialog>):
   стрілки, клавіатура, Esc, свайп на мобільному.
   ========================================================== */
(function () {
  var dlg = document.getElementById('lightbox');
  var links = Array.prototype.slice.call(document.querySelectorAll('a[data-lightbox]'));
  if (!dlg || !links.length) return;

  var root = document.documentElement;
  var img = document.getElementById('lightbox-img');
  var count = document.getElementById('lightbox-count');
  var index = 0;
  var lastTrigger = null;
  var startX = null;

  function show(i) {
    index = (i + links.length) % links.length;
    var a = links[index];
    var source = a.querySelector('img');
    img.src = a.getAttribute('href');
    img.alt = source ? source.alt : '';
    img.onerror = function () {
      img.alt = 'Фото ще не додано';
    };
    count.textContent = (index + 1) + ' / ' + links.length;
  }

  function openAt(i, trigger) {
    lastTrigger = trigger;
    show(i);
    root.classList.add('is-locked');
    dlg.showModal();
  }

  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      openAt(i, a);
    });
  });

  dlg.addEventListener('close', function () {
    root.classList.remove('is-locked');
    if (lastTrigger) lastTrigger.focus();
    lastTrigger = null;
  });

  dlg.querySelector('[data-lb-close]').addEventListener('click', function () {
    dlg.close();
  });
  dlg.querySelector('[data-lb-prev]').addEventListener('click', function () {
    show(index - 1);
  });
  dlg.querySelector('[data-lb-next]').addEventListener('click', function () {
    show(index + 1);
  });

  // Клік поза фото закриває
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.classList.contains('lightbox__frame')) dlg.close();
  });

  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });

  // Свайп
  dlg.addEventListener('touchstart', function (e) {
    startX = e.changedTouches[0].clientX;
  }, { passive: true });

  dlg.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
