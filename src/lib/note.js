// The sticky note by the shelf (its words are site.note, drawn by pages.js).
//  - it sticks on a patch of wall that covers no box: under the index card if
//    there is room, else in another corner, a size smaller if need be
//  - peeling it off keeps it off for this visitor until its words change
import { site } from '../data/projects.js'
import { sound } from './sound.js'

const KEY = 'note-peeled'
const GAP = 12 // px of wall between the note and her name, the index card or the switches
const TILT = 8 // px its tilt and shadow reach past its box

// the patches of wall to try, in order: [where, size]
const TRIES = [
  ['card', 1],
  ['card', 0.86],
  ['corner', 1],
  ['corner', 0.86],
  ['name', 1],
  ['name', 0.86],
  ['switches', 1],
  ['switches', 0.86],
  ['card', 0.75],
  ['corner', 0.75],
  ['name', 0.75],
  ['switches', 0.75],
]

export function stickyNote({ reduced }) {
  const note = document.querySelector('.sticky-note')
  const button = note?.querySelector('.sticky-peel')
  const none = { fit() {} }
  if (!button) return none
  const words = site.note.text
  try {
    if (localStorage.getItem(KEY) === words) {
      note.remove()
      return none
    }
  } catch {}
  button.hidden = false

  button.addEventListener('click', () => {
    if (note.classList.contains('is-peeling')) return
    try {
      localStorage.setItem(KEY, words)
    } catch {}
    sound.play('paper')
    // the × goes with the note, so focus moves on to the next thing along: the index card
    const hadFocus = note.contains(document.activeElement)
    const gone = () => {
      if (!note.isConnected) return
      note.remove()
      if (hadFocus) document.querySelector('.index-card')?.focus({ preventScroll: true })
    }
    if (reduced()) return gone()
    note.classList.add('is-peeling')
    note.querySelector('.sticky-pad').addEventListener('animationend', gone, { once: true })
    setTimeout(gone, 1600) // in case the animation never runs
  })

  // Find it a place, given where the boxes are on screen (with the shelf at
  // rest). Cheap to call often: it only looks again when the window changes
  // size, so it stays put while a box is lifted under the pointer.
  let seen = ''
  function fit(boxes) {
    if (!boxes.length || !note.isConnected || note.classList.contains('is-peeling')) return
    const W = innerWidth
    const H = innerHeight
    const key = `${W}x${H}`
    if (key === seen) return
    seen = key
    const w = note.offsetWidth
    const h = note.offsetHeight
    const rect = (selector) => document.querySelector(selector)?.getBoundingClientRect()
    const card = rect('.index-card')
    const name = rect('.masthead h1')
    const switches = rect('.switches')
    const chrome = [card, name, switches].filter(Boolean).map((r) => ({ x0: r.left, y0: r.top, x1: r.right, y1: r.bottom }))
    const at = {
      card: (s) => [W - 26 - w * s, (card?.bottom ?? 0) + GAP],
      corner: (s) => [W - 18 - w * s, H - 18 - h * s],
      name: (s) => [20, (name?.bottom ?? 0) + GAP],
      switches: (s) => [18, (switches?.top ?? H) - GAP - h * s],
    }
    const overlap = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0))
    let best = null
    for (const [where, s] of TRIES) {
      const [x, y] = at[where](s)
      const r = { x0: x - TILT, y0: y - TILT, x1: x + w * s + TILT, y1: y + h * s + TILT }
      // off the screen, or on her name, the index card or the switches, is no good at all
      const out = r.x0 < 0 || r.y0 < 0 || r.x1 > W || r.y1 > H || chrome.some((c) => overlap(r, c) > 0)
      const cover = (out ? 1e9 : 0) + boxes.reduce((sum, b) => sum + overlap(r, b), 0)
      if (!best || cover < best.cover) best = { x, y, s, cover }
      if (cover === 0) break
    }
    note.style.left = `${Math.round(best.x)}px`
    note.style.top = `${Math.round(best.y)}px`
    note.style.right = 'auto'
    note.style.scale = String(best.s)
  }

  return { fit }
}
