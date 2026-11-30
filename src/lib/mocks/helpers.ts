import type { Paged, PageQuery } from '@/types'

export type MockContext = {
  params: Record<string, string>
  query: URLSearchParams
  body: unknown
}
export type MockHandler = (ctx: MockContext) => unknown
export type MockRoutes = Record<string, MockHandler>

export const bodyOf = <T>(ctx: MockContext) => (ctx.body ?? {}) as Partial<T>

/** Applies the paging part (skip / take) of a QUERY body to an already filtered list. */
export const paginate = <T>(items: T[], { skip = 0, take = 50 }: PageQuery): Paged<T> => ({
  items: items.slice(skip, skip + take),
  total: items.length,
  skip,
  take,
})

export const matches = (text: string, q = '') => text.toLowerCase().includes(q.toLowerCase())
