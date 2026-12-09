import { api } from '@/lib/api'
import type { PageQuery, Paged } from '@/types'
import UserView from '../UserView.vue'

const makeUsers = () =>
  Array.from({ length: 21 }, (_, index) => ({
    id: `user-${index + 1}`,
    email: `user${index + 1}@example.com`,
    isDisabled: false,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    scopes: index === 0 ? ['users:read'] : [],
  }))

describe('UserView', () => {
  it('paginates users and resets the page when searching', () => {
    const users = makeUsers()
    cy.stub(api.users, 'list').callsFake(async (query: PageQuery = {}) => {
      const skip = query.skip ?? 0
      const take = query.take ?? 100
      return {
        items: users.slice(skip, skip + take),
        total: users.length,
        skip,
        take,
      } satisfies Paged<(typeof users)[number]>
    })

    cy.mount(UserView)

    cy.get('tbody .users-view__row').should('have.length', 10)
    cy.contains('Showing 1–10 of 21 users')

    cy.get('[aria-label="Next page"]').click()
    cy.get('tbody .users-view__row').should('have.length', 10)
    cy.contains('Showing 11–20 of 21 users')

    cy.get('[aria-label="Search users"]').type('user21')
    cy.get('tbody .users-view__row').should('have.length', 1)
    cy.contains('Showing 1–1 of 1 users')
  })

  it('shows API load errors instead of an empty-list message', () => {
    cy.stub(api.users, 'list').rejects(new Error('User service unavailable.'))

    cy.mount(UserView)

    cy.get('[role="alert"]').should('contain.text', 'User service unavailable.')
    cy.contains('No users found.').should('not.exist')
  })

  it('saves direct user scopes with the user update', () => {
    const user = {
      id: 'user-1',
      email: 'user1@example.com',
      isDisabled: false,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      scopes: ['users:read'],
    }
    cy.stub(api.users, 'list').resolves({ items: [user], total: 1, skip: 0, take: 100 })
    cy.stub(api.users, 'get').resolves(user)
    const update = cy.stub(api.users, 'update').resolves({ ...user, email: 'updated@example.com' })

    cy.mount(UserView)

    cy.get('[aria-label="Edit User1"]').click()
    cy.get('#user-email').clear().type('updated@example.com')
    cy.get('button[type="submit"]').click()

    cy.wrap(update).should('have.been.calledWith', user.id, {
      email: 'updated@example.com',
      isDisabled: false,
      scopes: ['users:read'],
    })
  })
})