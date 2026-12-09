import type { ScopeOption } from '@/types'

/**
 * Scope names accepted by the API for direct user, role and application grants.
 *
 * Mirror of `ScopeCatalog` in the API's `DbInitializer`: the API has no endpoint that lists scopes yet, and it
 * rejects (400) any name it does not know. Replace this with a call to the API once such an endpoint exists.
 */
export const SCOPE_CATALOG: readonly ScopeOption[] = [
  { name: 'openid', description: 'OpenID Connect sign-in' },
  { name: 'profile', description: 'Profile information' },
  { name: 'email', description: 'Email address' },
  { name: 'offline_access', description: 'Refresh tokens' },
  { name: 'users:read', description: 'Read users' },
  { name: 'users:write', description: 'Create and edit users' },
  { name: 'roles:read', description: 'Read roles' },
  { name: 'roles:write', description: 'Create and edit roles' },
  { name: 'apps:read', description: 'Read applications' },
  { name: 'apps:write', description: 'Create and edit applications' },
  { name: 'logs:read', description: 'Read the audit log' },
  { name: 'admin:read', description: 'Read administrative resources' },
  { name: 'admin:write', description: 'Create and edit administrative resources' },
  { name: 'admin:delete', description: 'Delete administrative resources' },
  { name: 'account:read', description: 'Read account information' },
]

/** Text shown for a scope name that is not in the catalogue (e.g. created directly in the database). */
const UNKNOWN_SCOPE_DESCRIPTION = 'Custom scope'

/** Describes one scope name, falling back to a generic text for names outside the catalogue. */
export function describeScope(name: string): ScopeOption {
  return (
    SCOPE_CATALOG.find((scope) => scope.name === name) ?? {
      name,
      description: UNKNOWN_SCOPE_DESCRIPTION,
    }
  )
}

/** The catalogue plus any selected names it does not contain, so they stay visible and can be unticked. */
export function scopeOptionsFor(selected: readonly string[]): ScopeOption[] {
  const known = new Set(SCOPE_CATALOG.map((scope) => scope.name))
  const extras = selected.filter((name) => !known.has(name)).map(describeScope)
  return [...SCOPE_CATALOG, ...extras]
}
