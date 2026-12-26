/* Behaviour of the navigation in site-nav.css. Opening the menu and closing it from its links is in uae.js. */
(function () {
  'use strict'
  var root = document.documentElement
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Menu: a tap on the dimmed page closes it.
  var menu = document.getElementById('menu')
  if (menu) menu.addEventListener('click', function (e) { if (e.target === menu) menu.close() })

  // Home page: the logo goes back to the top instead of loading the page again.
  var bar = document.querySelector('.mbar')
  var brand = document.querySelector('.site-header .brand')
  if (bar && brand) {
    brand.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return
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
      if (!waiting) { waiting = true; requestAnimationFrame(draw) }
    }, { passive: true })
    draw()
  }

  // Phones: the open chat holds the page still, which makes it report "top" to uae.js. Keep the bar white meanwhile.
  var header = document.querySelector('.site-header')
  if (header && bar && window.MutationObserver) {
    new MutationObserver(function () {
      if (root.classList.contains('ak-lock') && root.classList.contains('mbar-on') && !header.classList.contains('is-solid')) header.classList.add('is-solid')
    }).observe(header, { attributes: true, attributeFilter: ['class'] })
  }

  // Highlighted link: uae.js follows links that point at a whole section. This adds those that point inside one (Funding).
  var links = [].slice.call(document.querySelectorAll('.site-header [data-nav][href^="#"]'))
  if ('IntersectionObserver' in window) links.forEach(function (link) {
    var target = document.getElementById(link.getAttribute('href').slice(1)), section = target && target.closest('section')
    if (!section || section === target) return
    new IntersectionObserver(function (entries) {
      if (!entries[entries.length - 1].isIntersecting) return
      links.forEach(function (l) { l.removeAttribute('aria-current') })
      link.setAttribute('aria-current', 'true')
    }, { rootMargin: '-45% 0px -50% 0px' }).observe(section)
  })

  // Button in the top bar: follows the mouse a little, and a light runs round its edge.
  var go = document.querySelector('.site-header .nav-go')
  var mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  if (go && !still) {
    var light = null
    if (mouse) {
      go.addEventListener('pointermove', function (e) {
        var r = go.getBoundingClientRect()
        var near = function (v, max) { return Math.max(-max, Math.min(max, v)) + 'px' }
        go.style.setProperty('--tx', near((e.clientX - r.left - r.width / 2) * 0.25, 10))
        go.style.setProperty('--ty', near((e.clientY - r.top - r.height / 2) * 0.35, 8))
      })
      go.addEventListener('pointerleave', function () { go.style.removeProperty('--tx'); go.style.removeProperty('--ty') })
      go.addEventListener('mouseenter', function () { if (light) light.postMessage({ lap: true }) })
    }
    if (window.Worker && window.ResizeObserver && HTMLCanvasElement.prototype.transferControlToOffscreen) {
      new ResizeObserver(function () {
        var w = go.offsetWidth, h = go.offsetHeight
        if (w && !light) {
          var canvas = document.createElement('canvas')
          canvas.setAttribute('aria-hidden', 'true')
          go.insertBefore(canvas, go.firstChild)
          var off = canvas.transferControlToOffscreen()
          light = new Worker('./assets/js/nav-light.js')
          light.postMessage({ canvas: off, color: '255,213,143' }, [off])
        }
        if (light) light.postMessage(w ? { size: { w: w, h: h, r: h / 2, dpr: Math.min(window.devicePixelRatio || 1, 2) }, play: true } : { play: false })
      }).observe(go)
    }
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
