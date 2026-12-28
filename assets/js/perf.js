/* perf.js (v178): load below-the-fold photos after the page has loaded, on the first scroll, or as
   soon as their section comes near the screen, whichever is first. Until then `.js:not(.ld-bg)` rules in
   uae.css hold them back, so they don't compete with the hero image and fonts on first load.
   Nothing on screen changes: the photos are in place before their section can be seen. */
(function () {
  'use strict';
  var root = document.documentElement;
  var done = false;
  function go() {
    if (done) return;
    done = true;
    root.classList.add('ld-bg');
    if (io) io.disconnect();
  }
  var io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (es) {
      for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) { go(); return; }
    }, { rootMargin: '250% 100% 250% 100%' });
    var t = document.querySelectorAll('.sv-slat, .gc-sky--img, .fam2 .fam-year');
    for (var i = 0; i < t.length; i++) io.observe(t[i]);
  }
  function idle() {
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2500 });
    else setTimeout(go, 1200);
  }
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle);
  // Any jump straight to a section (menu link, #hash) should never meet an empty background.
  window.addEventListener('hashchange', go);
  // The first scroll starts the horizontal scenes after the hero: fetch their photos now.
  window.addEventListener('scroll', go, { passive: true, once: true });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) go();
  }, true);
  if (location.hash && location.hash.length > 1) go();

  // Reviews: hold the card at the height of the longest review, so the names and arrows below
  // don't jump up and down each time the reviews rotate.
  var stage = document.querySelector('.v-stage');
  if (stage) {
    var wide = window.matchMedia('(min-width: 761px)'); // phones lay the reviews out as a row of equal cards (mobile-sections.css)
    var fit = function () {
      if (!wide.matches) { stage.style.minHeight = ''; return; }
      var figs = stage.querySelectorAll('[data-quote]'), max = 0, cs = getComputedStyle(stage);
      var px = function (v) { return parseFloat(v) || 0; };
      for (var i = 0; i < figs.length; i++) {
        var c = figs[i].cloneNode(true);
        c.hidden = false; c.removeAttribute('id');
        c.setAttribute('aria-hidden', 'true');
        c.style.cssText = 'position:absolute;top:0;left:' + cs.paddingLeft + ';right:' + cs.paddingRight + ';visibility:hidden;animation:none;transition:none';
        stage.appendChild(c);
        max = Math.max(max, c.offsetHeight);
        stage.removeChild(c);
      }
      if (!max) return;
      if (cs.boxSizing === 'border-box') max += px(cs.paddingTop) + px(cs.paddingBottom) + px(cs.borderTopWidth) + px(cs.borderBottomWidth);
      stage.style.minHeight = Math.ceil(max) + 'px';
    };
    var t = 0;
    var later = function () { clearTimeout(t); t = setTimeout(fit, 150); };
    if (wide.matches && getComputedStyle(stage).position === 'static') stage.style.position = 'relative';
    fit();
    window.addEventListener('resize', later);
    if (wide.addEventListener) wide.addEventListener('change', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    window.addEventListener('load', fit);
  }
})();
