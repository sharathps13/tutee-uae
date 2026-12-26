/* The light that runs round the red button in the top bar. site-nav.js starts this file as a worker,
   so the drawing never competes with scrolling. Same drawing as on finlandtutee.netlify.app.

   StarBorder is a vanilla port of the React Bits component
   https://github.com/DavidHDev/react-bits
   MIT + Commons Clause License Condition v1.0
   Copyright (c) 2026 David Haz

   Permission is hereby granted, free of charge, to any person obtaining a copy
   of this software and associated documentation files (the "Software"), to
   deal in the Software without restriction, including without limitation the
   rights to use, copy, modify, merge, publish, and distribute the Software as
   part of an application, website, or product, subject to the following
   conditions: The above copyright notice and this permission notice shall be
   included in all copies or substantial portions of the Software.
   Commons Clause: you may use this Software, including for any commercial
   purpose, so long as you do not sell, sublicense, or redistribute the
   components themselves — whether alone, in a bundle, or as a ported version.
   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND. */
'use strict'
var PAD = 48, LAP = 4.5, TH = 1.5
var canvas, ctx, color, w = 0, h = 0, dpr = 1, R = 0, P = 0, phase = 0, extra = 1, next = null, on = false, raf = 0, last = 0

function rgba(a) { return 'rgba(' + color + ',' + a.toFixed(3) + ')' }
function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2 }

// The point at distance s along the edge of the rounded button.
function pointAt(s) {
  var W = w - TH, H = h - TH, a = Math.PI * R / 2, q = Math.PI / 2, side = [W - 2 * R, a, H - 2 * R, a, W - 2 * R, a, H - 2 * R, a]
  s = ((s % P) + P) % P
  for (var i = 0; i < 7 && s > side[i]; i++) s -= side[i]
  var f = side[i] ? s / side[i] : 0, sin = Math.sin(f * q), cos = Math.cos(f * q)
  switch (i) {
    case 0: return [R + f * (W - 2 * R), 0]
    case 1: return [W - R + R * sin, R - R * cos]
    case 2: return [W, R + f * (H - 2 * R)]
    case 3: return [W - R + R * cos, H - R + R * sin]
    case 4: return [W - R - f * (W - 2 * R), H]
    case 5: return [R - R * sin, H - R + R * cos]
    case 6: return [0, H - R - f * (H - 2 * R)]
    default: return [R - R * cos, R - R * sin]
  }
}

function frame(now) {
  var dt = last ? Math.max(0.0005, Math.min(0.05, (now - last) / 1000)) : 1 / 60
  last = now
  if (next) {
    w = next.w; h = next.h; dpr = next.dpr; R = next.r - TH / 2; next = null
    canvas.width = (w + PAD * 2) * dpr; canvas.height = (h + PAD * 2) * dpr
    P = 2 * (w - TH - 2 * R) + 2 * (h - TH - 2 * R) + 2 * Math.PI * R
  }
  if (P) draw(dt)
  if (on) raf = requestAnimationFrame(frame)
}

function draw(dt) {
  phase += P / LAP * dt
  if (extra < 1) { var before = extra; extra = Math.min(1, extra + dt / 0.9); phase += (ease(extra) - ease(before)) * P }
  ctx.setTransform(dpr, 0, 0, dpr, (PAD + TH / 2) * dpr, (PAD + TH / 2) * dpr)
  ctx.clearRect(-PAD, -PAD, w + PAD * 2, h + PAD * 2)
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'
  var len = P * 0.3, steps = Math.max(2, Math.min(40, Math.ceil(len / 5)))
  for (var i = 0; i < steps; i++) {
    var a = pointAt(phase - len * i / steps), b = pointAt(phase - len * (i + 1) / steps), u = 1 - (i + 0.5) / steps, fade = u * u
    ;[[fade * 0.12, 5.6], [fade, TH]].forEach(function (line) {
      ctx.strokeStyle = rgba(line[0]); ctx.lineWidth = line[1]
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke()
    })
  }
  var head = pointAt(phase), rad = 36, g = ctx.createRadialGradient(head[0], head[1], 0, head[0], head[1], rad)
  g.addColorStop(0, rgba(0.24)); g.addColorStop(0.2, rgba(0.1)); g.addColorStop(0.5, rgba(0.024)); g.addColorStop(1, rgba(0))
  ctx.fillStyle = g; ctx.fillRect(head[0] - rad, head[1] - rad, rad * 2, rad * 2)
}

onmessage = function (e) {
  var m = e.data
  if (m.canvas) { canvas = m.canvas; color = m.color; ctx = canvas.getContext('2d') }
  if (m.size) next = m.size
  if (m.lap && extra >= 1) extra = 0
  if ('play' in m && m.play !== on) {
    on = m.play; last = 0
    if (on) raf = requestAnimationFrame(frame); else cancelAnimationFrame(raf)
  }
}
