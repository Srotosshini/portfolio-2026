// Art and research: the index. A little library in a shoebox.
//   left:      the card catalogue, oak drawers with brass label holders. The
//              drawer marked EXHIBITIONS (and TALKS, if there are any) slides
//              out and its index cards stand up; pick one and it comes out, big
//   back wall: her works, framed, each with a typed museum label; a brass
//              picture light over the first ones. Click one and it is lit
//   right:     her publications, books standing face out, each with a library
//              pocket on its cover; click one and the card comes up out of it
//   middle:    a gallery bench; a QUIET PLEASE sign on the wall
// On the shelf: a drawer slides out, its cards stand up and one flips over to
// show its DUE stamps; a picture light flickers on over a frame, which swings
// a little; a book tips forward and its card peeks out of the pocket.
import * as THREE from 'three'
import { entries, words } from '../data/research.js'
import { makePiece, makeFlat, texture, canvas, boil, rng, fillArea, lightDot } from '../lib/paper.js'
import { art, files, base, loadImage } from '../lib/assets.js'
import { loopClock, smooth } from '../lib/loop.js'
import { renderEntry } from '../lib/pages.js'
import * as lib from '../lib/library.js'

// the card catalogue: how tall, where it stands, how far it is turned toward the middle
const CAB = { height: 1.46, x: -1.27, z: -1.02, turn: 0.12, edge: 4 }
// the drawers that slide out: the middle column, second and third rows down
const OPENING = [{ col: 1, row: 1 }, { col: 1, row: 2 }]
const PULL = 0.42 // how far a drawer comes out
// where the works hang on the back wall: middle across, middle up, width
const HANG = [
  { x: 0.18, y: 1.4, w: 0.92 },
  { x: 1.33, y: 1.58, w: 0.5 },
  { x: -0.5, y: 1.7, w: 0.38 },
  { x: 1.38, y: 0.9, w: 0.44 },
  { x: 0.82, y: 0.86, w: 0.34 },
]
const LIT = 2 // the first this many works have a picture light over them
// the books: where the first one stands, the gap between them, how tall
const BOOKS = { x: 0.62, step: 0.4, z: -0.34, height: 0.5, lean: -0.1 }
// where something taken out is held up to be read
const HOLD_CARD = { x: -0.62, y: 0.98, z: -0.38, w: 0.64 }
const HOLD_POCKET = { x: 1.0, y: 0.98, z: -0.12, w: 0.42 }
// the loop on the shelf, in seconds
const LOOP = 10

// light, not artwork: the warm pool a picture light throws on its frame
function glowSheet() {
  const c = canvas(256, 256)
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(128, 70, 10, 128, 120, 150)
  g.addColorStop(0, 'rgba(255, 236, 190, 0.75)')
  g.addColorStop(0.5, 'rgba(255, 220, 160, 0.25)')
  g.addColorStop(1, 'rgba(255, 210, 150, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  return c
}

export async function build({ box, stepped, overlay, redraw, goTo, onShelf }) {
  const { inner } = box
  const room = new THREE.Group()
  room.position.y = inner.floor
  box.body.add(room)
  const back = inner.back
  const rand = rng(31)
  const lerp = THREE.MathUtils.lerp
  const V = (x, y, z) => new THREE.Vector3(x, y, z)
  const cards = entries.filter((e) => e.kind === 'exhibition' || e.kind === 'talk')
  const pubs = entries.filter((e) => e.kind === 'publication')
  const works = entries.filter((e) => e.kind === 'work').slice(0, HANG.length)
  // a drawer for each kind of card there is (exhibitions, then talks)
  const drawerKinds = ['exhibition', 'talk'].filter((kind) => cards.some((e) => e.kind === kind))
  let mode = 'shelf' // 'room' while the camera is inside

  // ---- her drawings where they exist, stand-ins where they do not ----------
  const one = { tracings: 1 }
  const [cabArt, signArt, benchArt, lightArt, cardBackArt, plantArt, tableArt, lampArt, stackArt] = await Promise.all([
    art('drawings/card-catalogue', (s) => lib.catalogue(s, { open: OPENING.slice(0, drawerKinds.length) }), { edge: CAB.edge, trim: false }),
    art('drawings/quiet-sign', (s) => lib.quietSign(words.quiet, s), one),
    art('drawings/gallery-bench', (s) => lib.bench(s), one),
    art('drawings/picture-light', (s) => lib.pictureLight(s), one),
    art('drawings/index-card-back', (s) => lib.cardBack(s), { edge: 2, tracings: 1 }),
    art('drawings/reading-plant', (s) => lib.plant(s)),
    art('drawings/side-table', (s) => lib.sideTable(s), one),
    art('drawings/bankers-lamp', (s) => lib.bankerLamp(s), one),
    art('drawings/book-stack', (s) => lib.bookStack(s), one),
  ])
  const drawerArts = await Promise.all(
    drawerKinds.map((kind) => art(`drawings/drawer-${kind}`, (s) => lib.drawerFront(words.drawers[kind], s), { edge: 3, tracings: 1 })),
  )
  const cardArts = await Promise.all(
    cards.map((e) => art(`drawings/index-card-${e.slug}`, (s) => lib.indexCard(e, cards.filter((c) => c.kind === e.kind).indexOf(e) + 1, s), { edge: 2, tracings: 1 })),
  )
  const bookArts = await Promise.all(pubs.map((e, i) => art(`drawings/book-${e.slug}`, (s) => lib.book(e, i, s), one)))
  const pocketArt = await art('drawings/library-pocket', (s) => lib.pocket(words.dateDue, s), { edge: 2, tracings: 1 })
  const slipArts = await Promise.all(pubs.map((e) => art(`drawings/pocket-card-${e.slug}`, (s) => lib.pocketCard(e, s), { edge: 2, tracings: 1 })))
  // a work's own photo decides which way up its frame is; a stand-in alternates
  const photos = await Promise.all(works.map((e) => (files.includes(e.image) ? loadImage(e.image).catch(() => null) : null)))
  const tall = works.map((e, i) => (photos[i] ? photos[i].naturalHeight > photos[i].naturalWidth : i % 2 === 1))
  const frameArts = await Promise.all(
    works.map((e, i) => art(`drawings/frame-${e.slug}`, (s) => lib.frame(e.frame || 'gold', tall[i], s), { edge: 3, tracings: 1, trim: false })),
  )
  const labelArts = await Promise.all(works.map((e) => art(`drawings/label-${e.slug}`, (s) => lib.museumLabel(e, s), { edge: 2, tracings: 1 })))

  // ---- the card catalogue -----------------------------------------------------
  const cab = makePiece(cabArt, { height: CAB.height })
  cab.group.position.set(CAB.x, 0, CAB.z)
  cab.group.rotation.y = CAB.turn
  room.add(cab.group)
  // a drawer slot on the catalogue's face, in the catalogue's own space
  const slotAt = ({ col, row }) => {
    const s = lib.drawerSlot(col, row)
    const C = lib.CATALOGUE
    const e = CAB.edge
    const fx = (s.x * C.w + e) / (C.w + 2 * e)
    const fy = (s.y * C.h + e) / (C.h + 2 * e)
    const fw = (s.w * C.w) / (C.w + 2 * e)
    const fh = (s.h * C.h) / (C.h + 2 * e)
    return { x: (fx + fw / 2 - 0.5) * cab.width, y: (1 - fy - fh / 2) * cab.height, w: fw * cab.width, h: fh * cab.height }
  }
  const oak = new THREE.MeshLambertMaterial({ color: '#c4935e' })
  const backLook = new THREE.MeshLambertMaterial({ map: texture(cardBackArt[0].front) })
  const drawers = drawerKinds.map((kind, k) => {
    const slot = slotAt(OPENING[k])
    const group = new THREE.Group() // slides out toward the viewer
    group.position.set(slot.x, slot.y, 0.004)
    cab.hinge.add(group)
    const front = makeFlat(drawerArts[k], { width: slot.w * 1.02 })
    front.mesh.castShadow = false
    group.add(front.mesh)
    // the tray behind its face: a floor, two sides and a back, in oak
    const part = (sx, sy, sz, x, y, z) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), oak)
      mesh.position.set(x, y, z)
      mesh.castShadow = mesh.receiveShadow = true
      group.add(mesh)
    }
    const wallH = slot.h * 0.5
    part(slot.w - 0.02, 0.014, PULL, 0, -slot.h / 2 + 0.02, -PULL / 2)
    for (const side of [-1, 1]) part(0.014, wallH, PULL, side * (slot.w / 2 - 0.012), -slot.h / 2 + 0.02 + wallH / 2, -PULL / 2)
    part(slot.w - 0.02, wallH, 0.014, 0, -slot.h / 2 + 0.02 + wallH / 2, -PULL)
    // its index cards, standing in a row, front to back
    const mine = cards.filter((e) => e.kind === kind)
    const deck = mine.map((e, i) => {
      const card = makeFlat(cardArts[cards.indexOf(e)], { width: slot.w * 0.86 })
      card.mesh.material.side = THREE.FrontSide
      const rear = new THREE.Mesh(card.mesh.geometry, backLook) // (turned round, so its stamps read the right way)
      rear.rotation.y = Math.PI
      rear.position.z = -0.0015
      card.mesh.add(rear)
      const rest = { y: -slot.h / 2 + 0.03 + card.height / 2, z: -0.07 - i * 0.075 }
      card.mesh.position.set(0, rest.y, rest.z)
      card.mesh.castShadow = false
      group.add(card.mesh)
      return { entry: e, mesh: card.mesh, w: card.width, h: card.height, rest, up: 0, spot: null }
    })
    return { kind, group, slot, deck, out: 0, open: false, run: 0, front: front.mesh }
  })
  // how far out a drawer is (0 in, 1 all the way), and how far up its cards stand
  const layDrawer = (d, out) => {
    d.out = out
    d.group.position.z = 0.004 + out * PULL
  }
  const layCard = (c, up, extra = 0) => {
    c.up = up
    c.mesh.position.y = c.rest.y + up * 0.15 + extra
    c.mesh.rotation.x = -0.12 * up
  }
  function setDrawer(d, open) {
    if (d.open === open) return Promise.resolve()
    d.open = open
    const mine = ++d.run
    const from = d.out
    if (open)
      return stepped.poses([0.3, 0.65, 0.92, 1.04, 1], (k) => mine === d.run && layDrawer(d, Math.max(from, k))).then(() =>
        Promise.all(d.deck.map((c, i) => stepped.poses([0.4, 0.85, 1.08, 1], (k) => mine === d.run && layCard(c, k), { delay: i }))),
      )
    for (const c of d.deck) layCard(c, 0)
    return stepped.poses([0.7, 0.35, 0.08, 0], (k) => mine === d.run && layDrawer(d, from * k))
  }

  // ---- the works on the wall ------------------------------------------------
  const glowMap = texture(glowSheet())
  const frames = works.map((e, i) => {
    const at = HANG[i]
    const group = new THREE.Group()
    group.position.set(at.x, at.y, back + 0.04)
    room.add(group)
    const f = makeFlat(frameArts[i], { width: at.w })
    f.mesh.castShadow = true
    group.add(f.mesh)
    // the work itself, behind the hole in the frame
    const hole = frameArts[i][0].window || { x: 0.12, y: 0.12, w: 0.76, h: 0.76 }
    const hw = hole.w * f.width
    const hh = hole.h * f.height
    let map
    if (photos[i]) map = fillArea(texture(photos[i]), photos[i].naturalWidth / photos[i].naturalHeight, hw / hh)
    else map = texture(lib.standInWork(i, 7, tall[i]))
    const picture = new THREE.Mesh(new THREE.PlaneGeometry(hw, hh), new THREE.MeshLambertMaterial({ map }))
    picture.position.set((hole.x + hole.w / 2 - 0.5) * f.width, (0.5 - hole.y - hole.h / 2) * f.height, -0.006)
    picture.receiveShadow = true
    group.add(picture)
    // its label, typed, below and to the right
    const label = makeFlat(labelArts[i], { width: Math.min(0.3, at.w * 0.62) })
    label.mesh.position.set(f.width / 2 - label.width / 2, -f.height / 2 - label.height / 2 - 0.05, -0.01)
    label.mesh.castShadow = false
    group.add(label.mesh)
    // a picture light over the first ones, and the warm light it throws
    let lamp = null
    let glow = null
    if (i < LIT) {
      lamp = makeFlat(lightArt, { width: Math.min(0.42, at.w * 0.55) })
      lamp.mesh.position.set(0, f.height / 2 + lamp.height * 0.18, 0.05)
      lamp.mesh.rotation.x = -0.5
      group.add(lamp.mesh)
      glow = new THREE.Mesh(
        new THREE.PlaneGeometry(f.width * 1.25, f.height * 1.25),
        new THREE.MeshBasicMaterial({ map: glowMap, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
      )
      glow.position.set(0, f.height * 0.06, 0.012)
      glow.renderOrder = 2
      glow.visible = false
      group.add(glow)
    }
    return { entry: e, group, w: f.width, h: f.height, home: group.position.clone(), lamp, glow, light: 0, run: 0, spot: null, lifted: false }
  })
  function setLight(fr, k) {
    fr.light = k
    if (!fr.glow) return
    fr.glow.material.opacity = 0.85 * k
    fr.glow.visible = k > 0.02
  }
  const lightTo = (fr, to, flicker = false) => {
    if (!fr.glow) return Promise.resolve()
    const mine = ++fr.run
    const poses = to ? (flicker ? [0.5, 0.05, 0.8, 0.3, 1] : [0.45, 0.8, 1]) : [0.6, 0.25, 0]
    return stepped.poses(poses, (k) => mine === fr.run && setLight(fr, k))
  }

  // ---- the books --------------------------------------------------------------
  const books = pubs.map((e, i) => {
    const piece = makePiece(bookArts[i], { height: BOOKS.height })
    piece.group.position.set(BOOKS.x + i * BOOKS.step, 0, BOOKS.z - (i % 2) * 0.06)
    piece.group.rotation.y = -0.16 + i * 0.05
    piece.hinge.rotation.x = BOOKS.lean
    room.add(piece.group)
    const pocketW = piece.width * 0.62
    const front = makeFlat(pocketArt, { width: pocketW })
    const pocketY = BOOKS.height * 0.24
    front.mesh.position.set(0, pocketY, 0.006)
    front.mesh.castShadow = false
    piece.hinge.add(front.mesh)
    const slip = makeFlat(slipArts[i], { width: pocketW * 0.8 })
    // tucked in: only its top shows above the pocket
    const rest = pocketY + front.height / 2 - slip.height / 2 + 0.04
    slip.mesh.position.set(0, rest, 0.003)
    slip.mesh.castShadow = false
    piece.hinge.add(slip.mesh)
    return { entry: e, piece, slip: slip.mesh, slipW: slip.width, slipH: slip.height, rest, tip: 0, run: 0, spot: null }
  })
  const layBook = (b, tip, peek = tip) => {
    b.tip = tip
    b.piece.hinge.rotation.x = BOOKS.lean + 0.2 * tip
    b.slip.position.y = b.rest + 0.07 * peek
  }

  // ---- the rest of the room -----------------------------------------------------
  const benchPiece = makePiece(benchArt, { height: 0.3 })
  benchPiece.group.position.set(0.26, 0, -0.78)
  room.add(benchPiece.group)
  const leafy = makePiece(plantArt, { height: 0.8 })
  leafy.group.position.set(-0.44, 0, back + 0.24)
  room.add(leafy.group)
  const table = makePiece(tableArt, { height: 0.42 })
  table.group.position.set(1.64, 0, -0.98)
  table.group.rotation.y = -0.2
  room.add(table.group)
  const lamp = makePiece(lampArt, { height: 0.3 })
  lamp.group.position.set(1.62, 0.37, -1.0)
  lamp.group.rotation.y = -0.25
  room.add(lamp.group)
  // the warm light under its green shade (it is always on: this is a reading room)
  const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture(lightDot()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85 }))
  lampGlow.scale.set(0.5, 0.36, 1)
  lampGlow.position.set(1.62, 0.5, -0.94)
  room.add(lampGlow)
  const stack = makePiece(stackArt, { height: 0.26 })
  stack.group.position.set(-1.02, 0, -0.3)
  stack.group.rotation.y = 0.1
  room.add(stack.group)
  const sign = makeFlat(signArt, { width: 0.4 })
  sign.mesh.position.set(-0.5, 1.2, back + 0.03)
  sign.mesh.rotation.z = -0.03
  room.add(sign.mesh)

  // ---- something taken out to be read: an index card or a pocket card -----------
  // A copy of it, held up big in front of where it came from (the one in the
  // drawer or the pocket is hidden meanwhile).
  const held = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }))
  held.visible = false
  held.castShadow = true
  room.add(held)
  let holding = null // { item, from, to, hide }
  const tmp = new THREE.Vector3()
  const quat = new THREE.Quaternion()
  // where something sits in the room's own space, and how it is turned
  const poseIn = (object) => {
    object.updateWorldMatrix(true, false)
    const p = object.getWorldPosition(new THREE.Vector3())
    room.worldToLocal(p)
    const q = object.getWorldQuaternion(new THREE.Quaternion())
    const rq = room.getWorldQuaternion(new THREE.Quaternion()).invert()
    return { p, q: rq.multiply(q) }
  }
  async function takeOut(source, w, h, to) {
    const from = poseIn(source)
    held.material.map = source.material.map
    held.material.needsUpdate = true
    held.scale.set(w, h, 1)
    const big = to.w / w
    source.visible = false
    held.visible = true
    holding = { source, from, to, w, h }
    const goal = { p: V(to.x, to.y, to.z), q: new THREE.Quaternion() }
    await stepped.poses([0.12, 0.3, 0.55, 0.8, 0.96, 1], (k) => {
      held.position.lerpVectors(from.p, goal.p, k)
      held.quaternion.slerpQuaternions(from.q, goal.q, k)
      const s = lerp(1, big, k)
      held.scale.set(w * s, h * s, 1)
      // up and over, not straight through
      held.position.y += Math.sin(Math.PI * k) * 0.12
    })
  }
  function putBack() {
    if (!holding) return
    holding.source.visible = true
    held.visible = false
    holding = null
  }

  // ---- buttons over it all -------------------------------------------------------
  const four = () => [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)]
  const cornersOf = (object, w, h, cx = 0, cy = 0) => {
    const c = four()
    return () => {
      c[0].set(cx - w / 2, cy - h / 2, 0)
      c[1].set(cx + w / 2, cy - h / 2, 0)
      c[2].set(cx - w / 2, cy + h / 2, 0)
      c[3].set(cx + w / 2, cy + h / 2, 0)
      for (const p of c) object.localToWorld(p)
      return c
    }
  }
  const nameOf = (e) => (/^TODO:/.test(e.title) ? words.kinds[e.kind] : e.title)
  const addressOf = (e) => `#/research/${e.slug}`
  const free = () => mode === 'room' && !holding

  for (const fr of frames) {
    fr.spot = overlay.addSpot({
      group: box.id,
      label: nameOf(fr.entry),
      corners: cornersOf(fr.group, fr.w, fr.h),
      visible: free,
      onClick: () => goTo(addressOf(fr.entry)),
      onHover(on) {
        if (fr.lifted === on) return
        fr.lifted = on
        stepped.poses(on ? [0.5, 1] : [0.5, 0], (k) => (fr.group.position.z = fr.home.z + 0.035 * k))
        if (fr.glow && mode === 'room') lightTo(fr, on || fr === litByRoom ? 1 : 0.35)
      },
    })
  }
  for (const d of drawers) {
    d.spot = overlay.addSpot({
      group: box.id,
      label: `${words.drawers[d.kind].toLowerCase()} drawer`,
      corners: cornersOf(d.front, d.slot.w, d.slot.h),
      visible: free,
      onClick: () => setDrawer(d, !d.open).then(redraw),
      onHover(on) {
        if (d.open) return
        const mine = ++d.run
        stepped.poses(on ? [0.06, 0.1] : [0.05, 0], (k) => mine === d.run && layDrawer(d, k))
      },
    })
    for (const c of d.deck) {
      c.spot = overlay.addSpot({
        group: box.id,
        label: nameOf(c.entry),
        corners: cornersOf(c.mesh, c.w, c.h),
        visible: () => free() && d.open && d.out > 0.9,
        onClick: () => goTo(addressOf(c.entry)),
        onHover: (on) => stepped.poses(on ? [0.03, 0.06] : [0.03, 0], (k) => layCard(c, c.up, k)),
      })
    }
  }
  for (const b of books) {
    b.spot = overlay.addSpot({
      group: box.id,
      label: nameOf(b.entry),
      corners: cornersOf(b.piece.hinge, b.piece.width, b.piece.height, 0, b.piece.height / 2),
      visible: free,
      onClick: () => goTo(addressOf(b.entry)),
      onHover(on) {
        const mine = ++b.run
        stepped.poses(on ? [0.5, 1] : [0.5, 0], (k) => mine === b.run && layBook(b, k))
      },
    })
  }

  // ---- on the shelf: a drawer, a light, a book ------------------------------------
  const loopDrawer = drawers[0]
  const loopFrame = frames.find((fr) => fr.glow)
  const loopBook = books[Math.min(1, books.length - 1)]
  const span = (t, a, b) => smooth((t - a) / (b - a))
  const clock = loopClock(stepped, {
    box,
    group: room,
    period: LOOP,
    active: () => mode === 'shelf' && onShelf(),
    tick(t) {
      if (loopDrawer) {
        // out, the cards stand up one after another, the front one flips over and back, all in again
        layDrawer(loopDrawer, span(t, 0.3, 0.7) * (1 - span(t, 3.2, 3.7)))
        loopDrawer.deck.forEach((c, i) => {
          const up = span(t, 0.7 + i * 0.16, 1.0 + i * 0.16) * (1 - span(t, 2.8, 3.15))
          layCard(c, up, i === 0 ? 0.12 * span(t, 1.35, 1.6) * (1 - span(t, 2.45, 2.75)) : 0)
          c.mesh.rotation.y = i === 0 ? Math.PI * span(t, 1.6, 2.0) * (1 - span(t, 2.1, 2.45)) : 0
        })
      }
      if (loopFrame) {
        const on = t > 4.2 && t < 7.2
        const flick = t < 4.6 ? [0.5, 0.05, 0.8, 0.3, 1][Math.min(4, Math.floor((t - 4.2) * 12))] : 1
        setLight(loopFrame, on ? flick * (1 - span(t, 6.9, 7.2)) : 0)
        loopFrame.group.rotation.z = t > 4.7 && t < 6 ? Math.sin((t - 4.7) * 9) * 0.035 * (1 - span(t, 4.7, 6)) : 0
      }
      if (loopBook) layBook(loopBook, span(t, 6.2, 6.6) * (1 - span(t, 7.6, 8.0)), span(t, 6.5, 6.9) * (1 - span(t, 7.4, 7.8)))
    },
  })
  boil(stepped, [cab, leafy], () => mode === 'room' || onShelf())

  // everything back where it rests
  function rest() {
    for (const d of drawers) {
      d.run++
      d.open = false
      layDrawer(d, 0)
      for (const c of d.deck) {
        layCard(c, 0)
        c.mesh.rotation.y = 0
      }
    }
    for (const fr of frames) {
      fr.run++
      setLight(fr, 0)
      fr.group.rotation.z = 0
      fr.group.position.copy(fr.home)
      fr.lifted = false
    }
    for (const b of books) {
      b.run++
      layBook(b, 0)
    }
  }
  const byId = (id) => entries.find((e) => e.slug === id)
  const frameOf = (e) => frames.find((fr) => fr.entry === e)
  const cardOf = (e) => drawers.flatMap((d) => d.deck).find((c) => c.entry === e)
  const drawerOf = (e) => drawers.find((d) => d.deck.some((c) => c.entry === e))
  const bookOf = (e) => books.find((b) => b.entry === e)
  let litByRoom = null // the frame the camera has come to see

  return {
    // the picture lights come on, one after another, as the camera comes in
    async open() {
      rest()
      mode = 'room'
      for (const fr of frames) if (fr.glow) await lightTo(fr, 0.35)
    },
    async close() {
      putBack()
      litByRoom = null
      mode = 'shelf'
      rest()
      clock.restart()
    },

    title: (id) => nameOf(byId(id)),
    card: (id) => renderEntry(byId(id), { files, base, picture: byId(id).kind !== 'work' }),
    spot: (id) => {
      const e = byId(id)
      return (frameOf(e) || cardOf(e) || bookOf(e))?.spot
    },

    // what the camera frames while it is up: the work in its frame, or the card held up
    view(id) {
      const e = byId(id)
      const fr = frameOf(e)
      if (fr) {
        const at = fr.group.getWorldPosition(new THREE.Vector3())
        return { cx: at.x, cy: at.y - 0.03, w: fr.w * 1.18, h: fr.h * 1.36, z: at.z }
      }
      const at = held.getWorldPosition(tmp)
      return { cx: at.x, cy: at.y, w: held.scale.x * 1.3, h: held.scale.y * 1.3, z: at.z }
    },

    async start(id) {
      const e = byId(id)
      const fr = frameOf(e)
      if (fr) {
        litByRoom = fr
        fr.run++
        fr.group.rotation.z = 0
        // its light comes on (a work without one is lit from above all the same)
        if (fr.glow) await lightTo(fr, 1)
        return
      }
      const c = cardOf(e)
      if (c) {
        const d = drawerOf(e)
        await setDrawer(d, true)
        await stepped.poses([0.06, 0.14], (k) => layCard(c, 1, k))
        await takeOut(c.mesh, c.w, c.h, HOLD_CARD)
        return
      }
      const b = bookOf(e)
      if (b) {
        await stepped.poses([0.5, 1], (k) => layBook(b, k, k * 1.6))
        await takeOut(b.slip, b.slipW, b.slipH, HOLD_POCKET)
      }
    },

    // put it back: the card into its drawer or pocket, the light down again
    end() {
      putBack()
      for (const b of books) layBook(b, 0)
      if (litByRoom) lightTo(litByRoom, 0.35)
      litByRoom = null
      redraw()
    },

    // Escape: shut an open drawer first
    escape() {
      const d = drawers.find((x) => x.open)
      if (!d || holding) return false
      setDrawer(d, false).then(redraw)
      return true
    },

    motion(off) {
      if (!off) return clock.restart()
      rest()
      redraw()
    },
  }
}
