// A shared link carries the inputs in the URL fragment, compressed. Browsers never send the
// fragment to a server, so the crontab goes only to whoever opens the link.

export interface Shared {
  text: string
  /** The year that was checked. */
  year?: number
}

export const SHARE_LIMIT = 8_000

const b64url = (bytes: Uint8Array) => {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const unb64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  return new Uint8Array(await new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream)).arrayBuffer())
}

export async function toFragment(inputs: Shared): Promise<string> {
  const packed = b64url(await pipe(new TextEncoder().encode(JSON.stringify(inputs)), new CompressionStream('deflate-raw')))
  if (packed.length > SHARE_LIMIT) throw new Error(`This makes a link of ${packed.length} characters; links stop at ${SHARE_LIMIT}. Keep only the jobs you want to discuss.`)
  return `k=${packed}`
}

export async function fromFragment(hash: string): Promise<Shared | null> {
  const m = /^#?k=([A-Za-z0-9_-]+)$/.exec(hash)
  if (!m || m[1]!.length > SHARE_LIMIT) return null
  try {
    const bytes = await pipe(unb64url(m[1]!), new DecompressionStream('deflate-raw'))
    if (bytes.length > 400_000) return null
    const v = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
    const str = (x: unknown) => typeof x === 'string'
    if (!v || !str(v.text)) return null
    return Number.isInteger(v.year) && v.year >= 1970 && v.year <= 2100 ? { text: v.text, year: v.year } : { text: v.text }
  } catch {
    return null
  }
}
