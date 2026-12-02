export type LogType = 'danger' | 'warning' | 'info' | 'success'

/** Audit log record returned by the API. */
export type LogEntry = {
  id: string
  event: string
  timestamp: string
  userId: string | null
  applicationId: string | null
  ipAddress: string | null
}
