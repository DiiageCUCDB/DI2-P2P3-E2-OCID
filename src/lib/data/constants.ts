import type { Page } from '@/types'

export const ROLES: unknown[] = [
  { name: 'Administrator', desc: 'Full access: users, applications and settings.' },
  { name: 'Developer', desc: 'Manage applications, API keys and logs.' },
  { name: 'Viewer', desc: 'Read-only access.' },
]

export const DEFAULT_ROLES: unknown[] = ['Developer']

export const AVATAR_COLORS = ['sky', 'violet', 'amber', 'rose', 'emerald']

/** Limits enforced by the API (`SaveRoleRequest`). */
export const ROLE_NAME_MAX = 100
export const ROLE_DESCRIPTION_MAX = 500

/** Limits enforced by the API (`CreateApplicationRequest` / `UpdateApplicationRequest`). */
export const APPLICATION_NAME_MAX = 200
export const APPLICATION_REDIRECT_URIS_MAX = 20
export const APPLICATION_REDIRECT_URI_MAX = 2000

export const PAGE_TITLES: Record<Page, [string, string]> = {
  dashboard: ['Dashboard', 'Overview of your workspace.'],
  users: ['Users', 'Manage access and roles for your team.'],
  roles: ['Roles', 'Define what each role is allowed to do.'],
  applications: ['Client applications', 'Control integrations and their permissions.'],
  logs: ['Logs & monitoring', 'Review recent events across your organization.'],
}
