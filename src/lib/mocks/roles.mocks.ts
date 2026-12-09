import { ApiError } from '@/lib/api/errors'
import type { PageQuery, Role, SaveRoleRequest } from '@/types'
import { bodyOf, matches, paginate, type MockRoutes } from './helpers'
import { users } from './users.mocks'

const roles: Role[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'admin',
    description: 'Administration',
    scopes: ['apps:read', 'email', 'logs:read', 'openid', 'profile', 'roles:read', 'roles:write'],
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    name: 'support',
    description: 'Support : lecture des utilisateurs et du journal',
    scopes: ['email', 'logs:read', 'openid', 'profile', 'users:read'],
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    name: 'user',
    description: 'Compte standard',
    scopes: ['email', 'openid', 'profile'],
  },
]
const userRoleAssignments = new Set<string>([
  '00000000-0000-4000-8000-000000000001:00000000-0000-4000-8000-000000000001',
])

/** Mirrors the API validation (SaveRoleRequest) and the unique-name rule. */
function validate(body: Partial<SaveRoleRequest>, ignoreId?: string): SaveRoleRequest {
  const name = body.name?.trim() ?? ''
  if (!name || name.length > 100)
    throw new ApiError('The name is required (100 characters maximum).', 400)
  if ((body.description?.length ?? 0) > 500)
    throw new ApiError('The description must be 500 characters or fewer.', 400)
  if (roles.some((r) => r.id !== ignoreId && r.name.toLowerCase() === name.toLowerCase()))
    throw new ApiError(`A role named "${name}" already exists.`, 409)
  return {
    name,
    description: body.description?.trim() || null,
    scopes: [...new Set(body.scopes ?? [])].sort(),
  }
}

function find(id: string): Role {
  const role = roles.find((r) => r.id === id)
  if (!role) throw new ApiError('Role not found.', 404)
  return role
}

export const roleMocks: MockRoutes = {
  'QUERY /api/roles': (ctx) => {
    const { q = '', skip = 0, take = 20 } = bodyOf<PageQuery>(ctx)
    const filtered = roles.filter((r) => matches(`${r.name} ${r.description ?? ''}`, q))
    return paginate(filtered, { skip, take })
  },

  'GET /api/roles/:id': (ctx) => find(ctx.params.id!),

  'POST /api/roles': (ctx) => {
    const data = validate(bodyOf<SaveRoleRequest>(ctx))
    const role: Role = {
      id: crypto.randomUUID(),
      name: data.name,
      description: data.description ?? null,
      scopes: data.scopes ?? [],
    }
    roles.push(role)
    return role
  },

  'PUT /api/roles/:id': (ctx) => {
    const role = find(ctx.params.id!)
    const data = validate(bodyOf<SaveRoleRequest>(ctx), role.id)
    role.name = data.name
    role.description = data.description ?? null
    role.scopes = data.scopes ?? []
    return role
  },

  'DELETE /api/roles/:id': (ctx) => {
    const role = find(ctx.params.id!)
    roles.splice(roles.indexOf(role), 1)
    return undefined // 204 No Content
  },

  'QUERY /api/user-roles/:roleId': (ctx) => {
    const roleId = ctx.params.roleId!
    find(roleId)
    const { q = '', skip = 0, take = 20 } = bodyOf<PageQuery>(ctx)
    const assignedUsers = users
      .filter((user) => userRoleAssignments.has(`${user.id}:${roleId}`))
      .filter((user) => matches(`${user.email} ${user.id}`, q))
      .sort((a, b) => a.email.localeCompare(b.email))
    return paginate(assignedUsers, { skip, take })
  },

  'PUT /api/user-roles/:userId/:roleId': ({ params }) => {
    userRoleAssignments.add(`${params.userId}:${params.roleId}`)
  },

  'DELETE /api/user-roles/:userId/:roleId': ({ params }) => {
    userRoleAssignments.delete(`${params.userId}:${params.roleId}`)
  },
}
