// https://on.cypress.io/api

describe('Application entry', () => {
  it('redirects the app root to sign-in', () => {
    cy.visit('/')
    cy.location('pathname').should('eq', '/signin')
    cy.contains('h1', 'Sign in').should('be.visible')
  })
})
