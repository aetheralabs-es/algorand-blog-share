// Offline: a small fake indexer
import assert from 'node:assert/strict'; import * as B from '../blog-share.js'
const id = (c) => c.repeat(52), W = 'A'.repeat(58), X = 'B'.repeat(58), txs = [], add = (c, round, sender, text, off = 0) => txs.push({ id: id(c), sender, note: Buffer.from(text).toString('base64'), 'confirmed-round': round, 'intra-round-offset': off, 'round-time': 1700000000 + round })
const post = (o) => 'blog:j' + JSON.stringify(o); let page = 1000, calls = 0
const fetch = async (u) => {
  calls++; u = new URL(u); const m = /\/v2\/transactions\/(\w+)$/.exec(u.pathname); if (m) { const t = txs.find((x) => x.id === m[1]); return { ok: !!t, status: t ? 200 : 404, json: async () => ({ transaction: t }) } }
  const q = u.searchParams, pre = atob(q.get('note-prefix')), l = txs.filter((t) => (t.sender === q.get('address') || t.to === q.get('address')) && Buffer.from(t.note, 'base64').toString().startsWith(pre) && t['confirmed-round'] >= Number(q.get('min-round') ?? 0)), i = Number(q.get('next') ?? 0)
  return { ok: true, status: 200, json: async () => ({ transactions: l.slice(i, i + page), ...(i + page < l.length && { 'next-token': String(i + page) }) }) }
}, o = { fetch }
add('C', 10, W, post({ slug: 'hola', title: 'Hola ñ', body: 'Uno *fuerte* y [un enlace](https://x.test/a).\n\nDos' })); add('D', 20, W, post({ slug: 'hola', title: 'Hola 2', body: 'Nuevo' })); add('E', 20, W, post({ slug: 'hola', title: 'Hola 3', body: 'Más nuevo' }), 3)
add('F', 11, W, post({ slug: 'fuera', title: 'x' })); add('G', 30, W, post({ slug: 'fuera', deleted: true })); add('H', 12, W, post({ slug: '_blog', title: 'Mi blog' })); add('I', 13, W, 'blog:j{mal'); add('J', 14, W, 'otra cosa'); add('K', 15, W, post({ slug: 'solo', title: '<img src=x onerror=alert(1)>', body: 'a'.repeat(500), url: 'https://malo.test' }))
add('L', 99, X, post({ slug: 'hola', title: 'Impostor' })); txs.at(-1).to = W; add('M', 16, W, post({ title: 'Sin slug' }))
const ref = B.refOf(id('C')); assert.equal(ref.length, 57); assert.equal(B.parseRef(ref), id('C')); for (const x of ['blog:' + 'a'.repeat(52), 'blog:' + id('C') + 'A', ' ' + ref, 'hola', null, 5]) assert.equal(B.parseRef(x), null)
assert.equal(B.shareUrl(id('C')), 'https://pixelsuite.aetheralabs.es/#share=' + id('C')); assert.equal(B.parseShare('#share=' + id('C')), id('C')); for (const x of ['#share=x', '', null, '#share=' + id('C') + '&a=1', '#otra']) assert.equal(B.parseShare(x), null); assert.throws(() => B.shareUrl('x'))
let p = await B.readPost(id('C'), o); assert.deepEqual([p.status, p.title, p.latest, p.edited, p.author], ['ok', 'Hola 3', id('E'), true, W], 'newest version by the author, not by an impostor'); assert.equal(p.url, `https://www.1024blog.com/?wallet=${W}&post=hola`)
p = await B.readPost(id('E'), o); assert.equal(p.edited, false); page = 1; assert.equal((await B.readPost(id('C'), o)).title, 'Hola 3', 'follows pages'); page = 1000
assert.equal((await B.readPost(id('F'), o)).status, 'removed'); for (const c of ['H', 'I', 'J', 'Z']) assert.equal((await B.readPost(id(c), o)).status, 'unknown', c)
p = await B.readPost(id('K'), o); assert.equal(p.excerpt.length, 181); assert(p.url.startsWith('https://www.1024blog.com/')); assert.equal((await B.readPost(id('M'), o)).slug, 'home')
assert.equal(B.excerpt('Uno *fuerte* y [un enlace](https://x.test/a).\n\nDos snake_case_x 2*3*4'), 'Uno fuerte y un enlace. Dos snake_case_x 2*3*4')
const link = (w, s) => `https://1024blog.com/?wallet=${w}&post=${s}`; assert.equal(await B.findPost(link(W.toLowerCase(), 'hola'), o), id('E')); assert.equal(await B.findPost(link(W, 'fuera'), o), null); assert.equal(await B.findPost(ref, o), id('C')); for (const x of ['https://1024blog.com.malo.test/?wallet=' + W + '&post=hola', 'https://1024blog.com/', 'nada', '']) assert.equal(await B.findPost(x, o), null)
await assert.rejects(B.readPost('x', o)); await assert.rejects(B.readPost(id('C'), { fetch: async () => ({ ok: false, status: 500 }) }), /500/)
const otro = { id: 'otro', name: 'Otro', prefix: 'otro:j', parse: (t) => ({ slug: 'a', title: t.slice(6), body: '', deleted: false }), url: (w, s) => 'https://otro.test/' + w + s }; add('N', 40, W, 'otro:jTítulo'); assert.equal((await B.readPost(id('N'), { fetch, formats: [...B.FORMATS, otro] })).title, 'Título'); assert.equal((await B.readPost(id('N'), o)).status, 'unknown')
console.log('all good', calls)
