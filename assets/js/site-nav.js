/* Behaviour of the navigation in site-nav.css. Opening the menu and closing it from its links is in uae.js. */
(function () {
  'use strict'
  var root = document.documentElement
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Focus rings in the header and menu are for the Tab key only, not after a tap or click.
  document.addEventListener('keydown', function (e) { if (e.key === 'Tab') root.classList.add('kb') }, true)
  document.addEventListener('pointerdown', function () { root.classList.remove('kb') }, true)

  // Menu: a tap on the dimmed page closes it.
  var menu = document.getElementById('menu')
  if (menu) menu.addEventListener('click', function (e) { if (e.target === menu) menu.close() })

  // Home page: the logo goes back to the top instead of loading the page again.
  var start = document.querySelector('[data-hs]') || document.querySelector('[data-hero]')
  var brand = document.querySelector('.site-header .brand')
  if (start && brand) {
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
  if (header && start && window.MutationObserver && 'IntersectionObserver' in window) {
    var past = false
    new IntersectionObserver(function (entries) { past = !entries[entries.length - 1].isIntersecting }, { rootMargin: '-80px 0px 0px 0px' }).observe(start)
    new MutationObserver(function () {
      if (root.classList.contains('ak-lock') && past && !header.classList.contains('is-solid')) header.classList.add('is-solid')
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
})()
