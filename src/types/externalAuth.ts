export type ExternalProvider = {
  id: string
  name: string
  enabled: boolean
}

export type ExternalSession = {
  id: string
  email: string
}

export type ExternalConnection = {
  provider: string
  email: string | null
  displayName: string | null
  linkedAt: string
  accessTokenExpiresAt: string | null
}