(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var links = document.querySelectorAll('[data-to-top]');
  if (!links.length) return;

  var toTopEl = document.querySelector('.to-top:not(.to-top--inline)');

  /* --- высота фиксированной шапки → в CSS-переменную --- */
  var nav = document.querySelector('.navbar');
  if (nav) {
    var syncNav = function () {
      document.documentElement.style
        .setProperty('--nav-h', nav.offsetHeight + 'px');
    };
    syncNav();
    if (window.ResizeObserver) new ResizeObserver(syncNav).observe(nav);
    else window.addEventListener('resize', syncNav, { passive: true });
  }

  /* --- показ/скрытие плавающей кнопки --- */
  if (toTopEl) {
    var scroller = document.scrollingElement || document.documentElement;

    /* Порог не константа, а доля от реального пробега прокрутки.
       Короткая страница  → кнопка выходит рано.
       Длинная страница   → не вылезает сразу, а после ~400 px. */
    var showAfter = function () {
      var range = scroller.scrollHeight - window.innerHeight;
      if (range <= 0) return 0;
      return Math.min(400, Math.max(120, range * 0.2));
    };

    var ticking = false;
    var update = function () {
      toTopEl.classList.toggle('is-visible', scroller.scrollTop > showAfter());
      ticking = false;
    };
    var onScroll = function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('orientationchange', onScroll, { passive: true });
    update();
  }

  /* --- клик: плавно наверх + перенос фокуса --- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var focusTarget = document.querySelector('.doc-head, h1, header');

  links.forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });

      if (focusTarget) {
        if (!focusTarget.hasAttribute('tabindex')) {
          focusTarget.setAttribute('tabindex', '-1');
        }
        focusTarget.focus({ preventScroll: true });
      }
      if (history.replaceState) {
        history.replaceState(null, '', location.pathname + location.search);
      }
    });
  });
})();
