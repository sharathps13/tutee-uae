/* Exit-intent popup (v177).
   Browsers never let a page replace their own "Leave site?" box, so this shows the popup just
   before a visitor leaves instead:
   - desktop: when the pointer leaves the top of the window (towards the tabs / close button);
   - phones and tablets: when the Back button is pressed.
   Shown at most once per visit, never after the lead form has been submitted, and never over
   another open dialog. The page adds no beforeunload prompt. */
(function () {
  'use strict';
  var dlg = document.querySelector('[data-exit]');
  if (!dlg || typeof dlg.showModal !== 'function') return;

  var KEY = 'tc-exit-shown', LEAD = 'tc-lead-sent';
  var mem = {};
  function get(k) { try { return sessionStorage.getItem(k); } catch (e) { return mem[k] || null; } }
  function set(k) { try { sessionStorage.setItem(k, '1'); } catch (e) { mem[k] = '1'; } }

  var armedAt = Date.now() + 4000; // ignore the first seconds on the page
  var viaBack = false;

  function eligible() {
    return !get(KEY) && !get(LEAD) && Date.now() >= armedAt &&
      !document.querySelector('dialog[open]') && document.visibilityState === 'visible';
  }
  function open(fromBack) {
    if (!eligible()) return false;
    set(KEY);
    viaBack = !!fromBack;
    dlg.showModal();
    dlg.focus({ preventScroll: true }); // keyboard users Tab straight to "Finish my enquiry"
    return true;
  }
  function close() { if (dlg.open) dlg.close(); }

  // A submitted lead (or an attempt) means we never interrupt the visitor again.
  document.addEventListener('submit', function (e) {
    if (e.target && e.target.closest && e.target.closest('#student-profile-form, form.gc-form')) set(LEAD);
  }, true);

  // Desktop: pointer leaves through the top edge of the window.
  document.addEventListener('mouseout', function (e) {
    if (e.relatedTarget || e.toElement) return;
    if (e.clientY > 8) return;
    open(false);
  });

  // Phones / tablets: Back button. A history entry is added on the first tap (browsers only keep
  // entries created after a user gesture), so Back first lands on this page's own base entry.
  var touch = window.matchMedia && window.matchMedia('(hover: none)').matches;
  if (touch && history.pushState) {
    var trapped = false;
    var arm = function () {
      if (trapped || get(KEY) || get(LEAD)) return;
      trapped = true;
      try {
        var st = history.state && typeof history.state === 'object' ? history.state : {};
        var base = {}; for (var k in st) base[k] = st[k];
        base.tcBase = 1;
        history.replaceState(base, '', location.href);
        history.pushState({ tcExit: 1 }, '', location.href);
      } catch (e) { trapped = false; }
    };
    document.addEventListener('pointerdown', arm, { passive: true, once: false });
    document.addEventListener('keydown', arm, { once: false });
    window.addEventListener('popstate', function (e) {
      if (!e.state || !e.state.tcBase) return;
      if (!open(true)) {
        // Not showing the popup: carry on leaving, as the visitor asked.
        if (!dlg.open) history.back();
      }
    });
  }

  dlg.addEventListener('click', function (e) {
    if (e.target === dlg) { close(); return; } // backdrop
    if (e.target.closest('[data-exit-close]')) { close(); return; }
    if (e.target.closest('[data-exit-go]')) { close(); return; } // the page's own handler scrolls to the form
    if (e.target.closest('[data-exit-leave]')) {
      close();
      if (viaBack) history.back();
    }
  });
})();
