import './style.css'
import games from './games.json'

const TAG_ORDER = [
  'Ambiance',
  'Coopératif',
  'En équipe',
  'Stratégie',
  'Bluff',
  'Cartes',
  'Mots & idées',
  'Quiz',
  'Rapide',
  'Grand groupe',
  'Jouable à 2',
]

const els = {
  search: document.getElementById('search'),
  tags: document.getElementById('tags'),
  grid: document.getElementById('grid'),
  count: document.getElementById('count'),
  reset: document.getElementById('reset'),
  empty: document.getElementById('empty'),
  dialog: document.getElementById('no-video'),
  dialogTitle: document.getElementById('no-video-title'),
  dialogText: document.getElementById('no-video-text'),
}

const state = { query: '', tags: new Set() }

const normalize = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const allTags = [...new Set(games.flatMap((g) => g.tags))].sort((a, b) => {
  const ia = TAG_ORDER.indexOf(a)
  const ib = TAG_ORDER.indexOf(b)
  return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b, 'fr')
})

const icons = {
  clock:
    '<svg class="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  users:
    '<svg class="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/></svg>',
  play: '<svg class="size-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
}

function renderTags() {
  els.tags.innerHTML = allTags
    .map((tag) => {
      const active = state.tags.has(tag)
      return `<button type="button" data-tag="${escape(tag)}" aria-pressed="${active}"
        class="shrink-0 rounded-full border px-3 py-1.5 text-sm whitespace-nowrap transition-colors ${
          active
            ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
            : 'border-stone-300 bg-white text-stone-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300'
        }">${escape(tag)}</button>`
    })
    .join('')
}

function card(game, index) {
  const img = game.image
    ? `<img src="${import.meta.env.BASE_URL}${escape(game.image)}" alt="" loading="lazy" class="size-full object-contain p-2" />`
    : ''
  const badge = game.video_url
    ? `<span class="absolute right-2 bottom-2 flex items-center gap-1 rounded-full bg-red-600 px-2 py-1 text-[11px] font-semibold text-white shadow">${icons.play}Règles</span>`
    : game.no_rules
      ? ''
      : `<span class="absolute right-2 bottom-2 rounded-full bg-stone-800 px-2 py-1 text-[11px] font-semibold text-white shadow">Pas de vidéo</span>`
  const meta = [
    `<span class="inline-flex items-center gap-1">${icons.clock}${escape(game.duration)}</span>`,
    `<span class="inline-flex items-center gap-1">${icons.users}${escape(game.players)}</span>`,
    game.age ? `<span>${game.age}+ ans</span>` : '',
  ].join('')
  const body = `
    <div class="relative aspect-square bg-white">${img}${badge}</div>
    <div class="flex flex-1 flex-col gap-1.5 p-3">
      <h2 class="leading-tight font-semibold">${escape(game.name)}</h2>
      <p class="flex flex-wrap gap-x-2.5 gap-y-0.5 text-xs text-stone-500 dark:text-stone-400">${meta}</p>
      ${
        game.owner
          ? `<p class="mt-auto pt-1 text-xs text-stone-500 dark:text-stone-400">Amené par <span class="font-medium text-stone-700 dark:text-stone-300">${escape(game.owner)}</span></p>`
          : ''
      }
    </div>`
  const base =
    'flex h-full w-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white text-left dark:border-stone-800 dark:bg-stone-900'
  const cls = `${base} transition hover:border-stone-400 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 active:scale-[0.98] dark:hover:border-stone-600 dark:focus-visible:outline-stone-100`
  let inner
  if (game.video_url) {
    inner = `<a href="${escape(game.video_url)}" target="_blank" rel="noopener" class="${cls}" aria-label="${escape(game.name)} : voir la vidéo des règles">${body}</a>`
  } else if (game.no_rules) {
    inner = `<div class="${base}">${body}</div>`
  } else {
    inner = `<button type="button" data-index="${index}" class="${cls}" aria-label="${escape(game.name)} : pas de vidéo">${body}</button>`
  }
  return `<li>${inner}</li>`
}

function render() {
  const q = normalize(state.query)
  const filtered = games
    .map((g, i) => [g, i])
    .filter(([g]) => (!q || normalize(g.name).includes(q)) && [...state.tags].every((t) => g.tags.includes(t)))

  els.grid.innerHTML = filtered.map(([g, i]) => card(g, i)).join('')
  els.empty.classList.toggle('hidden', filtered.length > 0)
  const filtering = q || state.tags.size > 0
  els.count.textContent = filtering
    ? `${filtered.length} jeu${filtered.length > 1 ? 'x' : ''} sur ${games.length}`
    : `${games.length} jeux`
  els.reset.classList.toggle('hidden', !filtering)
}

els.search.addEventListener('input', (e) => {
  state.query = e.target.value
  render()
})

els.tags.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-tag]')
  if (!btn) return
  const tag = btn.dataset.tag
  state.tags.has(tag) ? state.tags.delete(tag) : state.tags.add(tag)
  renderTags()
  render()
})

els.reset.addEventListener('click', () => {
  state.query = ''
  state.tags.clear()
  els.search.value = ''
  renderTags()
  render()
})

els.grid.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-index]')
  if (!btn) return
  const game = games[Number(btn.dataset.index)]
  els.dialogTitle.textContent = game.name
  els.dialogText.innerHTML = game.owner
    ? `Demandez à <strong>${escape(game.owner)}</strong> de vous expliquer les règles !`
    : 'Demandez autour de vous de vous expliquer les règles !'
  els.dialog.showModal()
})

// Close the popup when tapping the backdrop.
els.dialog.addEventListener('click', (e) => {
  if (e.target === els.dialog) els.dialog.close()
})

renderTags()
render()
