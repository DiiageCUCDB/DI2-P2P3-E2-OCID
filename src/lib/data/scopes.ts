import type { Scope, ScopeOption } from '@/types'

/** Text shown for a selected scope name not returned by the API. */
const UNKNOWN_SCOPE_DESCRIPTION = 'Custom scope'

const SCOPE_DESCRIPTIONS: Record<string, string> = {
  openid: 'OpenID Connect sign-in',
  profile: 'Profile information',
  email: 'Email address',
  offline_access: 'Refresh tokens',
  'users:read': 'Read users',
  'users:write': 'Create and edit users',
  'roles:read': 'Read roles',
  'roles:write': 'Create and edit roles',
  'apps:read': 'Read applications',
  'apps:write': 'Create and edit applications',
  'logs:read': 'Read the audit log',
  'admin:read': 'Read administrative resources',
  'admin:write': 'Create and edit administrative resources',
  'admin:delete': 'Delete administrative resources',
  'account:read': 'Read account information',
}

/** Description shown for scope names in role and application summaries. */
export function describeScope(name: string): ScopeOption {
  return { name, description: SCOPE_DESCRIPTIONS[name] ?? UNKNOWN_SCOPE_DESCRIPTION }
}

/** API scopes plus any selected names not returned by the API, so they stay visible and can be unticked. */
export function scopeOptionsFor(scopes: readonly Scope[], selected: readonly string[]): ScopeOption[] {
  const options = scopes.map((scope) => ({
    name: scope.name,
    description: scope.description ?? UNKNOWN_SCOPE_DESCRIPTION,
  }))
  const known = new Set(options.map((scope) => scope.name))
  const extras = selected
    .filter((name) => !known.has(name))
    .map((name) => ({ name, description: UNKNOWN_SCOPE_DESCRIPTION }))
  return [...options, ...extras]
}
