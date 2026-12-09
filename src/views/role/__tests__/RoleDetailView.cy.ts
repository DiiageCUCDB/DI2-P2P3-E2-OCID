import { createMemoryHistory, createRouter } from 'vue-router'
import { api } from '@/lib/api'
import type { ApiUser, PageQuery, Paged, Role } from '@/types'
import RoleDetailView from '../RoleDetailView.vue'

const roleId = '00000000-0000-4000-8000-000000000001'

function makeUser(id: number, isDisabled = false): ApiUser {
  return {
    id: `user-${id}`,
    email: `user${String(id).padStart(2, '0')}@example.com`,
    isDisabled,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    scopes: [],
  }
}

function mountRoleDetail() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/roles/:id', component: RoleDetailView }],
  })

  return cy.wrap(router.push(`/roles/${roleId}`)).then(() => cy.mount(RoleDetailView, {
    global: { plugins: [router] },
  }))
}

function stubRole(role: Role) {
  cy.stub(api.roles, 'get').resolves(role)
}

function stubUsers(users: ApiUser[]) {
  cy.stub(api.users, 'list').callsFake(async (query: PageQuery = {}) => {
    const skip = query.skip ?? 0
    const take = query.take ?? 100
    return {
      items: users.slice(skip, skip + take),
      total: users.length,
      skip,
      take,
    } satisfies Paged<ApiUser>
  })
}

describe('RoleDetailView user assignments', () => {
  it('shows the valid membership action and paginates debounced user search', () => {
    const users = Array.from({ length: 21 }, (_, index) => makeUser(index + 1, index === 2 || index === 3))
    stubRole({ id: roleId, name: 'admin', description: null, scopes: [] })
    stubUsers(users)
    cy.stub(api.userRoles, 'queryUsers').resolves({
      items: [users[0]!, users[2]!],
      total: 2,
      skip: 0,
      take: 100,
    })
    cy.stub(api.userRoles, 'assign').resolves(undefined)
    cy.stub(api.userRoles, 'remove').resolves(undefined)

    mountRoleDetail()

    cy.contains('.role-detail__user-row', users[0]!.email).find('button').should('have.length', 1).and('contain.text', 'Remove')
    cy.contains('.role-detail__user-row', users[1]!.email).find('button').should('have.length', 1).and('contain.text', 'Add')
    cy.contains('.role-detail__user-row', users[2]!.email).find('button').should('have.length', 1).and('contain.text', 'Remove')
    cy.contains('.role-detail__user-row', users[3]!.email).find('button').should('not.exist')

    cy.contains('.role-detail__user-row', users[1]!.email).find('button').click()
    cy.contains('.role-detail__user-row', users[1]!.email).find('button').should('have.length', 1).and('contain.text', 'Remove')
    cy.contains('.role-detail__user-row', users[0]!.email).find('button').click()
    cy.contains('.role-detail__user-row', users[0]!.email).find('button').should('have.length', 1).and('contain.text', 'Add')

    cy.get('.role-detail__user-row').should('have.length', 10)
    cy.contains('Showing 1–10 of 21 users')
    cy.get('[aria-label="Next page"]').click()
    cy.contains('Showing 11–20 of 21 users')

    cy.get('#role-user-search').type('user21')
    cy.get('.role-detail__user-row').should('have.length', 1)
    cy.contains('Showing 1–1 of 1 users')
    cy.contains('.role-detail__user-row', 'user21@example.com')
  })
})