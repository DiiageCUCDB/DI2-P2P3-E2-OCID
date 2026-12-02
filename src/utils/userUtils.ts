import type { ApiUser } from '@/types/user'

export type UserFormValues = {
  email: string
  password: string
  isOverlord: boolean
}

export type UserViewModel = {
  id: string
  email: string
  name: string
  initials: string
  color: string
  isOverlord: boolean
  createdAt: string
  updatedAt: string
}

const AVATAR_COLORS = [
  'bg-sky-100 text-sky-700',
  'bg-violet-100 text-violet-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
  'bg-emerald-100 text-emerald-700',
  'bg-cyan-100 text-cyan-700',
] as const

export function emptyForm(): UserFormValues {
  return {
    email: '',
    password: '',
    isOverlord: false,
  }
}

/**
 * Builds a display name from the email address
 */
function getDisplayName(email: string): string {
  const localPart = email.split('@')[0] ?? email

  return localPart
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase())
}

export function toViewModel(
  user: ApiUser,
  index: number,
): UserViewModel {
  const name = getDisplayName(user.email)

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase()

  return {
    id: user.id,
    email: user.email,
    name,
    initials,
    color: AVATAR_COLORS[index % AVATAR_COLORS.length] ?? AVATAR_COLORS[0],
    isOverlord: user.isOverlord,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

export async function request<T>(
  url: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  })

  if (!response.ok) {
    const body = await response.json().catch(() => null)

    const validationErrors = body?.errors
      ? Object.values(body.errors).flat().join(' ')
      : ''

    throw new Error(
      body?.detail ||
      body?.title ||
      body?.message ||
      validationErrors ||
      `Request failed (${response.status} ${response.statusText}).`,
    )
  }

  if (response.status === 204) {
    return undefined as T
  }

  const contentType = response.headers.get('content-type')

  if (!contentType?.includes('application/json')) {
    return undefined as T
  }

  return (await response.json()) as T
}