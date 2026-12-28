// Reads a real 1024blog post from MainNet
import assert from 'node:assert/strict'; import { findPost, readPost } from '../blog-share.js'
const tx = await findPost('https://www.1024blog.com/?wallet=IAQO5CYLR66KVNFVUBCMI7GFMXRNZAF7U54LS3J2RC2DFYNXBKSZOGLFIM&post=comments-are-here'); const p = await readPost(tx); assert.equal(p.status, 'ok'); assert.equal(p.slug, 'comments-are-here'); console.log(p)
console.log((await readPost('PONIUUWJFFMNBKQ72ASWOW7DLVPEWBBIWAP263OHRNS4CMYCUBXA')).status)
