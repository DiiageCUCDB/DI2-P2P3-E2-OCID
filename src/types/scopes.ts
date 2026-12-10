/** Scope as exposed by `/api/scopes` (ScopeResponse). */
export type Scope = {
  id: string
  /** Unique name, sent as is in tokens (e.g. `users:read`). */
  name: string
  description: string | null
}

/** Body of `QUERY /api/scopes` (ScopeFilter): cumulative "contains" filters, absent ones are ignored. */
export type ScopeFilter = { name?: string; description?: string }
