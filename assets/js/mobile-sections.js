/* Show/hide buttons used by the phone layouts in mobile-sections.css. */
(function () {
  'use strict'

  function set(button, open) {
    button.setAttribute('aria-expanded', open ? 'true' : 'false')
    var label = button.getAttribute(open ? 'data-open' : 'data-closed')
    if (label) button.textContent = label
  }

  document.addEventListener('click', function (e) {
    var button = e.target.closest && e.target.closest('.mb-fold')
    if (button) set(button, button.getAttribute('aria-expanded') !== 'true')
  })

  // A link to something inside folded content (for example #faq-02) opens it first.
  function reveal() {
    var target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (!target) return
    var id = target.id === 'faq' ? 'ask-faq' : null
    document.querySelectorAll('.mb-fold').forEach(function (button) {
      var panel = document.getElementById(button.getAttribute('aria-controls'))
      if (!panel || !(panel.id === id || panel.contains(target))) return
      set(button, true)
      if (!button.offsetParent) return // not a phone layout: leave the page where it is
      if (target.tagName === 'DETAILS') target.open = true
      ;(id ? panel : target).scrollIntoView()
    })
  }
  window.addEventListener('hashchange', reveal)
  reveal()
})()
