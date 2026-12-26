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

  // Boxes that show one card at a time. On phones the card follows a sideways swipe with its
  // neighbour beside it, and arrows, chips and tabs use the same movement.
  //   box     the element to swipe          items  its cards
  //   on      is this card the open one?    step   opens the next (1) or previous (-1) card
  //   level   all cards share one height, so nothing below moves
  //   deck    a pile: the top card is thrown aside and tucked behind (instead of sliding)
  //   move, after   optional: called while dragging, and once a swipe has changed the card
  function slides(o) {
    var box = o.box, items = [].slice.call(o.items || [])
    if (!box || items.length < 2 || !box.animate) return
    var now = Math.max(0, items.findIndex(o.on)), drag = null, swiped = null, height = 0, runs = [], extra = []
    var GAP = 24, EASE = 'cubic-bezier(.22, .8, .24, 1)'

    function pose(front, x, dir, width) {
      if (!o.deck) return { translate: (front ? x : dir * width + x) + 'px' }
      if (front) return { translate: x + 'px', rotate: x * .035 + 'deg' }
      var left = 1 - Math.min(1, Math.abs(x) / (width * .6))
      return { translate: dir * 14 * left + 'px ' + 13 * left + 'px', rotate: dir * 2.4 * left + 'deg', filter: 'brightness(' + (1 - .2 * left) + ')' }
    }
    function wear(el, look) { for (var k in look) el.style[k] = look[k] }
    function tidy(el) {
      el.classList.remove('is-beside', 'is-over')
      ;['translate', 'rotate', 'filter', 'top', 'left', 'width'].forEach(function (k) { el.style[k] = '' })
      extra = extra.filter(function (e) { return e !== el })
    }
    function beside(el, ref) {
      if (!o.level) { el.style.top = ref.offsetTop + 'px'; el.style.left = ref.offsetLeft + 'px'; el.style.width = ref.offsetWidth + 'px' }
      el.classList.add('is-beside')
      if (extra.indexOf(el) < 0) extra.push(el)
    }
    function stop() {
      runs.forEach(function (r) { r.onfinish = null; r.cancel() })
      runs = []
      extra.slice().forEach(tidy)
    }
    function run(el, frames, time, done) {
      var r = el.animate(frames, { duration: time, easing: o.deck && frames.length > 2 ? 'linear' : EASE, fill: 'both' })
      runs.push(r)
      r.onfinish = function () { runs = runs.filter(function (e) { return e !== r }); if (done) done(); r.cancel() }
    }
    function ready(i) { // photos of the cards on either side, so none slides in blank
      ;[1, -1].forEach(function (d) {
        items[(i + d + items.length) % items.length].querySelectorAll('img[loading="lazy"]').forEach(function (img) { img.loading = 'eager' })
      })
    }

    function change(from, to, dir, x) {
      var before = height
      stop()
      tidy(to); tidy(from)
      box.classList.add('has-slid')
      beside(from, to)
      var width = to.offsetWidth + GAP, away = -dir * width
      if (o.deck) {
        var back = { translate: -dir * 12 + 'px 19px', rotate: -dir * 3 + 'deg' }
        from.classList.add('is-over')
        run(from, [
          Object.assign({ zIndex: 3, easing: 'cubic-bezier(.3, .5, .5, 1)' }, pose(true, x)),
          { translate: away * 1.04 + 'px 6px', rotate: -dir * 11 + 'deg', zIndex: 3, offset: .4, easing: 'steps(1, start)' },
          { translate: away * 1.04 + 'px 6px', rotate: -dir * 11 + 'deg', zIndex: 0, offset: .401, easing: 'cubic-bezier(.35, 0, .3, 1)' },
          Object.assign({ zIndex: 0, opacity: 1, offset: .86 }, back),
          Object.assign({ zIndex: 0, opacity: 0 }, back)
        ], 760, function () { tidy(from) })
        run(to, [pose(false, x, dir, width), { translate: '0px 0px', rotate: '0deg', filter: 'brightness(1)' }], 460)
      } else {
        run(from, [pose(true, x), { translate: away + 'px' }], 420, function () { tidy(from) })
        run(to, [pose(false, x, dir, width), { translate: '0px' }], 420)
        var after = box.offsetHeight
        if (before && Math.abs(before - after) > 1) run(box, [{ height: before + 'px' }, { height: after + 'px' }], 420)
      }
      ready(now)
    }

    var watch = new MutationObserver(function () {
      var next = items.findIndex(o.on), count = items.length
      if (next < 0 || next === now) return
      var last = now, ahead = (next - last + count) % count
      now = next
      var dir = swiped ? swiped.dir : ahead === 1 ? 1 : ahead === count - 1 ? -1 : next > last ? 1 : -1, x = swiped ? swiped.x : 0
      swiped = null
      if (drag) drag = null
      if (phone.matches && !still) change(items[last], items[next], dir, x)
      else stop()
    })
    items.forEach(function (el) { watch.observe(el, { attributes: true, attributeFilter: ['class', 'hidden'] }) })
    if ('ResizeObserver' in window) new ResizeObserver(function () { height = box.offsetHeight }).observe(box)
    if ('IntersectionObserver' in window) {
      var near = new IntersectionObserver(function (e) { if (e[0].isIntersecting && phone.matches) { near.disconnect(); ready(now) } }, { rootMargin: '600px 0px' })
      near.observe(box)
    }

    function settle() {
      if (!drag) return
      var d = drag, card = items[now]
      drag = null
      if (!d.side || still) return
      if (o.move) o.move(0, 'back')
      runs.forEach(function (r) { r.cancel() })
      runs = []
      wear(card, { translate: '', rotate: '' })
      run(card, [pose(true, d.dx), { translate: '0px', rotate: '0deg' }], 280, function () { tidy(card) })
      if (d.next) run(d.next, [pose(false, d.dx, d.dir, d.width), pose(false, 0, d.dir, d.width)], 280, function () { tidy(d.next) })
    }

    box.classList.add('can-swipe')
    box.addEventListener('touchstart', function (e) {
      settle()
      if (!phone.matches || e.touches.length > 1) return
      drag = { x: e.touches[0].clientX, y: e.touches[0].clientY, at: e.timeStamp, dx: 0, side: null, dir: 0, next: null, width: 0 }
    }, { passive: true })
    box.addEventListener('touchmove', function (e) {
      if (!drag || drag.side === false) return
      var dx = e.touches[0].clientX - drag.x, dy = e.touches[0].clientY - drag.y
      if (drag.side === null) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return
        drag.side = Math.abs(dx) > Math.abs(dy) * 1.2
        if (!drag.side) return
        stop()
        drag.width = items[now].offsetWidth + GAP
        items[now].classList.add('is-over')
        if (o.move && !still) o.move(0, 'start')
      }
      drag.dx = dx
      if (still) return
      var dir = dx < 0 ? 1 : -1
      if (dir !== drag.dir) {
        if (drag.next) tidy(drag.next)
        drag.dir = dir
        drag.next = items[(now + dir + items.length) % items.length]
        beside(drag.next, items[now])
      }
      wear(items[now], pose(true, dx))
      wear(drag.next, pose(false, dx, dir, drag.width))
      if (o.move) o.move(dx / drag.width, 'drag')
    }, { passive: true })
    box.addEventListener('touchcancel', settle)
    box.addEventListener('touchend', function (e) {
      if (!drag || !drag.side) { drag = null; return }
      var far = Math.abs(drag.dx), quick = far > 18 && far / Math.max(1, e.timeStamp - drag.at) > .45
      if (far < 45 && !quick) return settle()
      var dir = drag.dx < 0 ? 1 : -1
      swiped = { dir: dir, x: drag.dx }
      o.step(dir)
      if (items.findIndex(o.on) === now) { swiped = null; return settle() }
      if (o.after) o.after()
    })
  }

  // Choose your emirate
  var book = document.querySelector('[data-pp-book]')
  if (book) slides({
    box: book, items: book.querySelectorAll('[data-pp-entry]'),
    on: function (el) { return el.classList.contains('is-cur') },
    step: function (dir) { book.querySelector('[data-ppm="' + dir + '"]').click() }
  })

  // Services: the wheel turns with the card
  var orb = document.querySelector('#services [data-orb]'), deck = orb && orb.querySelector('.orb-deck')
  if (deck) {
    var dial = orb.querySelector('[data-orb-dial]'), rest = 0
    slides({
      box: deck, items: deck.querySelectorAll('.orb-card'),
      on: function (el) { return el.classList.contains('is-on') },
      step: function (dir) { deck.querySelector('[data-orb-step="' + dir + '"]').click() },
      move: function (part, stage) {
        if (stage === 'start') rest = parseFloat(dial.style.getPropertyValue('--spin')) || 0
        dial.classList.toggle('is-instant', stage !== 'back')
        dial.style.setProperty('--spin', (rest + part * 40).toFixed(2) + 'deg')
      },
      // Cards differ in length: if the top of the new one is off screen, bring it into view.
      after: function () {
        var top = deck.getBoundingClientRect().top
        if (top < 76) window.scrollBy({ top: top - 84, behavior: still ? 'auto' : 'smooth' })
      }
    })
  }

  // Top universities
  var stages = document.querySelector('#universities .top-stages')
  if (stages) slides({
    box: stages, items: stages.querySelectorAll('[data-top-stage]'), level: true,
    on: function (el) { return !el.hidden },
    step: function (dir) {
      var rows = [].slice.call(document.querySelectorAll('#universities .top-row')), at = rows.findIndex(function (r) { return r.classList.contains('is-cur') })
      rows[(at + dir + rows.length) % rows.length].click()
    }
  })

  // What our students say: a pile of cards
  var pile = document.querySelector('#testimonials .v-stage')
  if (pile) slides({
    box: pile, items: pile.querySelectorAll('[data-quote]'), level: true, deck: true,
    on: function (el) { return !el.hidden },
    step: function (dir) { document.querySelector('#testimonials ' + (dir > 0 ? '[data-v-next]' : '[data-v-prev]')).click() }
  })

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

    slides({
      box: board, items: board.querySelectorAll('[data-wb-panel]'),
      on: function (el) { return !el.hidden },
      step: function (dir) {
        var tabs = [].slice.call(document.querySelectorAll('[data-wb-tab]')), at = tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true' })
        tabs[(at + dir + tabs.length) % tabs.length].click()
      }
    })
  }
})()
