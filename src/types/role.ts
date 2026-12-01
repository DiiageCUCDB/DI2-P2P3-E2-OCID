/** Role as exposed by `/api/roles` (RoleDto). */
export type Role = {
  id: string
  name: string
  description: string | null
  /** Names of the scopes granted by the role, sorted alphabetically. */
  scopes: string[]
}

/** Body of `POST /api/roles` and `PUT /api/roles/{id}` (SaveRoleRequest). */
export type SaveRoleRequest = {
  /** Unique name, 1 to 100 characters. */
  name: string
  /** Optional, 500 characters maximum. */
  description?: string | null
  /** Scope names to grant. Absent or empty: no scope. */
  scopes?: string[]
}
