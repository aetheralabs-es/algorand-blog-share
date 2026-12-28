export interface BlogFormat {
  id: string
  name: string
  prefix?: string
  where?: string
  match?(transaction: Record<string, unknown>): boolean
  latest?: false | ((transaction: Record<string, unknown>, ask: (address: string, prefix: string) => Promise<Record<string, unknown>[]>) => Promise<string | null>)
  parse(text: string): { slug: string; title: string; body: string; deleted: boolean } | null
  url(wallet: string, slug: string, tx: string): string
  from?(url: URL): { wallet: string; slug: string } | null
}
interface Known { tx: string; latest: string; author: string; site: string; format: string; slug: string }
export type BlogPost =
  | ({ status: 'ok'; title: string; excerpt: string; time: number; edited: boolean; url: string; where: string } & Known)
  | ({ status: 'removed' } & Known)
  | { status: 'unknown'; tx: string }
export interface Options { indexer?: string; fetch?: typeof fetch; formats?: BlogFormat[] }
export const INDEXER: string
export const PIXEL: string
export const FORMATS: BlogFormat[]
export function isTx(s: unknown): s is string
export function refOf(tx: string): string
export function parseRef(s: unknown): string | null
export function shareUrl(tx: string, base?: string): string
export function parseShare(hash: string | null | undefined): string | null
export function excerpt(body: string, max?: number): string
export function readPost(tx: string, options?: Options): Promise<BlogPost>
export function findPost(input: string, options?: Options): Promise<string | null>
