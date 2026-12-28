# Algorand blog share

*[Español](README.es.md)*

Some blogs keep their posts in Algorand transaction notes. This small module reads one of those posts from the blockchain and returns what a card needs: title, excerpt, author, date and link.

It also defines a 57-byte reference to a post, short enough for on-chain feeds. No server, no contract and no dependencies.

## Add a "Share on Pixel" button to your blog

A plain link with the transaction ID of the post:

```html
<a href="https://pixelsuite.aetheralabs.es/#share=TRANSACTION_ID">Share on Pixel</a>
```

It opens the [Pixel Suite](https://pixelsuite.aetheralabs.es) feed with a draft. Nothing is published until the reader signs.

## Read a post

```js
import { findPost, readPost, refOf } from './blog-share.js'

const tx = await findPost('https://www.1024blog.com/?wallet=…&post=…')
if (tx) {
  const post = await readPost(tx)
  // { status: 'ok', title, excerpt, author, site, time, edited, url, … }
  refOf(tx) // 'blog:' + transaction ID
}
```

`status` is `ok`, `removed` (the author deleted the post) or `unknown`. If the author edited the post, you get the newest version.

Text comes from the blockchain, where anyone can write. Show it with `textContent`, never as HTML.

## Supported blogs

| Blog | Notes start with |
|---|---|
| [1024blog](https://www.1024blog.com) | `blog:j` |
| [AlgoBlog](https://github.com/mitchhall16/algoblog) | `{"app":"ALGOBLOG"` |
| [Blocknote](https://github.com/Livaa/Blocknote) | `{"version":0.`, public texts only. The card shows the title |
| [AgorHash](https://github.com/bafio89/agorhash) | Transfers of its token to its account |

The last three have no web page for each post, so their cards link to the transaction in an explorer. You can also paste the link to a transaction from Allo, Lora or Pera Explorer.

To add yours, open an issue or a pull request with a new entry in `FORMATS`, in [blog-share.js](blog-share.js). It needs the note prefix, how to read the title and text, and the address where people read the post. Links are always built from that address, never taken from the note, so a post cannot send readers to another site.

It only works when the title and text can be read from Algorand itself.

## Try it

Open **[the test page](https://aetheralabs-es.github.io/algorand-blog-share/)** and paste the link to a post. To run your own copy, serve this folder with any static web server.

- `node test/test.mjs`: offline tests. Needs Node 22 or later.
- `node test/live.mjs`: reads real MainNet posts.

## Limits

- Data comes from a public indexer (Nodely by default). You can pass your own with `{ indexer }`.
- It looks through up to 10,000 notes per blog to find the newest version.

## License

MIT. Independent project by Aethera Labs, not affiliated with the blogs listed.
