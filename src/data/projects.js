// Everything a visitor reads lives in this one file.
//
// Anything that starts with "TODO:" is a placeholder waiting for your own
// words. It shows up on the site in grey pencil so it is easy to spot, and the
// build prints how many are left. Replace the whole string, including "TODO:".
//
// Files (clips, process shots, the CV) are looked for in /public at the paths
// written here. If a file is not there yet, the site shows a note with the
// path it expects instead of breaking.

export const site = {
  name: 'Srotosshini',
  description: 'TODO: one sentence about you, for search results and link previews',
  intro: 'TODO: one or two sentences that open the list view, in your own voice',

  // true: show pencil placeholders and "file goes here" notes.
  // false: hide anything unfinished (flip this before sending the link out).
  placeholders: true,

  // A sticky note on the wall by the shelf, and at the top of the list view.
  // A visitor can peel it off; it stays off for them until these words change.
  // To take it down for everyone, write `note: null`.
  note: {
    hello: 'hello!',
    text: "this site isn't fully developed or updated yet because it's finals season. please check back in 2 weeks~",
    sign: 'srotosshini',
    label: 'a note from Srotosshini', // what a screen reader calls it
    peel: 'peel this note off', // the little × in its corner
  },

  // Small pieces of interface text. Rewrite any of them.
  ui: {
    list: 'list of all work',
    toShelf: 'back to the shelf',
    toRoom: 'back to the box',
    unbuilt: 'still cutting this one out',
    seeInBox: 'see it in its box',
    stopMotion: 'hold still',
    startMotion: 'let it move',
    soundIsOn: 'sound on',
    soundIsOff: 'sound off',
    claw: 'claw machine',
    tickets: 'tickets', // on the arcade's ticket counter
    funPass: 'fun pass',
    ticketCounter: 'ticket counter',
    windBack: 'wind the film back',
    windOn: 'wind the film on',
    noscript: 'The shelf needs JavaScript. Everything is also in the',
  },

  // Headings used on every project page.
  labels: {
    credit: 'Project by',
    role: 'Role',
    tools: 'Tools',
    process: 'Process',
    learned: 'What I learned',
    play: 'Play it',
    clipSlot: 'clip goes here',
    cv: 'CV (PDF)',
    contact: 'Contact',
    photo: 'Photograph',
    photoSlot: 'photo goes here',
    fullSize: 'see it full size',
    previous: 'previous',
    next: 'next',
  },
}

// The six boxes on the shelf, in keyboard order. `built: false` shows the
// "still cutting this one out" tape and keeps the box closed.
export const boxes = [
  { id: 'games', label: 'Games', built: true },
  { id: 'photography', label: 'Photography', built: true },
  { id: 'creative-coding', label: 'Creative coding', built: true },
  { id: 'design', label: 'Design', built: true },
  { id: 'research', label: 'Art and research', built: true },
  { id: 'about', label: 'About', built: true },
]

// One entry per project. Arcade cabinets appear left to right in this order.
//   kind: 'cabinet'  a cereal-box cabinet with a screen
//         'cutout'   a quiet standing cutout, no cabinet
//   clip:  20 to 40 seconds of gameplay, landscape (mp4)
//   build: web address of a playable build; if set, it runs in the cabinet
//          screen instead of the clip
//   coin:  where the coin slot is on the cabinet drawing, as fractions of its
//          width (from the left) and height (from the bottom)
export const projects = [
  {
    id: 'snikisnak',
    box: 'games',
    kind: 'cabinet',
    title: 'SnikiSnak',
    pitch: 'TODO: one-line pitch for SnikiSnak',
    role: 'TODO: what you did on it',
    tools: ['TODO: tools'],
    clip: 'clips/snikisnak.mp4',
    poster: 'clips/snikisnak.jpg',
    build: '',
    coin: { x: 0.5, y: 0.18 },
    process: [
      { src: 'process/snikisnak-1.jpg', alt: 'TODO: describe this image' },
      { src: 'process/snikisnak-2.jpg', alt: 'TODO: describe this image' },
      { src: 'process/snikisnak-3.jpg', alt: 'TODO: describe this image' },
    ],
    learned: 'TODO: a short paragraph on what you learned',
    links: [{ label: 'TODO: link label', href: '' }],
  },
  {
    id: 'patchwork',
    box: 'games',
    kind: 'cabinet',
    title: 'PATCHWORK',
    pitch: 'TODO: one-line pitch for PATCHWORK',
    role: 'TODO: what you did on it',
    tools: ['TODO: tools'],
    clip: 'clips/patchwork.mp4',
    poster: 'clips/patchwork.jpg',
    build: '',
    coin: { x: 0.5, y: 0.18 },
    process: [
      { src: 'process/patchwork-1.jpg', alt: 'TODO: describe this image' },
      { src: 'process/patchwork-2.jpg', alt: 'TODO: describe this image' },
      { src: 'process/patchwork-3.jpg', alt: 'TODO: describe this image' },
    ],
    learned: 'TODO: a short paragraph on what you learned',
    links: [{ label: 'TODO: link label', href: '' }],
  },
  {
    id: 'duckie',
    box: 'games',
    kind: 'cabinet',
    title: 'Duckie Goes Home',
    pitch: 'TODO: one-line pitch for Duckie Goes Home',
    role: 'TODO: what you did on it',
    tools: ['TODO: tools'],
    clip: 'clips/duckie.mp4',
    poster: 'clips/duckie.jpg',
    build: '',
    coin: { x: 0.5, y: 0.18 },
    process: [
      { src: 'process/duckie-1.jpg', alt: 'TODO: describe this image' },
      { src: 'process/duckie-2.jpg', alt: 'TODO: describe this image' },
      { src: 'process/duckie-3.jpg', alt: 'TODO: describe this image' },
    ],
    learned: 'TODO: a short paragraph on what you learned',
    links: [{ label: 'TODO: link label', href: '' }],
  },
  {
    id: 'park',
    box: 'games',
    kind: 'cabinet',
    title: 'A Day at the Park',
    pitch: 'TODO: one-line pitch for A Day at the Park',
    role: 'TODO: what you did on it',
    tools: ['TODO: tools'],
    clip: 'clips/park.mp4',
    poster: 'clips/park.jpg',
    build: '',
    coin: { x: 0.5, y: 0.18 },
    process: [
      { src: 'process/park-1.jpg', alt: 'TODO: describe this image' },
      { src: 'process/park-2.jpg', alt: 'TODO: describe this image' },
      { src: 'process/park-3.jpg', alt: 'TODO: describe this image' },
    ],
    learned: 'TODO: a short paragraph on what you learned',
    links: [{ label: 'TODO: link label', href: '' }],
  },
  {
    id: 'jam',
    box: 'games',
    kind: 'cabinet',
    title: 'Game jam entry',
    pitch: 'TODO: one-line pitch for the game jam entry (and swap the title above for its name)',
    role: 'TODO: what you did on it',
    tools: ['TODO: tools'],
    clip: 'clips/jam.mp4',
    poster: 'clips/jam.jpg',
    build: '',
    coin: { x: 0.5, y: 0.18 },
    process: [
      { src: 'process/jam-1.jpg', alt: 'TODO: describe this image' },
      { src: 'process/jam-2.jpg', alt: 'TODO: describe this image' },
      { src: 'process/jam-3.jpg', alt: 'TODO: describe this image' },
    ],
    learned: 'TODO: a short paragraph on what you learned',
    links: [{ label: 'TODO: link label', href: '' }],
  },
  {
    // Runs live inside its cabinet screen, straight from its own site.
    // (A pitch was suggested for it: "You are a laser pointer leading a crowd
    // of kittens to safety before a storm." Use it, or write your own.)
    id: 'red-dot-rescue',
    box: 'games',
    kind: 'cabinet',
    title: 'Red Dot Rescue',
    pitch: 'TODO: one-line pitch for Red Dot Rescue',
    role: 'TODO: what you did on it',
    tools: ['Three.js', 'JavaScript', 'Vite', 'Web Audio API'],
    clip: 'clips/red-dot-rescue.mp4',
    poster: 'clips/red-dot-rescue.jpg',
    build: 'https://srotosshini.github.io/red-dot-rescue/',
    coin: { x: 0.5, y: 0.18 },
    process: [
      { src: 'process/red-dot-rescue-1.jpg', alt: 'TODO: describe this image' },
      { src: 'process/red-dot-rescue-2.jpg', alt: 'TODO: describe this image' },
      { src: 'process/red-dot-rescue-3.jpg', alt: 'TODO: describe this image' },
    ],
    learned: 'TODO: a short paragraph on what you learned',
    links: [{ label: 'Source on GitHub', href: 'https://github.com/Srotosshini/red-dot-rescue' }],
  },
  {
    // Not a cabinet: this project belongs to your supervisor, so it gets a
    // quiet cutout and the credit line comes first.
    id: 'spatial-equity',
    box: 'games',
    kind: 'cutout',
    title: 'Spatial Equity: A Room for Many',
    credit: 'TODO: your supervisor’s name (this is their project)',
    pitch: 'TODO: one line on what the project is',
    role: 'Unity development, shaders, documentation',
    tools: ['Unity'],
    clip: 'clips/spatial-equity.mp4',
    poster: 'clips/spatial-equity.jpg',
    build: '',
    process: [
      { src: 'process/spatial-equity-1.jpg', alt: 'TODO: describe this image' },
      { src: 'process/spatial-equity-2.jpg', alt: 'TODO: describe this image' },
      { src: 'process/spatial-equity-3.jpg', alt: 'TODO: describe this image' },
    ],
    learned: 'TODO: a short paragraph on what you learned',
    links: [{ label: 'TODO: link label', href: '' }],
  },
]

// The plush toys in the claw machine on the games box: which character each
// one is and which game it comes from (while the claw holds it up, the
// machine's little screen plays that game's clip and shows its title).
// A drawing of her own goes in drawings/plush-<id>.png.
export const plushies = [
  { id: 'raccoon', game: 'snikisnak' },
  { id: 'chameleon', game: 'snikisnak' },
  { id: 'hamster', game: 'snikisnak' },
  { id: 'blob', game: 'patchwork' },
  { id: 'duck', game: 'duckie' },
  { id: 'kitten', game: 'red-dot-rescue' },
]

// Photography. There is no list to keep: every image in public/photos/ goes
// onto the reel, in file-name order (01.jpg, 02.jpg, …). If a smaller copy
// with the same name is in public/photos/thumbs/, the reel uses that and only
// loads the big one when it is projected.
//
// Words are optional. Add an entry under the file's name (without .jpg) to
// give a photo a caption, and `alt` to describe it for people who cannot see it.
export const photos = {
  // '01': { caption: 'where and when, or whatever you want to say', alt: 'what is in the picture' },
}

export const about = {
  title: 'About',
  // Her bio: written in the open notebook on her desk, and in the list view.
  bio: [
    "hi, i'm srotosshini! i study interactive media at nyu abu dhabi, minoring in design & engineering, and i'm spending this semester at nyu shanghai. i make games, creative code and things you can touch: cosy co-op heists, p5.js sketches that listen to your voice, resin and jewelry. i'm from dhaka, i take photos everywhere i go, and i'm looking for a game industry internship for summer 2027.",
  ],
  cv: 'cv.pdf', // the folder on her desk downloads it: public/cv.pdf
  // Her links. On her desk: the laptop (GitHub), the business card holder
  // (LinkedIn), the envelope (email).
  contact: [
    { label: 'Email', value: 'mns9929@nyu.edu', href: 'mailto:mns9929@nyu.edu' },
    { label: 'GitHub', value: 'github.com/Srotosshini', href: 'https://github.com/Srotosshini' },
    { label: 'LinkedIn', value: 'linkedin.com/in/nahiyan-srotosshini', href: 'https://www.linkedin.com/in/nahiyan-srotosshini/' },
    { label: 'Itch.io', value: 'TODO: your itch.io page', href: '' },
  ],
  // Her schools: the felt pennants on the wall, and the report card they pull
  // down. `colours`: the pennant's felt, and its lettering.
  education: [
    { school: 'NYU Abu Dhabi', short: 'NYU Abu Dhabi', what: 'Interactive Media, minor in Design & Engineering', when: 'TODO: expected graduation year', colours: ['#57068c', '#ffffff'] },
    { school: 'NYU Shanghai (Qiantan)', short: 'NYU Shanghai', what: 'study away', when: 'fall 2026', colours: ['#6b2a9e', '#f4c95d'] },
  ],
  // what comes out of the violin case: her performances (muted unless the sound is on)
  music: [
    { label: 'piano', video: 'about/piano.mp4' },
    { label: 'violin', video: 'about/violin.mp4' },
  ],
  // her cat, asleep on the rug (a photo of it in public/about/cat.jpg, to draw it from)
  cat: { name: "TODO: the cat's name" },
  // the note taped to the wall the first time you come in
  hello: 'poke around, everything does something',
}
