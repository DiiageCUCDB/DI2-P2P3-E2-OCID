export type AccountApplication = {
  id: string
  name: string
  clientId: string
  scopes: string[]
}

export type AccountProfile = {
  id: string
  email: string
  isOverlord: boolean
  createdAt: string
  updatedAt: string
  applications: AccountApplication[]
}

export type AccountSecurity = {
  passwordConfigured: boolean
  externalProviders: string[]
}
