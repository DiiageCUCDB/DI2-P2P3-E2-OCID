import { ApiError } from '@/lib/api/errors'
import type { LogEntry, PageQuery } from '@/types'
import { bodyOf, matches, paginate, type MockRoutes } from './helpers'

const mockLogs: LogEntry[] = [
  {
    id: '018f0000-0000-7000-8000-000000000001',
    event: 'user.created',
    timestamp: '2026-01-03T14:32:00Z',
    userId: '018f0000-0000-7000-8000-000000000101',
    applicationId: '018f0000-0000-7000-8000-000000000201',
    ipAddress: '192.168.1.24',
  },
  {
    id: '018f0000-0000-7000-8000-000000000002',
    event: 'client.authenticated',
    timestamp: '2026-01-03T14:18:00Z',
    userId: '018f0000-0000-7000-8000-000000000102',
    applicationId: '018f0000-0000-7000-8000-000000000202',
    ipAddress: '88.124.65.12',
  },
  {
    id: '018f0000-0000-7000-8000-000000000003',
    event: 'login.failed',
    timestamp: '2026-01-03T13:57:00Z',
    userId: '018f0000-0000-7000-8000-000000000103',
    applicationId: '018f0000-0000-7000-8000-000000000203',
    ipAddress: '91.168.42.10',
  },
  {
    id: '018f0000-0000-7000-8000-000000000004',
    event: 'mfa.challenge.attempted',
    timestamp: '2026-01-03T14:05:00Z',
    userId: '018f0000-0000-7000-8000-000000000103',
    applicationId: '018f0000-0000-7000-8000-000000000203',
    ipAddress: '91.168.42.10',
  },
]

export const logsMocks: MockRoutes = {
  'QUERY /api/logs': (ctx) => {
    const query = bodyOf<PageQuery>(ctx)
    const search = query.q?.trim() ?? ''
    const filtered = mockLogs
      .filter((log) =>
        matches(`${log.event} ${log.userId ?? ''} ${log.applicationId ?? ''}`, search),
      )
      .sort(
        (left, right) =>
          right.timestamp.localeCompare(left.timestamp) || left.id.localeCompare(right.id),
      )

    const skip = Math.max(0, query.skip ?? 0)
    const take = Math.max(1, Math.min(query.take ?? 20, 100))
    return paginate(filtered, { skip, take })
  },

  'GET /api/logs/:id': ({ params }) => {
    const log = mockLogs.find((entry) => entry.id === params.id)
    if (!log) throw new ApiError(`Log '${params.id}' not found.`, 404)
    return log
  },
}
