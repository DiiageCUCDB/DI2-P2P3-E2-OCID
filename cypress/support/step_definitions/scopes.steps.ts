import { Then, When } from '@badeball/cypress-cucumber-preprocessor'
import { fillField, world } from '../console'

When('the administrator searches scopes for {}', (query: string) => {
  cy.visit('/roles/create')
  cy.get('[data-testid="scope-add"]').click()
  cy.get('[aria-label="Search scopes"]').type(query)
})

Then('only the {} scope is available', (scope: string) => {
  cy.get('[data-testid="scope-child"]').should('have.length', 1).and('have.attr', 'data-scope', scope)
})

When('the administrator selects every {} scope for the role', (namespace: string) => {
  cy.visit('/roles/create')
  fillField('Name', world.roleName)
  cy.get('[data-testid="scope-add"]').click()
  cy.get(`[aria-label="Toggle all ${namespace} scopes"]`).check()
  cy.get('[data-testid="scope-add"]').click()
  cy.get('[data-testid="submit"]').click()
})

Then('the role details show the {} and {} scopes', (first: string, second: string) => {
  cy.contains('h1', world.roleName).should('be.visible')
  cy.get('[data-testid="scopes"]').should('contain', first).and('contain', second)
})

When('the administrator removes the {} scope from the role', (scope: string) => {
  cy.visit('/roles')
  cy.get(`[aria-label="Edit ${world.roleName}"]`).click()
  cy.get('[data-testid="scope-add"]').click()
  cy.get(`[aria-label="Toggle ${scope}"]`).uncheck()
  cy.get('[data-testid="scope-add"]').click()
  cy.get('[data-testid="submit"]').click()
})

Then('the role details no longer include the {} scope', (scope: string) => {
  cy.contains('h1', world.roleName).should('be.visible')
  cy.get('[data-testid="scopes"]').should('not.contain', scope)
})