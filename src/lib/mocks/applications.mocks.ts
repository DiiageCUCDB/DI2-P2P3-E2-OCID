import { ApiError } from '@/lib/api/errors'
import { APPLICATION_NAME_MAX } from '@/lib/data/constants'
import { redirectUrisError } from '@/lib/data/redirect-uris'
import type {
  Application,
  ApplicationCredentials,
  CreateApplicationRequest,
  PageQuery,
  UpdateApplicationRequest,
} from '@/types'
import { bodyOf, matches, paginate, type MockRoutes } from './helpers'

const CREATED_AT = '2026-12-01T10:00:00Z'

const applications: Application[] = [
  {
    id: '00000000-0000-4000-8000-0000000000a1',
    name: 'Admin Dashboard',
    clientId: 'admin-dashboard',
    isConfidential: true,
    isFirstParty: true,
    redirectUris: ['https://localhost:5173/callback'],
    scopes: ['apps:read', 'apps:write', 'email', 'logs:read', 'openid', 'profile'],
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
  },
  {
    id: '00000000-0000-4000-8000-0000000000a2',
    name: 'Internal CRM',
    clientId: 'internal-crm',
    isConfidential: true,
    isFirstParty: true,
    redirectUris: ['https://crm.localhost/callback'],
    scopes: ['email', 'offline_access', 'openid', 'profile', 'users:read'],
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
  },
  {
    id: '00000000-0000-4000-8000-0000000000a3',
    name: 'Public Demo App',
    clientId: 'public-demo',
    isConfidential: false,
    isFirstParty: false,
    redirectUris: ['http://localhost:3000/callback'],
    scopes: ['email', 'openid', 'profile'],
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
  },
]

const randomHex = (bytes: number) =>
  Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('')

/** Same shape as the API secret: 43 base64url characters. */
const randomSecret = () =>
  btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

/** Mirrors the API validation (name, redirect URIs) and its normalisation (trim, dedupe, sort). */
function validate(body: Partial<UpdateApplicationRequest>): Required<UpdateApplicationRequest> {
  const name = body.name?.trim() ?? ''
  if (!name || name.length > APPLICATION_NAME_MAX)
    throw new ApiError(`The name is required (${APPLICATION_NAME_MAX} characters maximum).`, 400)

  const redirectUris = [...new Set((body.redirectUris ?? []).map((u) => u.trim()).filter(Boolean))]
  const uriError = redirectUrisError(redirectUris)
  if (uriError) throw new ApiError(uriError, 400)

  return {
    name,
    isFirstParty: body.isFirstParty ?? false,
    redirectUris: redirectUris.sort(),
    scopes: [...new Set(body.scopes ?? [])].sort(),
  }
}

function find(id: string): Application {
  const application = applications.find((a) => a.id === id)
  if (!application) throw new ApiError('Application not found.', 404)
  return application
}

export const applicationMocks: MockRoutes = {
  'QUERY /api/applications': (ctx) => {
    const { q = '', skip = 0, take = 20 } = bodyOf<PageQuery>(ctx)
    const filtered = applications
      .filter((a) => matches(`${a.name} ${a.clientId}`, q))
      .sort((a, b) => a.name.localeCompare(b.name))
    return paginate(filtered, { skip, take })
  },

  'GET /api/applications/:id': (ctx) => find(ctx.params.id!),

  'POST /api/applications': (ctx): ApplicationCredentials => {
    const body = bodyOf<CreateApplicationRequest>(ctx)
    const data = validate(body)
    const now = new Date().toISOString()
    const application: Application = {
      id: crypto.randomUUID(),
      clientId: randomHex(16),
      isConfidential: body.isConfidential ?? false,
      createdAt: now,
      updatedAt: now,
      ...data,
    }
    applications.push(application)
    return { application, clientSecret: application.isConfidential ? randomSecret() : null }
  },

  'PUT /api/applications/:id': (ctx) => {
    const application = find(ctx.params.id!)
    Object.assign(application, validate(bodyOf<UpdateApplicationRequest>(ctx)), {
      updatedAt: new Date().toISOString(),
    })
    return application
  },

  'POST /api/applications/:id/secret': (ctx): ApplicationCredentials => {
    const application = find(ctx.params.id!)
    if (!application.isConfidential)
      throw new ApiError('Public clients have no secret (PKCE only).', 409)
    application.updatedAt = new Date().toISOString()
    return { application, clientSecret: randomSecret() }
  },

  'DELETE /api/applications/:id': (ctx) => {
    const application = find(ctx.params.id!)
    applications.splice(applications.indexOf(application), 1)
    return undefined // 204 No Content
  },
}
