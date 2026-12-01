// Stand-in drawings for Art and research: the index, a little library in a
// shoebox. A card catalogue, its drawers and index cards, books with library
// pockets, picture frames with typed museum labels, a picture light, a bench
// and a sign. Nothing here should survive: each one is replaced by her own
// drawing (see the README for the file names).
import { PALETTE as P, rng, canvas, cardCanvas } from './paper.js'
import { marker, write, fibres, HAND } from './placeholders.js'
import { puff, oval, curve, darker, lighter, heartShape, starShape } from './soft.js'

export const TYPE = '"Courier New", Courier, monospace'
const INK = '#2a2a36' // typewriter ribbon
const PENCIL = '#9a958a' // her words still to come
const OAK = '#b5814c'
const BRASS = '#c9a23f'
const CARD = '#fbf6e8'
const TODO = /^TODO:\s*/
const words = (s) => String(s ?? '').replace(TODO, '')
const pending = (s) => TODO.test(String(s ?? ''))

// typed text: one line, shrunk to fit `max` wide; her words still to come in grey
function typed(ctx, str, x, y, { size = 26, max = 1e4, align = 'left', weight = 700, color = INK, spacing = 0 } = {}) {
  const s = words(str)
  if (!s) return
  ctx.save()
  ctx.fillStyle = pending(str) ? PENCIL : color
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`
  for (; size > 10; size -= 1) {
    ctx.font = `${weight} ${size}px ${TYPE}`
    if (ctx.measureText(s).width <= max) break
  }
  ctx.fillText(s, x, y)
  ctx.restore()
}

// typed text that wraps onto as many lines as it needs (up to `lines`)
function typedLines(ctx, str, x, y, { size = 24, max = 400, lines = 3, gap = 1.25, ...o } = {}) {
  const s = words(str)
  ctx.font = `700 ${size}px ${TYPE}`
  const rows = ['']
  for (const word of s.split(' ')) {
    const test = (rows.at(-1) + ' ' + word).trim()
    if (ctx.measureText(test).width > max && rows.at(-1)) rows.push(word)
    else rows[rows.length - 1] = test
  }
  rows.slice(0, lines).forEach((row, i) => typed(ctx, (pending(str) ? 'TODO: ' : '') + row, x, y + i * size * gap, { size, max, ...o }))
}

// wood: a fill with its grain running along `dir` ('x' or 'y')
function wood(ctx, x, y, w, h, base, seed, dir = 'x') {
  const r = rng(seed * 17 + 5)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  ctx.fillStyle = base
  ctx.fillRect(x, y, w, h)
  const long = dir === 'x' ? w : h
  const across = dir === 'x' ? h : w
  for (let i = 0; i < across / 5; i++) {
    const at = r() * across
    ctx.strokeStyle = r() < 0.6 ? `rgba(80, 45, 15, ${0.08 + r() * 0.12})` : `rgba(255, 230, 190, ${0.06 + r() * 0.08})`
    ctx.lineWidth = 0.8 + r() * 1.6
    ctx.beginPath()
    const amp = 2 + r() * 5
    const freq = 0.004 + r() * 0.01
    const ph = r() * 6
    for (let t = 0; t <= long; t += 12) {
      const off = at + Math.sin(t * freq + ph) * amp
      const px = dir === 'x' ? x + t : x + off
      const py = dir === 'x' ? y + off : y + t
      if (t === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()
  }
  ctx.restore()
}

function brassPull(ctx, cx, cy, w) {
  ctx.save()
  ctx.beginPath()
  ctx.ellipse(cx, cy, w / 2, w * 0.3, 0, 0, Math.PI)
  const g = ctx.createLinearGradient(cx, cy - 4, cx, cy + w * 0.3)
  g.addColorStop(0, '#f1d78a')
  g.addColorStop(1, '#8a6a1e')
  ctx.fillStyle = g
  ctx.fill()
  ctx.strokeStyle = P.navy
  ctx.lineWidth = 3.5
  ctx.stroke()
  ctx.restore()
}

// the brass frame a drawer's label slides into, with its typed card
function labelHolder(ctx, cx, cy, w, h, text) {
  ctx.save()
  ctx.fillStyle = BRASS
  ctx.strokeStyle = P.navy
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 4)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = CARD
  ctx.fillRect(cx - w / 2 + 7, cy - h / 2 + 6, w - 14, h - 12)
  ctx.restore()
  typed(ctx, text, cx, cy + 1, { size: Math.round(h * 0.44), max: w - 22, align: 'center', spacing: 1 })
}

// ---------------------------------------------------------------- the card catalogue

// Where the drawers are on the catalogue's sheet (fractions of its width from
// the left and its height from the top). The room puts the drawers that open
// exactly over these.
export const CATALOGUE = { w: 900, h: 1180, cols: 3, rows: 4, x0: 78, x1: 822, y0: 118, y1: 962, gap: 12 }
export function drawerSlot(col, row) {
  const C = CATALOGUE
  const dw = (C.x1 - C.x0 - C.gap * (C.cols - 1)) / C.cols
  const dh = (C.y1 - C.y0 - C.gap * (C.rows - 1)) / C.rows
  const x = C.x0 + col * (dw + C.gap)
  const y = C.y0 + row * (dh + C.gap)
  return { x: x / C.w, y: y / C.h, w: dw / C.w, h: dh / C.h }
}

// one drawer's face: oak, a label in a brass frame, a brass pull
function drawerFace(ctx, x, y, w, h, label, seed) {
  wood(ctx, x, y, w, h, lighter(OAK, 0.08), seed, 'x')
  ctx.save()
  ctx.strokeStyle = 'rgba(70, 40, 12, 0.35)'
  ctx.lineWidth = 3
  ctx.strokeRect(x + 9, y + 9, w - 18, h - 18)
  ctx.restore()
  labelHolder(ctx, x + w / 2, y + h * 0.34, w * 0.5, h * 0.24, label)
  brassPull(ctx, x + w / 2, y + h * 0.66, w * 0.2)
  marker(ctx, seed, { width: 5, wobble: 1.1 }).rect(x, y, w, h, null)
}

// `open`: the drawers that slide out ({ col, row }); they are left as dark
// slots here, because their fronts are separate pieces that move
export function catalogue(seed = 1, { open = [], labels = [] } = {}) {
  const C = CATALOGUE
  const c = canvas(C.w, C.h)
  const ctx = c.getContext('2d')
  const m = marker(ctx, seed, { width: 7, wobble: 1.6 })
  // legs and the rail between them
  for (const x of [118, 782]) {
    const leg = [[x - 30, 1030], [x + 30, 1030], [x + 18, 1168], [x - 18, 1168]]
    ctx.save()
    ctx.beginPath()
    leg.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)))
    ctx.closePath()
    ctx.clip()
    wood(ctx, x - 32, 1028, 64, 142, darker(OAK, 0.12), seed + 3, 'y')
    ctx.restore()
    m.shape(leg, null)
  }
  wood(ctx, 140, 1088, 620, 26, darker(OAK, 0.18), seed + 4, 'x')
  m.rect(140, 1088, 620, 26, null, { width: 5 })
  // the body, the plinth and the top board
  wood(ctx, 46, 92, 808, 940, OAK, seed, 'y')
  m.rect(46, 92, 808, 940, null)
  wood(ctx, 30, 990, 840, 44, darker(OAK, 0.1), seed + 5, 'x')
  m.rect(30, 990, 840, 44, null)
  wood(ctx, 16, 30, 868, 66, darker(OAK, 0.06), seed + 6, 'x')
  m.rect(16, 30, 868, 66, null)
  // the drawers
  const alphabet = ['A – B', 'C – D', 'E – F', 'G – H', 'I – K', 'L – M', 'N – O', 'P – R', 'S – T', 'U – W', 'X – Z', 'MISC.']
  let k = 0
  for (let row = 0; row < C.rows; row++)
    for (let col = 0; col < C.cols; col++) {
      const s = drawerSlot(col, row)
      const x = s.x * C.w
      const y = s.y * C.h
      const w = s.w * C.w
      const h = s.h * C.h
      if (open.some((d) => d.col === col && d.row === row)) {
        // where a drawer slides out from: dark inside, the light catching its top edge
        ctx.fillStyle = '#2a1a0e'
        ctx.fillRect(x, y, w, h)
        const g = ctx.createLinearGradient(0, y, 0, y + h)
        g.addColorStop(0, 'rgba(255, 220, 170, 0.18)')
        g.addColorStop(0.3, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = g
        ctx.fillRect(x, y, w, h)
        m.rect(x, y, w, h, null, { width: 5 })
      } else drawerFace(ctx, x, y, w, h, labels[k] ?? alphabet[k % alphabet.length], seed + k)
      k++
    }
  fibres(ctx)
  return c
}

// a drawer that slides out: its face, the same size as its slot
export function drawerFront(label, seed = 1) {
  const s = drawerSlot(0, 0)
  const w = Math.round(s.w * CATALOGUE.w)
  const h = Math.round(s.h * CATALOGUE.h)
  const c = canvas(w + 8, h + 8)
  drawerFace(c.getContext('2d'), 4, 4, w, h, label, seed)
  fibres(c.getContext('2d'))
  return c
}

// ---------------------------------------------------------------- index cards

function ruled(ctx, w, h, top) {
  ctx.fillStyle = CARD
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = 'rgba(205, 70, 70, 0.75)'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(0, top)
  ctx.lineTo(w, top)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(110, 150, 210, 0.45)'
  ctx.lineWidth = 1.5
  for (let y = top + 40; y < h - 8; y += 40) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }
}

// An index card for an exhibition or a talk, typed up: what it was, where and when.
export function indexCard(entry, n = 1, seed = 1) {
  const w = 640
  const h = 384
  const c = canvas(w, h)
  const ctx = c.getContext('2d')
  ruled(ctx, w, h, 74)
  const code = { exhibition: 'EXH', talk: 'TLK' }[entry.kind] || 'IDX'
  typed(ctx, `${code} ${String(n).padStart(2, '0')}`, 26, 40, { size: 24, color: '#b0352f' })
  typed(ctx, words(entry.when) ? entry.when : '', w - 26, 40, { size: 22, align: 'right' })
  typedLines(ctx, entry.title, 30, 100, { size: 32, max: w - 60, lines: 2, gap: 1.22 })
  typed(ctx, entry.where, 30, 236, { size: 24, max: w - 60 })
  typed(ctx, entry.what, 30, 276, { size: 22, max: w - 60 })
  // the hole for the catalogue's rod
  ctx.save()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.beginPath()
  ctx.arc(w / 2, h - 30, 13, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  ctx.strokeStyle = 'rgba(120, 100, 70, 0.5)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(w / 2, h - 30, 13, 0, Math.PI * 2)
  ctx.stroke()
  fibres(ctx)
  marker(ctx, seed, { width: 4, wobble: 0.8, color: '#5a5048' }).rect(3, 3, w - 6, h - 6, null)
  return c
}

// the back of an index card: stamped DUE, more than once
export function cardBack(seed = 1) {
  const w = 640
  const h = 384
  const c = canvas(w, h)
  const ctx = c.getContext('2d')
  ctx.fillStyle = CARD
  ctx.fillRect(0, 0, w, h)
  const r = rng(seed * 7 + 2)
  const stamps = [[180, 130, -0.14, '#7a3fa0'], [430, 220, 0.1, '#c3423a'], [250, 290, -0.05, '#24356f']]
  for (const [x, y, a, ink] of stamps) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a)
    ctx.strokeStyle = ctx.fillStyle = ink
    ctx.globalAlpha = 0.8
    ctx.lineWidth = 5
    ctx.strokeRect(-110, -38, 220, 76)
    ctx.font = `700 34px ${TYPE}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(`DUE ${['MAR', 'JUN', 'NOV'][Math.floor(r() * 3)]} ${10 + Math.floor(r() * 18)}`, 0, 2)
    ctx.restore()
  }
  ctx.save()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.beginPath()
  ctx.arc(w / 2, h - 30, 13, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  fibres(ctx)
  marker(ctx, seed, { width: 4, wobble: 0.8, color: '#5a5048' }).rect(3, 3, w - 6, h - 6, null)
  return c
}

// ---------------------------------------------------------------- books and library pockets

const CLOTH = ['#2f5a44', '#7a2b35', '#2b3d6e', '#8a5a2b']

// A publication: a cloth-bound book, face out, its title on a label. Its
// library pocket is a separate piece, stuck on the lower half of the cover.
export function book(entry, n = 0, seed = 1) {
  const w = 380
  const h = 520
  const c = canvas(w, h)
  const ctx = c.getContext('2d')
  const cloth = CLOTH[n % CLOTH.length]
  const m = marker(ctx, seed, { width: 6, wobble: 1.2 })
  const cover = [[14, 10], [w - 10, 14], [w - 14, h - 10], [12, h - 12]]
  m.shape(cover, cloth, { stroke: false })
  ctx.save()
  ctx.beginPath()
  cover.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  ctx.clip()
  // the spine's hinge, and the cloth's weave
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)'
  ctx.fillRect(12, 0, 34, h)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)'
  ctx.lineWidth = 1
  for (let y = 0; y < h; y += 5) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }
  ctx.restore()
  // a gold rule round the cover, and the title on its label
  ctx.strokeStyle = 'rgba(232, 200, 110, 0.75)'
  ctx.lineWidth = 3
  ctx.strokeRect(60, 34, w - 96, h - 70)
  ctx.fillStyle = CARD
  ctx.fillRect(84, 66, w - 144, 150)
  ctx.strokeStyle = 'rgba(232, 200, 110, 0.9)'
  ctx.strokeRect(84, 66, w - 144, 150)
  typedLines(ctx, entry.title, 98, 104, { size: 24, max: w - 172, lines: 3, gap: 1.2 })
  m.shape(cover, null)
  fibres(ctx)
  return c
}

// the manila pocket glued on a book's cover, with its DATE DUE grid
export function pocket(label = 'DATE DUE', seed = 1) {
  const w = 300
  const h = 250
  const c = canvas(w, h)
  const ctx = c.getContext('2d')
  const m = marker(ctx, seed, { width: 5, wobble: 1 })
  // the curve cut in its top edge, for a thumb
  const shape = [[8, 22], [100, 22], [120, 44], [150, 52], [180, 44], [200, 22], [w - 8, 22], [w - 8, h - 8], [8, h - 8]]
  m.shape(shape, P.manila, { stroke: false })
  ctx.save()
  ctx.beginPath()
  shape.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  ctx.clip()
  typed(ctx, label, w / 2, 86, { size: 26, align: 'center', color: '#6b4a1e', spacing: 3 })
  ctx.strokeStyle = 'rgba(107, 74, 30, 0.6)'
  ctx.lineWidth = 2
  for (let y = 110; y < h; y += 32) {
    ctx.beginPath()
    ctx.moveTo(18, y)
    ctx.lineTo(w - 18, y)
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.moveTo(w / 2, 110)
  ctx.lineTo(w / 2, h)
  ctx.stroke()
  ctx.restore()
  m.shape(shape, null)
  fibres(ctx)
  return c
}

// the card that lives in the pocket: what the publication is, and when it went out
export function pocketCard(entry, seed = 1) {
  const w = 300
  const h = 460
  const c = canvas(w, h)
  const ctx = c.getContext('2d')
  ruled(ctx, w, h, 66)
  typed(ctx, 'PUBLICATION', w / 2, 36, { size: 24, align: 'center', color: '#b0352f', spacing: 2 })
  typedLines(ctx, entry.title, 18, 92, { size: 22, max: w - 36, lines: 3, gap: 1.75 })
  typedLines(ctx, entry.where, 18, 238, { size: 18, max: w - 36, lines: 2, gap: 2.2 })
  typed(ctx, entry.when, 18, 318, { size: 18, max: w - 36 })
  // a couple of purple date stamps, from the people who read it
  const r = rng(seed * 13 + 1)
  ctx.save()
  ctx.fillStyle = 'rgba(110, 60, 150, 0.75)'
  ctx.font = `700 22px ${TYPE}`
  for (let i = 0; i < 2; i++) ctx.fillText(`${8 + Math.floor(r() * 20)} ${['JAN', 'APR', 'SEP', 'OCT'][Math.floor(r() * 4)]}`, 20 + i * 130, 396)
  ctx.restore()
  fibres(ctx)
  marker(ctx, seed, { width: 4, wobble: 0.8, color: '#5a5048' }).rect(3, 3, w - 6, h - 6, null)
  return c
}

// ---------------------------------------------------------------- frames and labels

// A picture frame with its middle cut right out (the work hangs behind the
// hole). `portrait`: taller than wide. Styles: gold, black, oak, white (a mat).
export function frame(style = 'gold', portrait = false, seed = 1) {
  const w = portrait ? 480 : 600
  const h = portrait ? 600 : 480
  const c = canvas(w, h)
  const ctx = c.getContext('2d')
  const m = marker(ctx, seed, { width: 6, wobble: 1.1 })
  const border = style === 'white' ? 46 : style === 'gold' ? 64 : 42
  const mat = style === 'white' ? 54 : style === 'gold' ? 22 : 0
  const outer = [[6, 6], [w - 6, 6], [w - 6, h - 6], [6, h - 6]]
  const fill = { gold: '#d4a53c', black: '#25232b', oak: OAK, white: '#f6f2ea' }[style]
  m.shape(outer, fill, { stroke: false })
  if (style === 'oak') wood(ctx, 6, 6, w - 12, h - 12, OAK, seed, 'x')
  // the bevel: light on the top and left, shade on the bottom and right
  const b = border
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)'
  ctx.beginPath()
  ctx.moveTo(6, 6)
  ctx.lineTo(w - 6, 6)
  ctx.lineTo(w - b, b)
  ctx.lineTo(b, b)
  ctx.lineTo(b, h - b)
  ctx.lineTo(6, h - 6)
  ctx.fill()
  ctx.fillStyle = 'rgba(40, 20, 0, 0.22)'
  ctx.beginPath()
  ctx.moveTo(w - 6, 6)
  ctx.lineTo(w - 6, h - 6)
  ctx.lineTo(6, h - 6)
  ctx.lineTo(b, h - b)
  ctx.lineTo(w - b, h - b)
  ctx.lineTo(w - b, b)
  ctx.fill()
  if (style === 'gold') {
    // ornament: beads along the moulding, a flourish in each corner
    ctx.fillStyle = 'rgba(255, 236, 170, 0.8)'
    for (let x = 30; x < w - 20; x += 22) for (const y of [20, h - 20]) ctx.beginPath(), ctx.arc(x, y, 4, 0, Math.PI * 2), ctx.fill()
    for (let y = 40; y < h - 30; y += 22) for (const x of [20, w - 20]) ctx.beginPath(), ctx.arc(x, y, 4, 0, Math.PI * 2), ctx.fill()
    for (const [x, y] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]])
      puff(ctx, starShape(x, y, 16), '#f2d27a', { line: darker('#d4a53c', 0.4), width: 2.5, fuzz: 0, glow: 0.6 })
  }
  if (style === 'black') {
    ctx.strokeStyle = 'rgba(214, 178, 92, 0.85)'
    ctx.lineWidth = 4
    ctx.strokeRect(b - 6, b - 6, w - 2 * b + 12, h - 2 * b + 12)
  }
  // the mat, cream card with a bevelled opening
  if (mat) {
    ctx.fillStyle = style === 'gold' ? '#f1e6cc' : '#fbf8f0'
    ctx.fillRect(b, b, w - 2 * b, h - 2 * b)
    ctx.strokeStyle = 'rgba(120, 100, 70, 0.4)'
    ctx.lineWidth = 3
    ctx.strokeRect(b + mat - 4, b + mat - 4, w - 2 * (b + mat) + 8, h - 2 * (b + mat) + 8)
  }
  fibres(ctx)
  m.shape(outer, null)
  const inset = b + mat
  m.hole([[inset, inset], [w - inset, inset], [w - inset, h - inset], [inset, h - inset]])
  return c
}

// Stand-in works, until her photos are in: four little pieces in marker and
// highlighter, different each time (a landscape, a portrait, shapes, flowers).
export function standInWork(n = 0, seed = 1, portrait = false) {
  const w = portrait ? 400 : 512
  const h = portrait ? 512 : 400
  const c = cardCanvas(w, h)
  const ctx = c.getContext('2d')
  const r = rng(seed * 31 + n)
  ctx.fillStyle = '#f6efdf'
  ctx.fillRect(0, 0, w, h)
  const m = marker(ctx, seed + n, { width: 6, wobble: 1.6 })
  const kind = n % 4
  if (kind === 0) {
    // hills under a big sun
    ctx.fillStyle = '#bfe3f7'
    ctx.fillRect(0, 0, w, h * 0.62)
    m.blob(w * 0.72, h * 0.26, 46, 46, '#f7d36d')
    m.shape([[0, h * 0.62], [w * 0.3, h * 0.4], [w * 0.55, h * 0.6], [w * 0.8, h * 0.42], [w, h * 0.58], [w, h], [0, h]], '#8fcf8a')
    m.shape([[0, h * 0.8], [w * 0.4, h * 0.64], [w, h * 0.82], [w, h], [0, h]], '#5fae6e')
    m.line([[w * 0.2, h * 0.86], [w * 0.2, h * 0.7]], { width: 5 })
    m.blob(w * 0.2, h * 0.66, 18, 18, '#ff7fa6')
  } else if (kind === 1) {
    // a face in profile, periwinkle hair
    ctx.fillStyle = '#f8cbd8'
    ctx.fillRect(0, 0, w, h)
    m.blob(w * 0.5, h * 0.5, w * 0.24, h * 0.3, '#e9b38f')
    m.shape([[w * 0.26, h * 0.42], [w * 0.36, h * 0.16], [w * 0.62, h * 0.12], [w * 0.78, h * 0.32], [w * 0.8, h * 0.8], [w * 0.66, h * 0.6], [w * 0.62, h * 0.28], [w * 0.4, h * 0.3]], P.periwinkle)
    m.blob(w * 0.44, h * 0.48, 7, 9, P.navy)
    m.line([[w * 0.4, h * 0.64], [w * 0.47, h * 0.66]], { width: 4 })
  } else if (kind === 2) {
    // shapes, cut and stuck down
    const inks = ['#ff5aa8', '#58c8ff', '#f2c75c', '#62f28a', P.periwinkle, '#ffa23d']
    for (let i = 0; i < 9; i++) {
      const x = 40 + r() * (w - 80)
      const y = 40 + r() * (h - 80)
      const s = 26 + r() * 46
      const ink = inks[i % inks.length]
      if (i % 3 === 0) m.blob(x, y, s, s, ink)
      else if (i % 3 === 1) m.shape([[x, y - s], [x + s, y + s * 0.8], [x - s, y + s * 0.8]], ink)
      else m.rect(x - s, y - s * 0.6, s * 2, s * 1.2, ink)
    }
  } else {
    // flowers in a jug
    ctx.fillStyle = '#e8e2f6'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 5; i++) {
      const x = w * (0.3 + i * 0.1)
      const top = h * (0.18 + r() * 0.16)
      m.line([[w * 0.5, h * 0.62], [x, top]], { width: 4, color: '#2f7b5c' })
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2
        m.blob(x + Math.cos(a) * 16, top + Math.sin(a) * 16, 12, 12, ['#ff7fa6', '#f7d36d', '#ffffff'][i % 3])
      }
      m.blob(x, top, 8, 8, '#ffa23d')
    }
    m.shape([[w * 0.36, h * 0.6], [w * 0.64, h * 0.6], [w * 0.6, h * 0.94], [w * 0.4, h * 0.94]], '#58c8ff')
  }
  fibres(ctx)
  return c
}

// a typed museum label: the work's title and year, what it is made of, its size
export function museumLabel(entry, seed = 1) {
  const w = 380
  const h = 170
  const c = canvas(w, h)
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#fffdf8'
  ctx.fillRect(4, 4, w - 8, h - 8)
  const title = words(entry.title)
  const year = words(entry.when)
  typed(ctx, year ? `${title}, ${year}` : title, 22, 44, { size: 26, max: w - 44, color: pending(entry.title) ? PENCIL : INK })
  typed(ctx, entry.medium, 22, 92, { size: 20, max: w - 44, weight: 400 })
  typed(ctx, entry.size, 22, 128, { size: 20, max: w - 44, weight: 400 })
  fibres(ctx)
  marker(ctx, seed, { width: 3, wobble: 0.6, color: '#8c8478' }).rect(4, 4, w - 8, h - 8, null)
  return c
}

// the brass light that hangs over a frame
export function pictureLight(seed = 1) {
  const c = canvas(340, 150)
  const ctx = c.getContext('2d')
  const m = marker(ctx, seed, { width: 5, wobble: 1 })
  m.line([[170, 140], [170, 96]], { width: 7 })
  m.blob(170, 140, 16, 9, BRASS)
  m.shape([[40, 34], [300, 34], [322, 84], [18, 84]], BRASS)
  ctx.fillStyle = 'rgba(255, 244, 200, 0.75)'
  ctx.fillRect(34, 78, 272, 8)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
  ctx.fillRect(60, 42, 220, 7)
  return c
}

// a little gallery bench, padded
export function bench(seed = 1) {
  const c = canvas(700, 300)
  const ctx = c.getContext('2d')
  const m = marker(ctx, seed, { width: 6, wobble: 1.3 })
  for (const x of [90, 610]) m.shape([[x - 16, 130], [x + 16, 130], [x + 12, 290], [x - 12, 290]], darker(OAK, 0.2))
  m.rect(60, 150, 580, 18, darker(OAK, 0.1))
  puff(ctx, curve([[40, 120], [660, 120], [676, 150], [660, 168], [40, 168], [24, 150]]), '#2f5a44', { line: P.navy, width: 5, glow: 0.4, fuzz: 0.6, seed })
  fibres(ctx)
  return c
}

// QUIET PLEASE, on an enamel sign
export function quietSign(text = 'quiet please', seed = 1) {
  const c = canvas(420, 150)
  const ctx = c.getContext('2d')
  const m = marker(ctx, seed, { width: 5, wobble: 1 })
  m.shape([[10, 14], [410, 10], [412, 138], [8, 140]], '#1f4a3a')
  ctx.strokeStyle = 'rgba(240, 228, 196, 0.8)'
  ctx.lineWidth = 3
  ctx.strokeRect(24, 24, 372, 102)
  typed(ctx, text.toUpperCase(), 210, 76, { size: 40, max: 340, align: 'center', color: '#f0e4c4', spacing: 4 })
  fibres(ctx)
  return c
}

// ---------------------------------------------------------------- the rest of the reading room

// a tall plant in a terracotta pot, big split leaves
export function plant(seed = 1) {
  const c = canvas(420, 760)
  const ctx = c.getContext('2d')
  const r = rng(seed * 11 + 3)
  const line = { line: P.navy, width: 4.5, seed }
  const leaf = (x, y, len, a, colour) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a)
    ctx.strokeStyle = '#3d6b3a'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -len * 0.45)
    ctx.stroke()
    puff(ctx, curve([[0, -len * 0.4], [len * 0.36, -len * 0.62], [len * 0.3, -len * 0.98], [0, -len * 1.08], [-len * 0.3, -len * 0.98], [-len * 0.36, -len * 0.62]]), colour, { ...line, glow: 0.35, fuzz: 0.3 })
    // the splits a monstera leaf has
    ctx.strokeStyle = '#f3ead3'
    ctx.lineWidth = 5
    for (const k of [0.6, 0.78]) {
      ctx.beginPath()
      ctx.moveTo(len * 0.3, -len * k)
      ctx.lineTo(len * 0.08, -len * (k + 0.04))
      ctx.moveTo(-len * 0.3, -len * k)
      ctx.lineTo(-len * 0.08, -len * (k + 0.04))
      ctx.stroke()
    }
    ctx.strokeStyle = 'rgba(30, 60, 30, 0.5)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(0, -len * 0.42)
    ctx.lineTo(0, -len * 1.02)
    ctx.stroke()
    ctx.restore()
  }
  const greens = ['#5d9b5a', '#4f8a4d', '#6aab64', '#457d44']
  const leaves = [[-0.75, 250], [-0.4, 300], [-0.05, 330], [0.35, 300], [0.7, 240], [-0.95, 180], [0.95, 170]]
  leaves.forEach(([a, len], i) => leaf(210 + (r() - 0.5) * 20, 560, len, a + (r() - 0.5) * 0.12, greens[i % greens.length]))
  // the pot
  puff(ctx, curve([[118, 560], [302, 560], [284, 744], [136, 744]]), '#c8693f', { ...line, glow: 0.4, fuzz: 0.4 })
  puff(ctx, curve([[104, 532], [316, 532], [316, 574], [104, 574]]), '#d47a4c', { ...line, glow: 0.45, fuzz: 0.4 })
  fibres(ctx)
  return c
}

// a little round side table
export function sideTable(seed = 1) {
  const c = canvas(420, 460)
  const ctx = c.getContext('2d')
  const m = marker(ctx, seed, { width: 6, wobble: 1.2 })
  for (const x of [110, 310]) {
    const leg = [[x - 14, 90], [x + 14, 90], [x + 10, 452], [x - 10, 452]]
    m.shape(leg, darker(OAK, 0.18))
  }
  wood(ctx, 70, 92, 280, 74, OAK, seed + 2, 'x')
  m.rect(70, 92, 280, 74, null)
  brassPull(ctx, 210, 128, 46)
  ctx.save()
  ctx.beginPath()
  ctx.ellipse(210, 70, 196, 40, 0, 0, Math.PI * 2)
  ctx.clip()
  wood(ctx, 10, 28, 400, 86, lighter(OAK, 0.06), seed + 3, 'x')
  ctx.restore()
  m.blob(210, 70, 196, 40, null)
  m.line([[110, 360], [310, 360]], { width: 5 })
  fibres(ctx)
  return c
}

// a banker's lamp: green glass shade, brass stand
export function bankerLamp(seed = 1) {
  const c = canvas(360, 340)
  const ctx = c.getContext('2d')
  const line = { line: P.navy, width: 4.5, seed }
  puff(ctx, curve([[110, 316], [250, 316], [262, 334], [98, 334]]), BRASS, { ...line, glow: 0.6, fuzz: 0 })
  ctx.strokeStyle = P.navy
  ctx.lineWidth = 12
  ctx.beginPath()
  ctx.moveTo(180, 318)
  ctx.lineTo(180, 150)
  ctx.stroke()
  ctx.strokeStyle = BRASS
  ctx.lineWidth = 7
  ctx.stroke()
  puff(ctx, curve([[40, 150], [80, 64], [280, 64], [320, 150], [300, 162], [60, 162]]), '#1f7a4c', { ...line, glow: 0.65, shade: 0.35, fuzz: 0 })
  ctx.fillStyle = 'rgba(255, 246, 200, 0.85)'
  ctx.fillRect(66, 154, 228, 10)
  // the pull chain
  ctx.strokeStyle = BRASS
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(250, 160)
  ctx.lineTo(250, 230)
  ctx.stroke()
  ctx.fillStyle = BRASS
  ctx.beginPath()
  ctx.arc(250, 236, 7, 0, Math.PI * 2)
  ctx.fill()
  return c
}

// a pile of books lying flat, spines out
export function bookStack(seed = 1) {
  const c = canvas(460, 360)
  const ctx = c.getContext('2d')
  const m = marker(ctx, seed, { width: 5, wobble: 1.1 })
  const r = rng(seed * 5 + 9)
  const cloth = ['#2f5a44', '#7a2b35', '#2b3d6e', '#c99a3e', '#5a3d6b']
  let y = 340
  for (let i = 0; i < 5; i++) {
    const h = 48 + r() * 22
    const w = 300 + r() * 110
    const x = 230 - w / 2 + (r() - 0.5) * 40
    m.rect(x, y - h, w, h, cloth[i % cloth.length])
    ctx.fillStyle = 'rgba(232, 200, 110, 0.85)'
    ctx.fillRect(x + 26, y - h + 10, 6, h - 20)
    ctx.fillRect(x + w - 34, y - h + 10, 6, h - 20)
    ctx.fillStyle = 'rgba(251, 246, 232, 0.9)'
    ctx.fillRect(x + w * 0.35, y - h * 0.68, w * 0.3, h * 0.36)
    y -= h
  }
  fibres(ctx)
  return c
}
