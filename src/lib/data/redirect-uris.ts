import { APPLICATION_REDIRECT_URI_MAX, APPLICATION_REDIRECT_URIS_MAX } from './constants'

/** Hosts on which plain `http` is accepted (local development), as in the API. */
const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])

/** Splits the "one URI per line" text of the form: trims, drops blank lines and duplicates. */
export function parseRedirectUris(text: string): string[] {
  return [
    ...new Set(
      text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    ),
  ]
}

/**
 * Mirror of the API rule (RFC 6749 §3.1.2 + OAuth best practice): an absolute URI without fragment,
 * in `https`, or in `http` on a loopback host only.
 */
export function isValidRedirectUri(value: string): boolean {
  if (value.length > APPLICATION_REDIRECT_URI_MAX || value.includes('#')) return false

  let uri: URL
  try {
    uri = new URL(value)
  } catch {
    return false
  }
  return uri.protocol === 'https:' || (uri.protocol === 'http:' && LOOPBACK_HOSTS.has(uri.hostname))
}

/** Validation message for a list of redirect URIs, or `undefined` when the list is accepted by the API. */
export function redirectUrisError(uris: readonly string[]): string | undefined {
  if (uris.length > APPLICATION_REDIRECT_URIS_MAX)
    return `At most ${APPLICATION_REDIRECT_URIS_MAX} redirect URIs are allowed.`

  const invalid = uris.filter((uri) => !isValidRedirectUri(uri))
  if (invalid.length)
    return `Invalid redirect URI: ${invalid.join(', ')}. Use https (http on localhost only), without "#".`

  return undefined
}
