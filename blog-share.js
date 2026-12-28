// Reads blog posts stored in Algorand transaction notes and builds the short reference that shares them.
// No dependencies. Everything returned is plain text: put it on a page with textContent, never innerHTML.
export const INDEXER = 'https://mainnet-idx.4160.nodely.dev', PIXEL = 'https://pixelsuite.aetheralabs.es/'
const TX = /^[A-Z2-7]{52}$/, WALLET = /^[A-Z2-7]{58}$/, PAGES = 10
export const isTx = (s) => typeof s === 'string' && TX.test(s)

// The reference is 57 bytes: "blog:" and the transaction id
export const refOf = (tx) => { if (!isTx(tx)) throw new TypeError('not a transaction id'); return 'blog:' + tx }
export const parseRef = (s) => (typeof s === 'string' && s.startsWith('blog:') && isTx(s.slice(5)) ? s.slice(5) : null)
// After "#", so the browser never sends it to the server. Opening it only prepares a draft
export const shareUrl = (tx, base = PIXEL) => { refOf(tx); const u = new URL(base); u.hash = 'share=' + tx; return u.href }
export const parseShare = (hash) => { const m = /^#?share=([A-Z2-7]{52})$/.exec(hash ?? ''); return m && m[1] }

const obj = (s) => { try { const o = JSON.parse(s); return o && typeof o === 'object' && !Array.isArray(o) ? o : null } catch { return null } }, str = (v) => (typeof v === 'string' ? v.trim() : '')
// One entry per blog platform. Links are built here, never taken from the note, so a post cannot send readers to a site of its choice.
//   prefix     how its notes start
//   parse      note → { slug, title, body, deleted } or null when it is not a post. The newest note with the same slug is the current version
//   url        where people read it
//   from       optional: its own links → { wallet, slug }
export const FORMATS = [
  {
    id: '1024blog', name: '1024blog', prefix: 'blog:j',
    parse(text) {
      const o = obj(text.slice(this.prefix.length)); if (!o || (typeof o.slug === 'string' && o.slug.startsWith('_'))) return null
      const slug = typeof o.slug === 'string' && /^[a-z0-9][a-z0-9-]{0,47}$/.test(o.slug) ? o.slug : 'home', deleted = o.deleted === true; if (!deleted && !str(o.title)) return null
      return { slug, title: deleted ? '' : str(o.title), body: deleted ? '' : str(o.body), deleted }
    },
    url: (wallet, slug) => 'https://www.1024blog.com/?' + new URLSearchParams({ wallet, post: slug }),
    from(u) { if (!/^(www\.)?1024blog\.com$/.test(u.hostname)) return null; const wallet = (u.searchParams.get('wallet') ?? '').trim().toUpperCase(), slug = u.searchParams.get('post'); return WALLET.test(wallet) && slug ? { wallet, slug } : null },
  },
]

const utf8 = new TextDecoder(), note = (t) => { try { return utf8.decode(Uint8Array.from(atob(t.note ?? ''), (c) => c.charCodeAt(0))) } catch { return '' } }
const later = (a, b) => !b || a['confirmed-round'] > b['confirmed-round'] || (a['confirmed-round'] === b['confirmed-round'] && (a['intra-round-offset'] ?? 0) > (b['intra-round-offset'] ?? 0))
const from = (o = {}) => ({ indexer: (o.indexer ?? INDEXER).replace(/\/$/, ''), get: o.fetch ?? ((...a) => fetch(...a)), formats: o.formats ?? FORMATS })
async function json(o, path) {
  const r = await o.get(o.indexer + path, { signal: AbortSignal.timeout(12_000) }); if (r.status === 404) return null
  if (!r.ok) throw new Error('indexer ' + r.status); return r.json()
}
async function newest(o, f, wallet, slug, since) {
  let best = null, next = ''
  for (let i = 0; i < PAGES; i++) {
    const q = new URLSearchParams({ address: wallet, 'address-role': 'sender', 'note-prefix': btoa(f.prefix), limit: '1000', ...(since && { 'min-round': String(since) }), ...(next && { next }) }), d = await json(o, '/v2/transactions?' + q), l = d?.transactions ?? []
    for (const t of l) { if (t.sender !== wallet) continue; const p = f.parse(note(t)); if (p?.slug === slug && later(t, best?.t)) best = { t, p } }
    next = d?.['next-token']; if (!next || !l.length) break
  }
  return best
}

/** Plain summary, without formatting marks */
export function excerpt(body, max = 180) {
  const s = body.replace(/\[([^\[\]\n]{1,200})\]\(https?:\/\/[^\s()]+\)/g, '$1').replace(/(^|\s)([*_])(\S(?:[^\n]*?\S)?)\2(?=\s|[.,;:!?)]|$)/g, '$1$3').replace(/\s+/g, ' ').trim(), c = [...s]
  return c.length > max ? c.slice(0, max).join('').trimEnd() + '…' : s
}

/** Current version of the post behind a transaction id. status: 'ok', 'removed' or 'unknown' (not found, or not a blog we know) */
export async function readPost(tx, options) {
  if (!isTx(tx)) throw new TypeError('not a transaction id'); const o = from(options), t = (await json(o, '/v2/transactions/' + tx))?.transaction; if (!t?.note) return { status: 'unknown', tx }
  const text = note(t), f = o.formats.find((x) => text.startsWith(x.prefix)), p = f?.parse(text); if (!p) return { status: 'unknown', tx }
  const n = (await newest(o, f, t.sender, p.slug, t['confirmed-round'])) ?? { t, p }, base = { tx, latest: n.t.id, author: t.sender, site: f.name, format: f.id, slug: p.slug }
  if (n.p.deleted) return { status: 'removed', ...base }
  return { status: 'ok', ...base, title: [...n.p.title].slice(0, 200).join(''), excerpt: excerpt(n.p.body), time: n.t['round-time'], edited: n.t.id !== tx, url: f.url(t.sender, p.slug) }
}

/** Transaction id from an id, a "blog:" reference or a link to a post. null when there is nothing to share */
export async function findPost(input, options) {
  const s = String(input ?? '').trim(); if (isTx(s)) return s; if (parseRef(s)) return parseRef(s)
  let u; try { u = new URL(s) } catch { return null } const o = from(options)
  for (const f of o.formats) { const x = f.from?.(u); if (x) { const n = await newest(o, f, x.wallet, x.slug); return n && !n.p.deleted ? n.t.id : null } }
  return null
}
