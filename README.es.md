# Compartir blogs de Algorand

*[English](README.md)*

Algunos blogs guardan sus entradas en las notas de las operaciones de Algorand. Este pequeño módulo lee una de esas entradas en la cadena y devuelve lo que necesita una tarjeta: título, resumen, autor, fecha y enlace.

También define una referencia de 57 bytes a una entrada, lo bastante corta para un feed en la cadena. Sin servidor, sin contrato y sin dependencias.

## Pon el botón «Compartir en Pixel» en tu blog

Es un enlace normal con el identificador de la operación de la entrada:

```html
<a href="https://pixelsuite.aetheralabs.es/#share=TRANSACTION_ID">Compartir en Pixel</a>
```

Abre el feed de [Pixel Suite](https://pixelsuite.aetheralabs.es) con un borrador. No se publica nada hasta que la persona firma.

## Leer una entrada

```js
import { findPost, readPost, refOf } from './blog-share.js'

const tx = await findPost('https://www.1024blog.com/?wallet=…&post=…')
if (tx) {
  const post = await readPost(tx)
  // { status: 'ok', title, excerpt, author, site, time, edited, url, … }
  refOf(tx) // 'blog:' + identificador de la operación
}
```

`status` vale `ok`, `removed` (el autor la borró) o `unknown`. Si el autor la corrigió, se devuelve la versión más reciente.

El texto viene de la cadena, donde puede escribir cualquiera. Muéstralo con `textContent`, nunca como HTML.

## Blogs compatibles

| Blog | Sus notas empiezan por |
|---|---|
| [1024blog](https://www.1024blog.com) | `blog:j` |
| [AlgoBlog](https://github.com/mitchhall16/algoblog) | `{"app":"ALGOBLOG"` |
| [Blocknote](https://github.com/Livaa/Blocknote) | `{"version":0.`, solo textos públicos. La tarjeta muestra el título |
| [AgorHash](https://github.com/bafio89/agorhash) | Envíos de su token a su cuenta |

Los tres últimos no tienen una página web para cada entrada, así que su tarjeta enlaza a la transacción en un explorador. También puedes pegar el enlace a una transacción de Allo, Lora o Pera Explorer.

Para añadir el tuyo, abre una incidencia o una propuesta de cambio con una entrada nueva en `FORMATS`, en [blog-share.js](blog-share.js). Hace falta el prefijo de las notas, cómo leer el título y el texto, y la dirección donde se lee la entrada. Los enlaces se construyen siempre con esa dirección, nunca se toman de la nota, para que una entrada no pueda llevar a otro sitio.

Solo funciona si el título y el texto se pueden leer en la propia Algorand.

## Pruébalo

Abre **[la página de prueba](https://aetheralabs-es.github.io/algorand-blog-share/?lang=es)** y pega el enlace de una entrada. Para usar tu propia copia, sirve esta carpeta con cualquier servidor web estático.

- `node test/test.mjs`: pruebas sin conexión. Necesita Node 22 o posterior.
- `node test/live.mjs`: lee entradas reales de MainNet.

## Límites

- Los datos vienen de un indexador público (Nodely por defecto). Puedes indicar otro con `{ indexer }`.
- Revisa hasta 10.000 notas por blog para encontrar la versión más reciente.

## Licencia

MIT. Proyecto independiente de Aethera Labs, sin relación con los blogs de la lista.
