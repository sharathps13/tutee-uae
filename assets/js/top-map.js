/* Top universities on wide screens: a flight map (v191). Names sit either side of the UAE map; hover or focus one and
   a plane flies to its city. A click opens the same details window as before (uae.js, [data-uni]).
   Built here from universities-data.js, so index.html keeps one copy of the content: the list and cards in the HTML
   stay as they are for phones, tablets and search engines. Shown from 1101px by uae.css (end of file).
   Loads before uae.js, which then gives the "View details" button its usual look.
   The map is drawn in 3D by map-3d.js (v195): the emirate of the hovered university rises. Without it, the flat map shows. */
(function () {
  'use strict'
  var top = document.querySelector('#universities .top[data-top]')
  var list = (window.AE_UNIVERSITIES || []).filter(function (u) { return u.ranked }).slice(0, 12)
  if (!top || list.length !== 12 || !window.ResizeObserver) return

  var NS = 'http://www.w3.org/2000/svg'
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // position on the 600 x 460 map, emirate shape to light up, side of the dot for the label
  var CITY = {
    'Abu Dhabi': [346.1, 218.1, 'abudhabi', 's'], 'Al Ain': [503.3, 249.2, 'abudhabi', 's'], 'Dubai': [448.8, 123, 'dubai', 'w'],
    'Sharjah': [464.1, 105, 'sharjah', 'n'], 'Ajman': [476.7, 97.5, 'ajman', 'n'], 'Ras Al Khaimah': [526.1, 47, 'rak', 'n']
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;') }
  function cityOf(u) { return /Al Ain/.test(u.location) ? 'Al Ain' : u.location.split(', ').pop() }
  if (!list.every(function (u) { return CITY[cityOf(u)] })) return

  function row(u, i) {
    var text = '<span><b>' + esc(u.name) + '</b><span class="tm-em">' + (cityOf(u) === 'Al Ain' ? 'Al Ain, Abu Dhabi' : cityOf(u)) + '</span></span>'
    var num = '<i>' + (i < 9 ? '0' : '') + (i + 1) + '</i>'
    return '<li><button type="button" class="tm-row" data-uni="' + u.id + '" aria-haspopup="dialog">' + (i < 6 ? text + num : num + text) + '</button></li>'
  }
  var box = document.createElement('div')
  box.className = 'tm'
  box.innerHTML =
    '<div class="tm-stage"><svg class="tm-air" aria-hidden="true"></svg>' +
    '<ol class="tm-list tm-list--l">' + list.slice(0, 6).map(row).join('') + '</ol>' +
    '<div class="tm-map"><svg viewBox="0 0 600 460" aria-hidden="true" focusable="false"><use href="#uae-map"/></svg></div>' +
    '<ol class="tm-list tm-list--r" start="7">' + list.slice(6).map(function (u, i) { return row(u, i + 6) }).join('') + '</ol></div>' +
    '<div class="tm-bar"><p class="tm-rank"></p><div class="tm-who"></div><div class="tm-sub"></div>' +
    '<button type="button" class="btn btn--dark ts-cta" data-uni="" aria-haspopup="dialog">View details</button></div>'
  top.insertBefore(box, top.firstChild)
  top.classList.add('has-map')

  var $ = function (s) { return box.querySelector(s) }
  var stage = $('.tm-stage'), air = $('.tm-air'), mapBox = $('.tm-map'), map = $('.tm-map svg')
  var rows = [].slice.call(box.querySelectorAll('.tm-row')), cta = $('.tm-bar .btn')
  var cur = -1, raf = 0, dots = {}, END = .86, reached = END, starts = [], box3 = null
  var canvas = document.createElement('canvas')
  canvas.className = 'tm-3d'
  canvas.setAttribute('aria-hidden', 'true')
  var solid = window.TCMap3D && window.TCMap3D(canvas, { cities: CITY, still: still, onframe: function () { wires() } })
  if (solid) { stage.insertBefore(canvas, stage.firstChild); box.classList.add('is-3d') }

  function svg(name) { var e = document.createElementNS(NS, 'path'); if (name) e.setAttribute('class', name); air.appendChild(e); return e }
  var paths = rows.map(function () { return svg() }), live = svg('tm-live'), plane = svg('tm-plane')
  plane.setAttribute('d', 'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z')

  Object.keys(CITY).forEach(function (name) {
    var dot = document.createElement('button'), own = []
    list.forEach(function (u, i) { if (cityOf(u) === name) own.push(i) })
    dot.type = 'button'
    dot.className = 'tm-city tm-city--' + CITY[name][3]
    dot.innerHTML = '<span>' + name + '</span>'
    dot.setAttribute('aria-label', name + ': ' + own.length + ' of these 12 universities')
    function on() { rows.forEach(function (r, i) { r.classList.toggle('is-dim', own.indexOf(i) < 0) }); if (own.indexOf(cur) < 0) show(own[0]) }
    function off() { rows.forEach(function (r) { r.classList.remove('is-dim') }) }
    dot.addEventListener('mouseenter', on); dot.addEventListener('focus', on)
    dot.addEventListener('mouseleave', off); dot.addEventListener('blur', off)
    mapBox.appendChild(dot)
    dots[name] = dot
  })

  // Measured whenever the section changes size.
  function place() {
    var s = stage.getBoundingClientRect()
    if (!s.width) return
    var b = mapBox.getBoundingClientRect(), m = map.getBoundingClientRect()
    starts = rows.map(function (r, i) {
      var n = r.querySelector('i').getBoundingClientRect()
      return [(i < 6 ? n.right + 10 : n.left - 10) - s.left, n.top + n.height / 2 - s.top]
    })
    box3 = { x: b.left - s.left, y: b.top - s.top, mx: m.left - s.left, my: m.top - s.top, k: m.width / 600 }
    if (solid) { // the canvas is larger than the map's column, so the shadow and raised parts are never cut off
      var pad = 90, w = Math.min(b.width * .96, s.height * 1.304), h = w * .767
      canvas.style.left = (box3.x - pad) + 'px'
      canvas.style.top = -pad + 'px'
      box3.cx = box3.x - pad; box3.cy = -pad
      solid.size(b.width + pad * 2, s.height + pad * 2, { x: (b.width - w) / 2 + pad, y: (s.height - h) / 2 + pad, w: w, h: h })
    }
    wires()
    fly(true)
  }
  // Lines run from each number to its city. In 3D the cities move, so this runs again with every drawn frame.
  function wires() {
    if (!box3) return
    var spot = {}
    Object.keys(CITY).forEach(function (name) {
      var p = solid ? solid.at(name) : null
      var x = p ? p[0] + box3.cx : box3.mx + CITY[name][0] * box3.k, y = p ? p[1] + box3.cy : box3.my + CITY[name][1] * box3.k
      spot[name] = [x, y]
      dots[name].style.left = r1(x - box3.x) + 'px'
      dots[name].style.top = r1(y - box3.y) + 'px'
    })
    rows.forEach(function (r, i) {
      var x1 = starts[i][0], y1 = starts[i][1], x2 = spot[cityOf(list[i])][0], y2 = spot[cityOf(list[i])][1], dx = x2 - x1
      paths[i].setAttribute('d', 'M' + [x1, y1].map(r1).join(' ') + 'C' + [x1 + dx * .45, y1, x1 + dx * .7, y2 - Math.abs(dx) * .1, x2, y2].map(r1).join(' '))
    })
    if (cur >= 0) { live.setAttribute('d', paths[cur].getAttribute('d')); at(reached) }
  }
  function r1(v) { return v.toFixed(1) }
  function at(t) {
    reached = t
    var len = live.getTotalLength(), d = len * t, p = live.getPointAtLength(d)
    var a = live.getPointAtLength(Math.max(0, d - 2)), z = live.getPointAtLength(Math.min(len, d + 2))
    live.style.strokeDasharray = d + ' ' + len
    plane.setAttribute('transform', 'translate(' + r1(p.x) + ' ' + r1(p.y) + ') rotate(' + r1(Math.atan2(z.y - a.y, z.x - a.x) * 180 / Math.PI + 90) + ') scale(.95) translate(-12 -12)')
  }
  function fly(now) {
    cancelAnimationFrame(raf)
    var d = paths[cur].getAttribute('d')
    if (!d) return
    live.setAttribute('d', d)
    if (now || still) { at(END); return }
    var start = 0
    raf = requestAnimationFrame(function step(t) {
      start = start || t
      var k = Math.min(1, (t - start) / 750)
      at(END * (1 - Math.pow(1 - k, 3)))
      if (k < 1) raf = requestAnimationFrame(step)
    })
  }

  function show(i) {
    if (i === cur) return
    cur = i
    var u = list[i], c = CITY[cityOf(u)]
    rows.forEach(function (r, n) { r.classList.toggle('is-cur', n === i) })
    map.removeAttribute('style')
    map.style.setProperty('--f-' + c[2], '#c59a5c')
    Object.keys(dots).forEach(function (name) { dots[name].classList.toggle('is-on', name === cityOf(u)) })
    $('.tm-rank').innerHTML = '<small>#</small>' + u.rank
    $('.tm-who').innerHTML = '<h3>' + esc(u.name) + '</h3><p>' + esc(u.location) + ' · ' + esc(u.type) + '</p>'
    $('.tm-sub').innerHTML = '<ul aria-label="Largest subject areas">' + u.programs.split(', ').map(function (s) { return '<li>' + esc(s) + '</li>' }).join('') + '</ul>'
    cta.setAttribute('data-uni', u.id)
    if (solid) solid.go(cityOf(u))
    fly()
  }

  rows.forEach(function (r, i) {
    var wait = 0
    r.addEventListener('mouseenter', function () { wait = setTimeout(function () { show(i) }, 90) })
    r.addEventListener('mouseleave', function () { clearTimeout(wait) })
    r.addEventListener('focus', function () { show(i) })
    r.addEventListener('keydown', function (e) {
      var by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
      if (by) { e.preventDefault(); rows[(i + by + 12) % 12].focus() }
    })
  })
  show(0)
  new ResizeObserver(place).observe(stage)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place)
  if (solid) { // the map leans a little with the mouse
    stage.addEventListener('mousemove', function (e) {
      var b = stage.getBoundingClientRect()
      solid.lean((e.clientX - b.left) / b.width * 2 - 1, (e.clientY - b.top) / b.height * 2 - 1)
    })
    stage.addEventListener('mouseleave', function () { solid.lean(0, 0) })
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { solid.visible(e[e.length - 1].isIntersecting) }).observe(stage)
  }
  // the first flight takes off when the section comes into view
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { seen.disconnect(); fly() } }, { threshold: .4 })
    seen.observe(stage)
  }
})()
