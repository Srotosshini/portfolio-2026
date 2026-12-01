// Art and research: the index. A little library in a shoebox.
//   exhibitions and talks  index cards in the card catalogue: open a drawer,
//                          pick a card
//   publications           books standing face out, each with a library pocket
//                          on its cover; the card in the pocket comes up
//   works                  framed on the wall, each with a typed museum label
// Click any of them and it comes up big, with its page beside it (and in the
// list view). Adding one is adding an entry; they appear in this order.
//
// slug     its address (#/research/<slug>); its files go in public/research/
// kind     'exhibition', 'talk', 'publication' or 'work'
// title    what it is called
// where    exhibition: the gallery and city; talk: the event; publication: the
//          journal, conference or book; work: where it has been shown (optional)
// when     a month and year, or just a year
// what     exhibition or talk: what you showed or did there
// authors  publication: everyone on it, in order (you included)
// medium   work: what it is made of ('ink and gouache on paper')
// size     work: how big it is ('30 × 40 cm')
// image    work: a photo of it, straight on and cropped to the edges of the
//          work (public/research/<slug>.jpg); it hangs in its frame
// frame    work: 'gold', 'black', 'oak' or 'white' (the drawn frame round it)
// pdf      publication: the paper itself (public/research/<slug>.pdf)
// blurb    a short paragraph in your own words
// images   photos: install shots, pages, details: [{ src, alt }]
// links    anywhere else it lives: [{ label, href }]

export const words = {
  kinds: { exhibition: 'Exhibition', talk: 'Talk', publication: 'Publication', work: 'Work' },
  // the headings in the list view
  headings: { exhibition: 'Exhibitions', talk: 'Talks', publication: 'Publications', work: 'Works' },
  // typed on the drawer labels of the card catalogue (the rest are A to Z)
  drawers: { exhibition: 'EXHIBITIONS', talk: 'TALKS' },
  facts: { where: 'Where', when: 'When', what: 'What I did', authors: 'Authors', medium: 'Medium', size: 'Size', shown: 'Shown at' },
  pdf: 'read it (PDF)',
  pdfSlot: 'the PDF goes here',
  imageSlot: 'a photo of it goes here',
  dateDue: 'DATE DUE', // printed on the library pockets
  quiet: 'quiet please', // the sign on the wall
}

const TODO = {
  blurb: 'TODO: a short paragraph about it, in your own words',
}

const shot = (slug, n, what) => ({ src: `research/${slug}-${n}.jpg`, alt: `TODO: describe ${what} ${n}` })

export const entries = [
  {
    slug: 'exhibition-1',
    kind: 'exhibition',
    title: 'TODO: the show’s title',
    where: 'TODO: the gallery, city',
    when: 'TODO: month year',
    what: 'TODO: what you showed',
    blurb: TODO.blurb,
    images: [shot('exhibition-1', 1, 'install shot'), shot('exhibition-1', 2, 'install shot')],
    links: [],
  },
  {
    slug: 'exhibition-2',
    kind: 'exhibition',
    title: 'TODO: the show’s title',
    where: 'TODO: the gallery, city',
    when: 'TODO: month year',
    what: 'TODO: what you showed',
    blurb: TODO.blurb,
    images: [shot('exhibition-2', 1, 'install shot')],
    links: [],
  },
  {
    slug: 'exhibition-3',
    kind: 'exhibition',
    title: 'TODO: the show’s title',
    where: 'TODO: the gallery, city',
    when: 'TODO: month year',
    what: 'TODO: what you showed',
    blurb: TODO.blurb,
    images: [shot('exhibition-3', 1, 'install shot')],
    links: [],
  },
  {
    slug: 'publication-1',
    kind: 'publication',
    title: 'TODO: the paper’s title',
    where: 'TODO: the journal or conference',
    when: 'TODO: year',
    authors: 'TODO: everyone on it, in order',
    pdf: 'research/publication-1.pdf',
    blurb: TODO.blurb,
    images: [],
    links: [],
  },
  {
    slug: 'publication-2',
    kind: 'publication',
    title: 'TODO: the paper’s title',
    where: 'TODO: the journal or conference',
    when: 'TODO: year',
    authors: 'TODO: everyone on it, in order',
    pdf: 'research/publication-2.pdf',
    blurb: TODO.blurb,
    images: [],
    links: [],
  },
  {
    slug: 'work-1',
    kind: 'work',
    title: 'TODO: the work’s title',
    when: 'TODO: year',
    medium: 'TODO: what it is made of',
    size: 'TODO: how big it is',
    image: 'research/work-1.jpg',
    frame: 'gold',
    blurb: TODO.blurb,
    images: [],
    links: [],
  },
  {
    slug: 'work-2',
    kind: 'work',
    title: 'TODO: the work’s title',
    when: 'TODO: year',
    medium: 'TODO: what it is made of',
    size: 'TODO: how big it is',
    image: 'research/work-2.jpg',
    frame: 'black',
    blurb: TODO.blurb,
    images: [],
    links: [],
  },
  {
    slug: 'work-3',
    kind: 'work',
    title: 'TODO: the work’s title',
    when: 'TODO: year',
    medium: 'TODO: what it is made of',
    size: 'TODO: how big it is',
    image: 'research/work-3.jpg',
    frame: 'oak',
    blurb: TODO.blurb,
    images: [],
    links: [],
  },
  {
    slug: 'work-4',
    kind: 'work',
    title: 'TODO: the work’s title',
    when: 'TODO: year',
    medium: 'TODO: what it is made of',
    size: 'TODO: how big it is',
    image: 'research/work-4.jpg',
    frame: 'white',
    blurb: TODO.blurb,
    images: [],
    links: [],
  },
]
