// HTML for project pages, About and the list view, all from one template.
// It runs in two places: in the browser, for the paper cards over the scene,
// and at build time, to bake list.html so it works with no JavaScript or WebGL.
// Keep it free of browser-only code.
import { site, boxes, projects, about, photos } from '../data/projects.js'
import { sketches, words } from '../data/sketches.js'
import { sets } from '../data/sets.js'
import { stalls, words as market } from '../data/design.js'
import { entries, words as index } from '../data/research.js'

const TODO = /^TODO:\s*/
export const isTodo = (s) => typeof s === 'string' && TODO.test(s)
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

// Finished text prints as written. Text still marked TODO prints in pencil,
// or not at all once site.placeholders is switched off.
function text(s) {
  if (!s) return ''
  if (!isTodo(s)) return esc(s)
  return site.placeholders ? `<span class="todo">${esc(s.replace(TODO, ''))}</span>` : ''
}
// For attributes and <title>: never leak a TODO.
const plain = (s) => (isTodo(s) ? '' : esc(s))

const slot = (what, path, tag = 'p') =>
  site.placeholders ? `<${tag} class="todo slot">${esc(what)} <code>public/${esc(path)}</code></${tag}>` : ''

// One project: pitch, role, tools, clip or build, process images, what she learned.
// `media: false` leaves the clip out (in the arcade it plays in the cabinet screen).
export function renderProject(p, { files = [], base = '', level = 2, media = true } = {}) {
  const has = (f) => !!f && files.includes(f)
  const L = site.labels
  const sub = `h${level + 1}`
  const out = [`<h${level} class="hand title" id="title-${p.id}" tabindex="-1">${text(p.title)}</h${level}>`]

  if (p.credit) out.push(`<p class="credit"><b>${esc(L.credit)}</b> ${text(p.credit)}</p>`)
  const pitch = text(p.pitch)
  if (pitch) out.push(`<p class="pitch">${pitch}</p>`)

  const tools = (p.tools || []).map(text).filter(Boolean).join(', ')
  const facts = [[L.role, text(p.role)], [L.tools, tools]].filter(([, value]) => value)
  if (facts.length)
    out.push(`<dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`)

  if (media) {
    if (has(p.clip)) {
      const poster = has(p.poster) ? ` poster="${base}${esc(p.poster)}"` : ''
      out.push(`<video class="clip" controls playsinline muted loop preload="none"${poster} src="${base}${esc(p.clip)}"></video>`)
    } else if (p.clip && !p.build) out.push(slot(L.clipSlot, p.clip))
  }
  // a playable build or a live sketch can always be opened full size, even
  // when it is already running in its cabinet or window
  if (p.build) out.push(`<p><a class="button hand" href="${esc(p.build)}">${esc(L.play)}</a></p>`)

  const shots = (p.process || [])
    .map((s) =>
      has(s.src)
        ? `<li><a href="${base}${esc(s.src)}"><img src="${base}${esc(s.src)}" alt="${plain(s.alt)}" loading="lazy" decoding="async"></a></li>`
        : slot('', s.src, 'li'),
    )
    .filter(Boolean)
  if (shots.length) out.push(`<${sub} class="hand">${esc(L.process)}</${sub}><ul class="process">${shots.join('')}</ul>`)

  const learned = text(p.learned)
  if (learned) out.push(`<${sub} class="hand">${esc(L.learned)}</${sub}><p>${learned}</p>`)

  const links = (p.links || []).filter((l) => l.href).map((l) => `<a href="${esc(l.href)}">${text(l.label)}</a>`)
  if (links.length) out.push(`<p class="links">${links.join(' ')}</p>`)
  return out.join('\n')
}

// Photography: every image in public/photos, in file-name order. If there are
// none yet, eight stand-ins so the reel can be tried out (unless placeholders
// are switched off, in which case the reel is simply empty).
export function photoList(files = []) {
  const found = files.filter((f) => /^photos\/[^/]+\.(jpe?g|png|webp|avif)$/i.test(f))
  if (found.length)
    return found.map((src) => {
      const id = src.slice('photos/'.length).replace(/\.[^.]+$/, '')
      const words = photos[id] || {}
      const thumb = files.find((f) => f.startsWith(`photos/thumbs/${id}.`)) || src
      return { id, src, thumb, caption: words.caption || '', alt: words.alt || '', real: true }
    })
  if (!site.placeholders) return []
  return Array.from({ length: 8 }, (_, i) => {
    const id = String(i + 1).padStart(2, '0')
    return { id, src: `photos/${id}.jpg`, thumb: null, caption: '', alt: '', real: false }
  })
}

// Is there a page for this address (#/box/id)?
export function itemExists(box, id, files = []) {
  if (projects.some((p) => p.box === box && p.id === id)) return true
  if (box === 'creative-coding') return sketches.some((s) => s.slug === id)
  if (box === 'design') return stalls.some((s) => s.slug === id)
  if (box === 'research') return entries.some((e) => e.slug === id)
  return box === 'photography' && photoList(files).some((p) => p.id === id)
}

// Art and research: one entry from the index (an exhibition, a talk, a
// publication or a work), whatever kind it is. `picture: false` leaves a work's
// photo out (in the room it is already up big, in its frame).
export function renderEntry(e, { files = [], base = '', level = 2, picture = true } = {}) {
  const has = (f) => !!f && files.includes(f)
  const F = index.facts
  const out = [
    `<p class="kind">${esc(index.kinds[e.kind] || '')}</p>`,
    `<h${level} class="hand title" id="title-${esc(e.slug)}" tabindex="-1">${text(e.title)}</h${level}>`,
  ]
  const facts =
    e.kind === 'work'
      ? [[F.medium, e.medium], [F.size, e.size], [F.when, e.when], [F.shown, e.where]]
      : e.kind === 'publication'
        ? [[F.authors, e.authors], [F.where, e.where], [F.when, e.when]]
        : [[F.where, e.where], [F.when, e.when], [F.what, e.what]]
  const shown = facts.map(([k, v]) => [k, text(v)]).filter(([, v]) => v)
  if (shown.length) out.push(`<dl class="facts">${shown.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`)
  if (e.kind === 'work' && picture) {
    if (has(e.image)) out.push(`<figure class="work"><img src="${base}${esc(e.image)}" alt="${plain(e.title)}" loading="lazy" decoding="async"></figure>`)
    else if (e.image) out.push(slot(index.imageSlot, e.image))
  }
  const blurb = text(e.blurb)
  if (blurb) out.push(`<p>${blurb}</p>`)
  if (e.kind === 'publication' && e.pdf) {
    if (has(e.pdf)) out.push(`<p><a class="button hand" href="${base}${esc(e.pdf)}">${esc(index.pdf)}</a></p>`)
    else out.push(slot(index.pdfSlot, e.pdf))
  }
  const shots = (e.images || [])
    .map((s) =>
      has(s.src)
        ? `<li><a href="${base}${esc(s.src)}"><img src="${base}${esc(s.src)}" alt="${plain(s.alt)}" loading="lazy" decoding="async"></a></li>`
        : slot('', s.src, 'li'),
    )
    .filter(Boolean)
  if (shots.length) out.push(`<ul class="process">${shots.join('')}</ul>`)
  const links = (e.links || []).filter((l) => l.href).map((l) => `<a href="${esc(l.href)}">${text(l.label)}</a>`)
  if (links.length) out.push(`<p class="links">${links.join(' ')}</p>`)
  return out.join('\n')
}

// The caption slip for one photograph: which one it is, her words if she
// wrote any, and the way to the ones either side of it.
export function renderPhoto(photo, { list = [], base = '', level = 2, box = 'photography' } = {}) {
  const L = site.labels
  const at = list.indexOf(photo)
  const to = (p) => `#/${box}/${encodeURIComponent(p.id)}`
  const out = [
    `<h${level} class="hand title" id="title-photo" tabindex="-1">${esc(L.photo)} ${at + 1}<span class="of"> / ${list.length}</span></h${level}>`,
  ]
  if (photo.caption) out.push(`<p class="pitch">${text(photo.caption)}</p>`)
  if (photo.alt) out.push(`<p class="sr-only">${esc(photo.alt)}</p>`)
  if (!photo.real) out.push(slot(L.photoSlot, photo.src))
  const turn = []
  if (at > 0) turn.push(`<a class="button hand" rel="prev" href="${to(list[at - 1])}">${esc(L.previous)}</a>`)
  if (at < list.length - 1) turn.push(`<a class="button hand" rel="next" href="${to(list[at + 1])}">${esc(L.next)}</a>`)
  if (turn.length) out.push(`<p class="turn">${turn.join(' ')}</p>`)
  if (photo.real) out.push(`<p><a href="${base}${esc(encodeURI(photo.src))}">${esc(L.fullSize)}</a></p>`)
  return out.join('\n')
}

export function renderAbout({ files = [], base = '', level = 2 } = {}) {
  const has = (f) => !!f && files.includes(f)
  const L = site.labels
  const out = [`<h${level} class="hand title" id="title-about" tabindex="-1">${esc(about.title)}</h${level}>`]
  for (const para of about.bio.map(text).filter(Boolean)) out.push(`<p>${para}</p>`)
  out.push(
    has(about.cv)
      ? `<p><a class="button hand" href="${base}${esc(about.cv)}" download="${esc(site.name)}-CV.pdf">${esc(L.cv)}</a></p>`
      : slot(L.cv, about.cv),
  )
  const contact = about.contact
    .map((c) => {
      const value = c.href ? `<a href="${esc(c.href)}">${text(c.value)}</a>` : text(c.value)
      return value ? `<div><dt>${esc(c.label)}</dt><dd>${value}</dd></div>` : ''
    })
    .filter(Boolean)
  if (contact.length)
    out.push(`<h${level + 1} class="hand">${esc(L.contact)}</h${level + 1}><dl class="facts">${contact.join('')}</dl>`)
  const schools = (about.education || [])
    .map((e) => `<div><dt>${esc(e.school)}</dt><dd>${[e.what, e.when].map(text).filter(Boolean).join(' · ')}</dd></div>`)
  if (schools.length) out.push(`<h${level + 1} class="hand">${esc(L.education || 'Education')}</h${level + 1}><dl class="facts">${schools.join('')}</dl>`)
  return out.join('\n')
}

// The whole list view: every box in shelf order, then About.
export function renderList(files = []) {
  const rooms = boxes
    .filter((b) => b.id !== 'about')
    .map((b) => {
      const head = `<h2 class="hand">${esc(b.label)}</h2>`
      if (!b.built) return `<section class="room unbuilt">${head}<p class="hand note">${esc(site.ui.unbuilt)}</p></section>`
      const inBox = `<p class="see"><a class="hand" href="./#/${b.id}">${esc(site.ui.seeInBox)}</a></p>`
      if (b.id === 'creative-coding') return `<section class="room" id="${b.id}">${head}${renderSets(files)}</section>`
      if (b.id === 'design') return `<section class="room" id="${b.id}">${head}${renderStalls(files)}</section>`
      if (b.id === 'research') return `<section class="room" id="${b.id}">${head}${renderIndex(files)}</section>`
      if (b.id === 'photography') {
        const real = photoList(files).filter((p) => p.real)
        const prints = real.map((p) => {
          const caption = p.caption ? `<figcaption>${text(p.caption)}</figcaption>` : ''
          return `<li><figure><a href="${esc(encodeURI(p.src))}"><img src="${esc(encodeURI(p.thumb))}" alt="${esc(p.alt)}" loading="lazy" decoding="async"></a>${caption}</figure></li>`
        })
        const body = prints.length ? `<ul class="photos">${prints.join('')}</ul>` : slot(site.labels.photoSlot, 'photos/')
        return `<section class="room" id="${b.id}">${head}${body}${inBox}</section>`
      }
      const cards = projects
        .filter((p) => p.box === b.id)
        .map(
          (p) => `<article class="card" id="${p.id}">
${renderProject(p, { files, level: 3 })}
<p class="see"><a class="hand" href="./#/${b.id}/${p.id}">${esc(site.ui.seeInBox)}</a></p>
</article>`,
        )
      return `<section class="room" id="${b.id}">${head}${cards.join('\n')}</section>`
    })
  const me = `<section class="room"><article class="card" id="about">${renderAbout({ files })}</article></section>`
  return [...rooms, me].join('\n')
}

// Creative coding in the list: a section per pack (newest first), a card per
// sketch, each with its clip, its words and the way to try it in the p5 editor.
function renderSets(files) {
  return [...sets]
    .sort((a, b) => b.order - a.order)
    .map((set) => {
      const name = [set.name, set.place, set.title].filter(Boolean).map(esc).join(' · ')
      const cards = sketches.filter((s) => s.set === set.id)
      if (!cards.length) return `<section class="set" id="set-${esc(set.id)}"><h3 class="hand">${name}</h3><p class="hand note">${esc(set.sealed || '')}</p></section>`
      const items = cards.map((s) => {
        const poster = files.includes(s.poster) ? ` poster="${esc(s.poster)}"` : ''
        const look = files.includes(s.video)
          ? `<video class="sketch-loop" src="${esc(s.video)}"${poster} controls muted loop playsinline preload="none"></video>`
          : poster
            ? `<img class="sketch-loop" src="${esc(s.poster)}" alt="" loading="lazy" decoding="async">`
            : ''
        const line = text(s.oneLiner)
        const needs = s.uses.map((u) => words.needs[u]).find(Boolean)
        const tryIt = s.editorUrl
          ? `<a class="button hand" href="${esc(s.editorUrl)}" target="_blank" rel="noopener">${esc(words.tryIt)}</a>${needs ? ` <span class="note">${esc(needs)}</span>` : ''}`
          : ''
        return `<article class="card sketch-card" id="${esc(s.slug)}">${look}<div><h4 class="hand title">${esc(s.title)}</h4><p class="sketch-date">${esc(s.date)}</p>${line ? `<p>${line}</p>` : ''}<p class="see">${[tryIt, `<a class="hand" href="./#/creative-coding/${esc(s.slug)}">${esc(words.seeCard)}</a>`].filter(Boolean).join(' ')}</p></div></article>`
      })
      return `<section class="set" id="set-${esc(set.id)}"><h3 class="hand">${name}</h3>${items.join('\n')}</section>`
    })
    .join('\n')
}

// Art and research in the list: a section per kind (exhibitions, talks,
// publications, works), a card per entry, each with the way to it in its box.
function renderIndex(files) {
  return ['exhibition', 'talk', 'publication', 'work']
    .map((kind) => {
      const list = entries.filter((e) => e.kind === kind)
      if (!list.length) return ''
      const cards = list.map(
        (e) => `<article class="card" id="${esc(e.slug)}">
${renderEntry(e, { files, level: 4 })}
<p class="see"><a class="hand" href="./#/research/${esc(e.slug)}">${esc(site.ui.seeInBox)}</a></p>
</article>`,
      )
      return `<section class="set" id="index-${kind}"><h3 class="hand">${esc(index.headings[kind])}</h3>${cards.join('\n')}</section>`
    })
    .join('\n')
}

// Design in the list: a card per market stall, with its cover photo, its one
// line, and the way into its stall.
function renderStalls(files) {
  return stalls
    .map((s) => {
      const cover = files.includes(s.cover) ? `<img class="sketch-loop" src="${esc(s.cover)}" alt="" loading="lazy" decoding="async">` : ''
      const line = text(s.oneLiner)
      return `<article class="card sketch-card" id="${esc(s.slug)}">${cover}<div><h3 class="hand title">${esc(s.title)}</h3>${line ? `<p>${line}</p>` : ''}<p class="see"><a class="hand" href="./#/design/${esc(s.slug)}">${esc(market.goInside)}</a></p></div></article>`
    })
    .join('\n')
}

// Her handwriting font and her scanned papers, when the files exist.
function headStyle(files) {
  const find = (stem) => files.find((f) => f.startsWith(stem + '.'))
  const css = []
  const font = find('fonts/hand')
  if (font) css.push(`@font-face{font-family:"Shelf Hand";src:url("${font}");font-display:swap}`)
  const vars = [
    ['paper', 'textures/paper'],
    ['tape', 'textures/masking-tape'],
    ['index-card', 'textures/index-card'],
  ]
    .map(([name, stem]) => [name, find(stem)])
    .filter(([, file]) => file)
    .map(([name, file]) => `--tex-${name}:url("${file}")`)
  if (vars.length) css.push(`:root{${vars.join(';')}}`)
  return css.length ? `<style>${css.join('')}</style>` : ''
}

// The sticky note (site.note): stuck on the wall by the shelf, and at the top
// of the list view. On the shelf it has a little × to peel it off by.
export function renderNote({ peel = false } = {}) {
  const n = site.note
  if (!n?.text) return ''
  const button = peel ? `<button class="sticky-peel" type="button" aria-label="${esc(n.peel)}" title="${esc(n.peel)}" hidden>×</button>` : ''
  const hello = n.hello ? `<p class="hand sticky-hello">${text(n.hello)}</p>` : ''
  const sign = n.sign ? `<p class="hand sticky-sign">– ${text(n.sign)}</p>` : ''
  return `<aside class="sticky-note" aria-label="${plain(n.label)}">
<div class="sticky-pad"><div class="sticky-paper">${button}${hello}
<p class="hand sticky-text">${text(n.text)}</p>
<div class="sticky-foot">${mug()}${sign}</div>
</div></div>
</aside>`
}

// A hot mug in marker, finals fuel: three tracings, which boil like the paper does.
function mug() {
  const lines = (k) => [
    'M9 19 C9 25 9 30 11 33 C14 36 24 36 27 33 C29 30 29 25 29 19 C22 18 16 18 9 19', // the mug
    'M29 22 C35 21 36 30 28 30', // its handle
    'M4 39 C14 38 26 38 36 39', // the table
    ...[14, 19, 24].map((x, i) => {
      const s = (i + k) % 2 ? 2 : -2 // the steam sways one way, then the other
      return `M${x} 15 C${x + s} 12 ${x - s} 10 ${x} 6`
    }),
  ]
  const frames = [0, 1, 2].map((k) => `<g>${lines(k).map((d) => `<path d="${wobble(d, k + 1)}"/>`).join('')}</g>`)
  return `<svg class="sticky-mug" viewBox="0 0 40 42" aria-hidden="true" focusable="false">${frames.join('')}</svg>`
}

// Nudges every number in a path a little, the same way each time for a seed.
function wobble(d, seed) {
  let s = seed * 7919
  return d.replace(/-?\d+(\.\d+)?/g, (v) => {
    s = (s * 9301 + 49297) % 233280
    return (Number(v) + (s / 233280 - 0.5) * 1.1).toFixed(1)
  })
}

// Fills the {{tokens}} and <!--shoebox:…--> marks in index.html and list.html.
export function fillPage(html, { files = [], list = false } = {}) {
  const words = { ...site.ui, name: site.name, description: site.description, intro: site.intro }
  html = html.replace('<!--shoebox:head-->', headStyle(files))
  html = html.replace('<!--shoebox:note-->', renderNote({ peel: !list }))
  if (list) {
    const intro = text(site.intro)
    html = html.replace('<!--shoebox:intro-->', intro ? `<p class="intro">${intro}</p>` : '')
    html = html.replace('<!--shoebox:list-->', renderList(files))
  }
  return html.replace(/\{\{(\w+)\}\}/g, (_, key) => plain(words[key]))
}

export function countTodos() {
  const count = (v) =>
    typeof v === 'string' ? Number(isTodo(v)) : v && typeof v === 'object' ? Object.values(v).reduce((n, x) => n + count(x), 0) : 0
  return count(site) + count(projects) + count(about) + count(sketches) + count(stalls) + count(entries)
}
