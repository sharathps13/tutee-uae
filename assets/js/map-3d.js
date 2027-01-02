/* The UAE map as a tilted 3D block, for top-map.js (v195). Draws on a canvas with real perspective and no library;
   the shapes come from the #uae-map symbol already in index.html. The chosen emirate rises out of the block.
   It draws only while something moves, and not at all while the section is off screen. */
window.TCMap3D = function (canvas, opts) {
  'use strict'
  var ctx = canvas.getContext && canvas.getContext('2d')
  var shapes = document.querySelectorAll('#uae-map path')
  if (!ctx || !shapes.length) return null

  var PITCH = .82, YAW = -.1, DIST = 1050, ZOOM = 1.03, BASE = 13, ISLE = 4
  var still = opts.still, cities = opts.cities, onframe = opts.onframe
  var W = 0, H = 0, dpr = 1, cell = null, current = null, raf = 0, last = 0, seen = true
  var yaw = YAW, pitch = still ? PITCH : .35, goalYaw = YAW, lean = { x: 0, y: 0, gx: 0, gy: 0 }
  var cosY, sinY, cosP, sinP, focal, ox, oy

  // ---------- shapes: points from the SVG, thinned out a little
  function thin(p, e) {
    if (p.length < 3) return p
    var a = p[0], b = p[p.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, far = 0, at = 0
    for (var i = 1; i < p.length - 1; i++) {
      var d = Math.abs((p[i][0] - a[0]) * dy - (p[i][1] - a[1]) * dx) / len
      if (d > far) { far = d; at = i }
    }
    return far > e ? thin(p.slice(0, at + 1), e).slice(0, -1).concat(thin(p.slice(at), e)) : [a, b]
  }
  function ring(text) {
    var n = (text.match(/-?\d+(?:\.\d+)?/g) || []).map(Number), p = [], area = 0, i
    for (i = 0; i + 1 < n.length; i += 2) p.push([n[i] - 300, n[i + 1] - 230])
    if (p.length > 1 && p[0][0] === p[p.length - 1][0] && p[0][1] === p[p.length - 1][1]) p.pop()
    if (p.length > 6) {
      var half = p.length >> 1
      p = thin(p.slice(0, half + 1), .45).slice(0, -1).concat(thin(p.slice(half).concat([p[0]]), .45).slice(0, -1))
    }
    for (i = 0; i < p.length; i++) { var q = p[(i + 1) % p.length]; area += p[i][0] * q[1] - q[0] * p[i][1] }
    if (area < 0) p.reverse()
    return { p: p, area: Math.abs(area / 2) }
  }
  var emirates = [].slice.call(shapes).map(function (el) {
    var key = ((el.getAttribute('style') || '').match(/--f-(\w+)/) || [])[1]
    var rings = el.getAttribute('d').split(/(?=M)/).map(ring).filter(function (r) { return r.p.length > 2 && r.area > 3 })
    return {
      key: key, up: 0, goal: 0, rise: key === 'abudhabi' ? 24 : 44,
      land: rings.filter(function (r) { return r.area > 140 }), isles: rings.filter(function (r) { return r.area <= 140 })
    }
  })

  var everywhere = emirates.reduce(function (all, e) { return all.concat(e.land) }, [])

  // ---------- camera
  function camera() {
    cosY = Math.cos(yaw); sinY = Math.sin(yaw); cosP = Math.cos(pitch); sinP = Math.sin(pitch)
    focal = DIST * cell.w / 600 * ZOOM; ox = cell.x + cell.w / 2; oy = cell.y + cell.h * .55
  }
  function project(x, y, z) {
    var X = x * cosY - y * sinY, Y = x * sinY + y * cosY, d = Math.max(24, DIST - Y * sinP - z * cosP), s = focal / d
    return [ox + X * s, oy + (Y * cosP - z * sinP) * s, d]
  }

  // ---------- colour
  var mixed = {}
  function rgb(c) { return c[0] === 'r' ? c.slice(4, -1).split(',').map(Number) : [1, 3, 5].map(function (i) { return parseInt(c.slice(i, i + 2), 16) }) }
  function mix(a, b, t) {
    t = Math.round(Math.max(0, Math.min(1, t)) * 40) / 40
    var k = a + b + t
    if (!mixed[k]) { var p = rgb(a), q = rgb(b); mixed[k] = 'rgb(' + p.map(function (v, i) { return Math.round(v + (q[i] - v) * t) }).join(',') + ')' }
    return mixed[k]
  }
  function sweep(a, b) {
    var g = ctx.createLinearGradient(cell.x, cell.y, cell.x + cell.w, cell.y + cell.h)
    g.addColorStop(0, a); g.addColorStop(1, b)
    return g
  }

  // ---------- drawing
  function outline(rings, z) {
    ctx.beginPath()
    rings.forEach(function (r) {
      r.p.forEach(function (q, i) { var s = project(q[0], q[1], z); if (i) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]) })
      ctx.closePath()
    })
  }
  function sides(rings, z0, z1, dark, light) { // only the sides that face the viewer, back to front
    var list = []
    rings.forEach(function (r) {
      var a = r.p[r.p.length - 1], A = project(a[0], a[1], z0), At = project(a[0], a[1], z1)
      r.p.forEach(function (b) {
        var B = project(b[0], b[1], z0), Bt = project(b[0], b[1], z1)
        if ((B[0] - A[0]) * (At[1] - A[1]) - (B[1] - A[1]) * (At[0] - A[0]) > 0) {
          var len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
          list.push([A[2] + B[2], A, B, Bt, At, .5 + .5 * ((b[1] - a[1]) / len * -.75 - (b[0] - a[0]) / len * .35)])
        }
        a = b; A = B; At = Bt
      })
    })
    list.sort(function (p, q) { return q[0] - p[0] })
    ctx.lineWidth = .7
    list.forEach(function (w) {
      ctx.beginPath()
      ctx.moveTo(w[1][0], w[1][1]); ctx.lineTo(w[2][0], w[2][1]); ctx.lineTo(w[3][0], w[3][1]); ctx.lineTo(w[4][0], w[4][1])
      ctx.closePath()
      ctx.fillStyle = ctx.strokeStyle = mix(dark, light, w[5])
      ctx.fill(); ctx.stroke()
    })
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)
    ctx.lineJoin = 'round'
    // shadow under the block
    ctx.save()
    ctx.shadowColor = 'rgba(60,36,12,.34)'; ctx.shadowBlur = 34 * dpr; ctx.shadowOffsetY = 26 * dpr; ctx.fillStyle = '#b48a54'
    emirates.forEach(function (e) { if (e.key === 'abudhabi' || e.key === 'sharjah') { outline(e.land, 0); ctx.fill() } })
    ctx.restore()
    // islands, sides, tops
    emirates.forEach(function (e) {
      if (!e.isles.length) return
      sides(e.isles, 0, ISLE, '#a98350', '#d0a973')
      outline(e.isles, ISLE); ctx.fillStyle = mix('#e6d6b6', '#d9a85a', e.up); ctx.fill()
    })
    emirates.forEach(function (e) { sides(e.land, 0, BASE, '#7d582c', '#cfa66c') })
    emirates.forEach(function (e) {
      outline(e.land, BASE)
      ctx.fillStyle = sweep('#f2e7d2', '#e0cda9'); ctx.fill()
      ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 1.1; ctx.stroke()
    })
    // the emirate that is rising, or sinking back
    emirates.forEach(function (e) {
      if (e.up < .01) return
      var z = BASE + e.rise * e.up
      // its shadow falls only on the neighbours, never outside the block
      ctx.save(); outline(everywhere, BASE); ctx.clip(); ctx.translate(7 * e.up, 9 * e.up); outline(e.land, BASE); ctx.fillStyle = 'rgba(70,40,12,' + (.34 * e.up).toFixed(3) + ')'; ctx.fill(); ctx.restore()
      sides(e.land, BASE, z, mix('#7d582c', '#54300f', e.up), mix('#cfa66c', '#b87c34', e.up))
      outline(e.land, z)
      ctx.fillStyle = sweep(mix('#f2e7d2', '#f6dca0', e.up), mix('#e0cda9', '#c48c40', e.up)); ctx.fill()
      ctx.strokeStyle = mix('#fffaf0', '#fff0c9', e.up); ctx.lineWidth = 1.4; ctx.stroke()
    })
  }

  // ---------- motion
  function near(a, b, speed, dt) { return still ? b : a + (b - a) * (1 - Math.exp(-speed * dt)) }
  function tick(now) {
    raf = 0
    if (!cell) return
    var dt = Math.min(.05, (now - (last || now - 16)) / 1000)
    last = now
    lean.x = near(lean.x, lean.gx, 6, dt); lean.y = near(lean.y, lean.gy, 6, dt)
    var toYaw = goalYaw + lean.x * .13, toPitch = PITCH - lean.y * .07
    var left = Math.abs(toYaw - yaw) + Math.abs(toPitch - pitch) + Math.abs(lean.gx - lean.x) * .1 + Math.abs(lean.gy - lean.y) * .1
    yaw = near(yaw, toYaw, 4, dt); pitch = near(pitch, toPitch, 4, dt)
    emirates.forEach(function (e) { left += Math.abs(e.goal - e.up); e.up = near(e.up, e.goal, 7, dt); if (Math.abs(e.goal - e.up) < .002) e.up = e.goal })
    camera(); draw(); onframe()
    if (!still && seen && left > .0015) raf = requestAnimationFrame(tick)
    else last = 0
  }
  function wake() { if (!raf && seen && cell) raf = requestAnimationFrame(tick) }

  return {
    // w, h: canvas size; box: where the map sits in it
    size: function (w, h, box) {
      dpr = Math.min(2, window.devicePixelRatio || 1); W = w; H = h; cell = box
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px'
      camera(); draw(); wake()
    },
    go: function (name) {
      if (name === current) return
      current = name
      goalYaw = YAW - (cities[name][0] - 300) * .0009
      emirates.forEach(function (e) { e.goal = e.key === cities[name][2] ? 1 : 0 })
      wake()
    },
    lean: function (x, y) { lean.gx = x; lean.gy = y; wake() },
    at: function (name) { // where a city is now, on top of its emirate
      var c = cities[name], e = emirates.filter(function (e) { return e.key === c[2] })[0]
      return project(c[0] - 300, c[1] - 230, BASE + e.rise * e.up)
    },
    visible: function (v) { seen = v; if (v) wake(); else { cancelAnimationFrame(raf); raf = 0; last = 0 } }
  }
}
