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

  // Opening scenes (v183): the stage is 100dvh tall in uae.css. If a phone browser gets that wrong after its
  // bars slide away, give the stage the real height so no strip shows below it. Skipped while typing or zoomed.
  var stage = document.querySelector('.hs-stage');
  var timer = 0;
  function fit() {
    var a = document.activeElement;
    var vv = window.visualViewport;
    if (!root.classList.contains('js-hs') || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) || (vv && Math.abs(vv.scale - 1) > .01)) return;
    root.style.removeProperty('--stage-h');
    if (Math.abs(stage.offsetHeight - window.innerHeight) > 1) root.style.setProperty('--stage-h', window.innerHeight + 'px');
  }
  if (stage) {
    window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(fit, 120); });
    window.addEventListener('load', fit);
  }
})();
