/**
 * Fake backend used by src/api/mock.ts when a route is mocked.
 * Keys are "METHOD /path" (":param" segments allowed). A handler returns the JSON
 * body, or throws ApiError to simulate a failure. State lives in memory only,
 * so it resets on page reload.
 *
 * To add a domain: create <name>.mocks.ts exporting a MockRoutes map, then spread it below.
 */
import { applicationMocks } from './applications.mocks'
import { authMocks } from './auth.mocks'
import { logsMocks } from './logs.mocks'
import { roleMocks } from './roles.mocks'
import { userMocks } from './users.mocks'
import { scopeMocks } from './scopes.mocks'
import type { MockRoutes } from './helpers'

export type { MockContext, MockHandler, MockRoutes } from './helpers'

export const mockRoutes: MockRoutes = {
  ...authMocks,
  ...logsMocks,
  ...roleMocks,
  ...applicationMocks,
  ...userMocks,
  ...scopeMocks,
}
