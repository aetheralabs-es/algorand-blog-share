import { findPost, readPost, refOf, shareUrl } from './blog-share.js'
const T = {
  h: ['Share a blog post that lives on Algorand', 'Comparte una entrada de blog guardada en Algorand'], p: ['Paste the link to a post. It is read from the blockchain and turned into a card, ready to share on Pixel Suite.', 'Pega el enlace de una entrada. Se lee de la cadena y se convierte en una tarjeta lista para compartir en Pixel Suite.'],
  l: ['Post link or transaction ID', 'Enlace de la entrada o identificador de la operación'], b: ['Show the card', 'Ver la tarjeta'], h2: ['Add the button to your blog', 'Pon el botón en tu blog'], p2: ['It is a plain link with the transaction ID of the post. No script needed.', 'Es un enlace normal con el identificador de la operación de la entrada. No hace falta ningún programa.'],
  p3: ['Opening it only prepares a draft. Nothing is published until the reader signs.', 'Al abrirlo solo se prepara un borrador. No se publica nada hasta que la persona firma.'], w: ['Reading Algorand…', 'Leyendo Algorand…'], no: ['No blog post found there. This works with 1024blog, AlgoBlog, Blocknote and AgorHash.', 'Ahí no hay ninguna entrada de blog. Funciona con 1024blog, AlgoBlog, Blocknote y AgorHash.'], re: ['The author removed this post.', 'El autor retiró esta entrada.'],
  er: ['Algorand could not be read right now. Try again in a moment.', 'No se ha podido leer Algorand. Prueba dentro de un momento.'], s: ['Share on Pixel', 'Compartir en Pixel'], r: ['Read on {s}', 'Leer en {s}'], e: ['updated', 'actualizada'], k: ['What the feed stores ({n} bytes):', 'Lo que guarda el feed ({n} bytes):'],
}
const $ = (i) => document.getElementById(i), q = new URLSearchParams(location.search); let L = (q.get('lang') ?? navigator.language).startsWith('es') ? 1 : 0, last = null, turn = 0
const t = (k, d = {}) => T[k][L].replace(/\{(\w)\}/g, (_, x) => d[x]), el = (tag, a, ...c) => { const e = document.createElement(tag); Object.assign(e, a); e.append(...c); return e }
function show() {
  document.documentElement.lang = L ? 'es' : 'en'; $('lang').textContent = L ? 'English' : 'Español'; for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t)
  const tx = last?.tx ?? 'TRANSACTION_ID'; $('code').textContent = `<a href="https://pixelsuite.aetheralabs.es/#share=${tx}">${t('s')}</a>`
  if (!last) return $('out').replaceChildren(); if (last.msg) return $('out').replaceChildren(el('p', {}, t(last.msg)))
  const d = new Date(last.time * 1000).toLocaleDateString(L ? 'es' : 'en', { dateStyle: 'long' })
  $('out').replaceChildren(el('article', {}, el('div', { className: 'mut' }, `${last.site} · ${d}${last.edited ? ' · ' + t('e') : ''}`), el('h3', {}, last.title), last.excerpt ? el('p', {}, last.excerpt) : '', el('a', { href: last.url, target: '_blank', rel: 'noopener' }, t('r', { s: last.where }))), el('a', { className: 'go', href: shareUrl(last.tx), target: '_blank', rel: 'noopener' }, t('s')), el('p', { className: 'mut' }, t('k', { n: refOf(last.tx).length }), el('br', {}), refOf(last.tx)))
}
async function look(v) {
  const me = ++turn; last = { msg: 'w' }; show(); let r
  try { const tx = await findPost(v); const p = tx && await readPost(tx); r = !p || p.status === 'unknown' ? { msg: 'no' } : p.status === 'removed' ? { msg: 're' } : p } catch { r = { msg: 'er' } } if (me === turn) { last = r; show() }
}
$('f').onsubmit = (e) => { e.preventDefault(); if ($('q').value.trim()) look($('q').value) }; $('lang').onclick = () => { L = 1 - L; show() }; show(); if (q.get('post')) { $('q').value = q.get('post'); look(q.get('post')) }
