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

/** A scope that can be granted to a role, with the text shown next to its checkbox. */
export type ScopeOption = { name: string; description: string }

/** Editable state of the role form. Scopes are kept as a list of names. */
export type RoleFormValues = {
  name: string
  description: string
  scopes: string[]
}

/** Per-field validation messages of the role form. */
export type RoleFormErrors = Partial<Record<'name' | 'description', string>>
