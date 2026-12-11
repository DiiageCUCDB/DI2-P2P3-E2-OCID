import { ApiError } from '@/lib/api/errors'
import type { Scope, ScopeFilter } from '@/types'
import { bodyOf, matches, type MockRoutes } from './helpers'

// Same catalogue as the API seed (`DbInitializer.ScopeCatalog`).
const scopes: Scope[] = [
  ['openid', 'Connexion OpenID Connect'],
  ['profile', 'Informations de profil'],
  ['email', 'Adresse e-mail'],
  ['offline_access', 'Refresh tokens'],
  ['users:read', 'Lire les utilisateurs'],
  ['users:write', 'Créer et modifier les utilisateurs'],
  ['roles:read', 'Lire les rôles'],
  ['roles:write', 'Créer et modifier les rôles'],
  ['apps:read', 'Lire les applications'],
  ['apps:write', 'Créer et modifier les applications'],
  ['logs:read', "Lire le journal d'audit"],
  ['admin:read', "Lire les ressources d'administration"],
  ['admin:write', "Créer et modifier les ressources d'administration"],
  ['admin:delete', "Supprimer les ressources d'administration"],
  ['account:read', 'Lire les informations du compte'],
].map(([name, description], i) => ({
  id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`,
  name: name!,
  description: description!,
}))

const byName = (a: Scope, b: Scope) => a.name.localeCompare(b.name)

// Same routes as the API: read only.
export const scopeMocks: MockRoutes = {
  'GET /api/scopes': () => [...scopes].sort(byName),

  'QUERY /api/scopes': (ctx) => {
    const { name = '', description = '' } = bodyOf<ScopeFilter>(ctx)
    return scopes
      .filter((s) => matches(s.name, name) && matches(s.description ?? '', description))
      .sort(byName)
  },

  'GET /api/scopes/:id': (ctx) => {
    const scope = scopes.find((s) => s.id === ctx.params.id)
    if (!scope) throw new ApiError('Not Found', 404)
    return scope
  },
}
