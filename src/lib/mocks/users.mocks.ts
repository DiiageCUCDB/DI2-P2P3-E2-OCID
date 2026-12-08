import { ApiError } from '@/lib/api/errors'
import type { ApiUser, CreateUserRequest, PageQuery, UpdateUserRequest } from '@/types'
import { bodyOf, matches, paginate, type MockRoutes } from './helpers'

const users: ApiUser[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    email: 'sophie.martin@example.com',
    isOverlord: true,
    createdAt: '2026-12-01T10:00:00Z',
    updatedAt: '2026-12-01T10:00:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    email: 'alex.dupont@example.com',
    isOverlord: false,
    createdAt: '2026-11-18T14:30:00Z',
    updatedAt: '2026-11-18T14:30:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    email: 'jamie.chen@example.com',
    isOverlord: false,
    createdAt: '2026-10-04T08:15:00Z',
    updatedAt: '2026-10-04T08:15:00Z',
  },
]

function findUser(id: string): ApiUser {
  const user = users.find((item) => item.id === id)
  if (!user) throw new ApiError('User not found.', 404)
  return user
}

function validateEmail(email: string | undefined): string {
  const value = email?.trim() ?? ''
  if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    throw new ApiError('Enter a valid email address.', 400)
  }
  return value
}

function ensureUniqueEmail(email: string, ignoreId?: string): void {
  if (users.some((user) => user.id !== ignoreId && user.email.toLowerCase() === email.toLowerCase())) {
    throw new ApiError('A user with this email address already exists.', 409)
  }
}

export const userMocks: MockRoutes = {
  'QUERY /api/users': (ctx) => {
    const { q = '', skip = 0, take = 20 } = bodyOf<PageQuery>(ctx)
    return paginate(
      users.filter((user) => matches(user.email, q)).sort((a, b) => a.email.localeCompare(b.email)),
      { skip, take },
    )
  },

  'GET /api/users/:id': (ctx) => findUser(ctx.params.id!),

  'POST /api/users': (ctx) => {
    const body = bodyOf<CreateUserRequest>(ctx)
    const email = validateEmail(body.email)
    if (!body.password?.trim()) throw new ApiError('A password is required.', 400)
    ensureUniqueEmail(email)

    const now = new Date().toISOString()
    const user: ApiUser = {
      id: crypto.randomUUID(),
      email,
      isOverlord: body.isOverlord ?? false,
      createdAt: now,
      updatedAt: now,
    }
    users.push(user)
    return user
  },

  'PUT /api/users/:id': (ctx) => {
    const user = findUser(ctx.params.id!)
    const body = bodyOf<UpdateUserRequest>(ctx)
    const email = validateEmail(body.email)
    ensureUniqueEmail(email, user.id)
    user.email = email
    user.isOverlord = body.isOverlord ?? user.isOverlord
    user.updatedAt = new Date().toISOString()
    return user
  },

  'DELETE /api/users/:id': (ctx) => {
    const user = findUser(ctx.params.id!)
    users.splice(users.indexOf(user), 1)
    return undefined
  },
}