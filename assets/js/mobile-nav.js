/* Behaviour of the phone navigation in mobile-nav.css. Opening the menu and closing it from its links is in uae.js. */
(function () {
  'use strict'
  var root = document.documentElement
  var phone = window.matchMedia('(max-width: 760px)')
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Menu: a tap on the dimmed page closes it.
  var menu = document.getElementById('menu')
  if (menu) menu.addEventListener('click', function (e) { if (e.target === menu && phone.matches) menu.close() })

  // Home page: the logo goes back to the top instead of loading the page again.
  var bar = document.querySelector('.mbar')
  var brand = document.querySelector('.site-header .brand')
  if (bar && brand) {
    brand.addEventListener('click', function (e) {
      if (!phone.matches || e.ctrlKey || e.metaKey || e.shiftKey) return
      e.preventDefault()
      window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' })
    })
  }

  // Progress line, where the browser cannot tie it to scrolling by itself.
  var line = document.querySelector('.nav-progress')
  if (line && !(window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()'))) {
    var waiting = false
    var draw = function () {
      waiting = false
      var max = root.scrollHeight - window.innerHeight
      line.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')'
    }
    window.addEventListener('scroll', function () {
      if (!waiting && phone.matches) { waiting = true; requestAnimationFrame(draw) }
    }, { passive: true })
    draw()
  }

  if (!bar) return

  // Bottom bar: hidden over the opening screens, the enquiry form and the footer.
  var start = document.querySelector('[data-hs]') || document.querySelector('[data-hero]')
  var over = []
  function watch(el, margin) {
    if (!el) return
    var i = over.push(true) - 1
    new IntersectionObserver(function (entries) {
      over[i] = entries[entries.length - 1].isIntersecting
      root.classList.toggle('mbar-on', over.indexOf(true) < 0)
    }, { rootMargin: margin }).observe(el)
  }
  if ('IntersectionObserver' in window) {
    watch(start, '-80px 0px 0px 0px')
    watch(document.getElementById('contact'), '0px 0px -25% 0px')
    watch(document.querySelector('footer.foot'), '0px 0px 0px 0px')
  }

  // Ask Tutee: the same chat as the round button. Beside the questions section it goes to the chat already on the page.
  var ask = bar.querySelector('[data-mbar-chat]')
  var fab = document.querySelector('[data-ak-open]')
  if (ask && fab) {
    ask.addEventListener('click', function () {
      var field = document.getElementById('ak-q')
      if (fab.classList.contains('is-away') && field) field.focus()
      else fab.click()
    })
    new MutationObserver(function () {
      ask.setAttribute('aria-expanded', fab.getAttribute('aria-expanded') || 'false')
    }).observe(fab, { attributes: true, attributeFilter: ['aria-expanded'] })
  }
})()
