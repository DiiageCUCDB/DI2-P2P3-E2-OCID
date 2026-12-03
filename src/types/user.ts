export class User {
  id: string = ''
  email: string = ''
  isOverlord: boolean = false
  createdAt: string = ''
  updatedAt: string = ''

  //userRoles: Role[] = [];
  userScopes: UserScope[] = []

  constructor(data?: Partial<User>) {
    Object.assign(this, data)
  }
}

/**
 * User returned by the API
 */
export type ApiUser = {
  id: string
  email: string
  isOverlord: boolean
  createdAt: string
  updatedAt: string
}

export type CreateUserRequest = {
  email: string
  password: string
  isOverlord: boolean
}

export type UpdateUserRequest = Pick<ApiUser, 'email' | 'isOverlord'>

export type UserFormValues = CreateUserRequest

export type UserAvatarTone = 'sky' | 'violet' | 'amber' | 'rose' | 'emerald'

export type UserViewModel = ApiUser & {
  name: string
  initials: string
  avatarTone: UserAvatarTone
}

export class UserScope {
  userId: string = ''
  scopeId: string = ''
  grantedById: string | null = null
  grantedAt: string = ''
  deactivatedAt: string | null = null

  user?: User
  //scope?: Scope;
  grantedBy?: User

  constructor(data?: Partial<UserScope>) {
    Object.assign(this, data)
  }
}
