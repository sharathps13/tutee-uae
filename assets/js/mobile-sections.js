/* Behaviour of the phone layouts in mobile-sections.css. */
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

  var phone = window.matchMedia('(max-width: 760px)')
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // At a glance: tap a tile to turn it over, one at a time.
  var cards = document.querySelectorAll('.gl-card')
  cards.forEach(function (card) {
    card.addEventListener('click', function () {
      var open = card.getAttribute('aria-expanded') !== 'true'
      cards.forEach(function (c) { c.setAttribute('aria-expanded', c === card && open ? 'true' : 'false') })
    })
  })

  // The numbers count up the first time they are seen.
  function countUp(el) {
    var parts = el.textContent.match(/^([\d.]+)(.*)$/)
    if (!parts || !+parts[1]) return
    var end = +parts[1], digits = (parts[1].split('.')[1] || '').length, start = 0
    requestAnimationFrame(function step(now) {
      start = start || now
      var t = Math.min(1, (now - start) / 900)
      el.textContent = (end * (1 - Math.pow(1 - t, 3))).toFixed(digits) + parts[2]
      if (t < 1) requestAnimationFrame(step)
    })
  }
  if (!still && phone.matches && 'IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return
        seen.unobserve(entry.target)
        countUp(entry.target)
      })
    }, { threshold: 1 })
    document.querySelectorAll('.gl-front b').forEach(function (el) { seen.observe(el) })
  }

  // Residence pathway: highlight the card nearest the middle of the screen while scrolling.
  var list = document.querySelector('#relocate .rc-list')
  if (list) {
    var steps = list.querySelectorAll('.rc'), waiting = false
    var mark = function () {
      waiting = false
      var box = list.getBoundingClientRect(), middle = window.innerHeight / 2, now = -1, best = Infinity
      if (phone.matches && box.top < window.innerHeight && box.bottom > 0) {
        steps.forEach(function (step, i) {
          var r = step.getBoundingClientRect(), gap = Math.abs(r.top + r.height / 2 - middle)
          if (gap < best) { best = gap; now = i }
        })
      }
      list.classList.toggle('has-now', now >= 0)
      steps.forEach(function (step, i) { step.classList.toggle('is-now', i === now) })
    }
    var queue = function () { if (!waiting) { waiting = true; requestAnimationFrame(mark) } }
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    mark()
  }

  // World campuses: three universities first, the rest on request.
  var board = document.querySelector('.wb-board'), more = document.querySelector('.wb-more')
  if (board && more) {
    var show = function (all) {
      var count = board.querySelectorAll('.wb-panel:not([hidden]) li').length
      board.classList.toggle('is-all', all)
      more.classList.toggle('is-none', count < 4)
      more.setAttribute('aria-expanded', all ? 'true' : 'false')
      more.textContent = all ? 'Show fewer' : 'Show all ' + count
    }
    more.addEventListener('click', function () { show(!board.classList.contains('is-all')) })
    board.querySelectorAll('.wb-panel').forEach(function (panel) {
      new MutationObserver(function () { show(false) }).observe(panel, { attributes: true, attributeFilter: ['hidden'] })
    })
    show(false)
  }
})()
