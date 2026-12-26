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

  // Questions: the first five, the rest on request.
  var faq = document.getElementById('ask-faq'), faqMore = document.querySelector('.aq-more'), showAll = null
  if (faq && faqMore) {
    showAll = function (all) {
      faq.classList.toggle('is-all', all)
      faqMore.setAttribute('aria-expanded', all ? 'true' : 'false')
      faqMore.textContent = all ? 'Show fewer questions' : 'Show all ' + faq.querySelectorAll('details').length + ' questions'
    }
    // On phones several can stay open: closing one above would move the question just tapped.
    if (window.matchMedia('(max-width: 760px)').matches) faq.querySelectorAll('details').forEach(function (d) { d.removeAttribute('name') })
    faqMore.addEventListener('click', function () { showAll(!faq.classList.contains('is-all')) })
  }

  // A link to something inside folded content (for example #faq-02) opens it first.
  function reveal() {
    var target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (!target) return
    if (target.closest('#ask-faq') && showAll) { showAll(true); target.open = true }
    document.querySelectorAll('.mb-fold').forEach(function (button) {
      var panel = document.getElementById(button.getAttribute('aria-controls'))
      if (!panel || !panel.contains(target)) return
      set(button, true)
      if (!button.offsetParent) return // not a phone layout: leave the page where it is
      if (target.tagName === 'DETAILS') target.open = true
      target.scrollIntoView()
    })
  }
  window.addEventListener('hashchange', reveal)
  reveal()

  // After switching version the choice is in a cookie, so the address can go back to normal.
  if (/[?&]region=/.test(location.search) && document.cookie.indexOf('tc_region=') >= 0) {
    var query = new URLSearchParams(location.search)
    query.delete('region')
    history.replaceState(history.state, '', location.pathname + (query.toString() ? '?' + query : '') + location.hash)
  }

  var phone = window.matchMedia('(max-width: 760px)')
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Services: swipe the card sideways to change service. The arrow buttons do the actual change.
  var deck = document.querySelector('#services .orb-deck')
  if (deck) {
    var drag = null
    var settle = function () {
      if (!drag) return
      var card = drag.card
      drag = null
      card.classList.remove('is-drag')
      card.classList.add('is-back')
      card.style.translate = card.style.opacity = ''
      setTimeout(function () { card.classList.remove('is-back') }, 260)
    }
    deck.addEventListener('touchstart', function (e) {
      settle()
      if (!phone.matches || e.touches.length > 1) return
      drag = { x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, side: null, card: deck.querySelector('.orb-card.is-on') }
    }, { passive: true })
    deck.addEventListener('touchmove', function (e) {
      if (!drag || drag.side === false) return
      var dx = e.touches[0].clientX - drag.x, dy = e.touches[0].clientY - drag.y
      if (drag.side === null) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return
        drag.side = Math.abs(dx) > Math.abs(dy) * 1.2
        if (!drag.side) return
        drag.card.classList.add('is-drag')
      }
      drag.dx = dx
      drag.card.style.translate = dx + 'px'
      drag.card.style.opacity = Math.max(.35, 1 - Math.abs(dx) / 420)
    }, { passive: true })
    deck.addEventListener('touchcancel', settle)
    deck.addEventListener('touchend', function () {
      if (!drag || !drag.side || Math.abs(drag.dx) < 45) return settle()
      var card = drag.card, next = drag.dx < 0
      drag = null
      card.classList.remove('is-drag')
      card.style.translate = card.style.opacity = ''
      deck.classList.remove('is-next', 'is-prev')
      if (!still) deck.classList.add(next ? 'is-next' : 'is-prev')
      deck.querySelector('[data-orb-step="' + (next ? 1 : -1) + '"]').click()
      setTimeout(function () { deck.classList.remove('is-next', 'is-prev') }, 320)
      // Cards differ in length: if the top of the new one is off screen, bring it into view.
      if (deck.getBoundingClientRect().top < 76) window.scrollBy({ top: deck.getBoundingClientRect().top - 84, behavior: still ? 'auto' : 'smooth' })
    })
  }

  // Questions: close the keyboard and bring the answer into view.
  var home = document.querySelector('.ak-home'), field = document.getElementById('ak-q')
  if (home && field) {
    var clear = home.querySelector('[data-ak-reset]')
    var answered = function () {
      if (!phone.matches || !home.contains(field)) return
      field.blur()
      home.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
    }
    if (phone.matches) {
      field.placeholder = 'Type your question'
      if (clear) clear.setAttribute('aria-label', 'Clear this answer')
    }
    // Keep the bar near the top while typing, so the matching questions stay above the keyboard.
    field.addEventListener('focus', function () {
      if (phone.matches && home.contains(field)) setTimeout(function () { home.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }) }, 250)
    })
    field.form.addEventListener('submit', function () { if (home.querySelector('.ak-msg--me')) answered() })
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.ak-home [data-ak-ask]')) answered() }, true)
    // "Clear" also focuses the bar; read-only for that moment so the keyboard stays closed.
    if (clear) clear.addEventListener('click', function () {
      if (!phone.matches || !home.contains(field)) return
      field.readOnly = true
      setTimeout(function () { field.blur(); field.readOnly = false }, 0)
    }, true)
  }

  // Opening the page on a link such as #ask: sections above change height while loading,
  // so return to the target until it settles, unless the visitor has started to move.
  if (phone.matches && location.hash.length > 1) {
    var goal = document.getElementById(decodeURIComponent(location.hash.slice(1))), tries = 0
    var stop = function () { clearInterval(timer) }
    var timer = setInterval(function () {
      if (!goal || ++tries > 12) return stop()
      goal.scrollIntoView({ behavior: 'instant', block: 'start' })
    }, 250)
    ;['touchstart', 'wheel', 'keydown', 'hashchange'].forEach(function (n) { window.addEventListener(n, stop, { passive: true, once: true }) })
  }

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
