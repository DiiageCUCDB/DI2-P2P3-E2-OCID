export type Paged<T> = { items: T[]; total: number; skip: number; take: number }
export type PageQuery = { q?: string; skip?: number; take?: number }
export type HttpMethod = 'GET' | 'QUERY' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
