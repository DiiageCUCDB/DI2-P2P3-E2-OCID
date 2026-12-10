import { Then, When } from '@badeball/cypress-cucumber-preprocessor'
import { fillField, row, rows, world } from '../console'

const roleIds: Record<string, string> = {
  admin: '00000000-0000-4000-8000-000000000001',
  support: '00000000-0000-4000-8000-000000000002',
  user: '00000000-0000-4000-8000-000000000003',
}

const applicationIds: Record<string, string> = {
  'Admin Dashboard': '00000000-0000-4000-8000-0000000000a1',
  'Internal CRM': '00000000-0000-4000-8000-0000000000a2',
  'Public Demo App': '00000000-0000-4000-8000-0000000000a3',
}

When('the administrator changes the email of that user to {string}', (email: string) => {
  cy.visit('/users')
  cy.get(`[aria-label="Edit ${world.subject.name}"]`).click()
  cy.get('#user-email').clear().type(email)
  cy.get('[role="dialog"]').contains('button', 'Save changes').click()
  world.newEmail = email
})

Then('the updated email is listed and the previous email is gone', () => {
  row('user', world.newEmail).should('be.visible')
  row('user', world.subject.email).should('not.exist')
})

When("the administrator changes that user's email to {string} but cancels", (email: string) => {
  cy.visit('/users')
  cy.get(`[aria-label="Edit ${world.subject.name}"]`).click()
  cy.get('#user-email').clear().type(email)
  cy.get('[role="dialog"]').contains('button', 'Cancel').click()
  world.newEmail = email
})

Then('the original email remains listed and the edit is closed', () => {
  row('user', world.subject.email).should('be.visible')
  row('user', world.newEmail).should('not.exist')
  cy.get('[role="dialog"]').should('not.exist')
})

When('the administrator opens the details of that role', () => {
  const id = roleIds[world.roleName]
  if (!id) throw new Error(`No seeded role has the name ${world.roleName}`)
  cy.visit(`/roles/${id}`)
})

Then('the role detail shows its description and scopes', () => {
  cy.contains('h1', world.roleName).should('be.visible')
  cy.contains('Support : lecture des utilisateurs et du journal').should('be.visible')
  cy.get('[data-testid="scopes"]').should('contain', 'logs:read').and('contain', 'users:read')
})

When('the administrator renames the support role to {string}', (name: string) => {
  cy.visit(`/roles/${roleIds.support}/edit`)
  fillField('Name', name)
  fillField('Description', 'Updated support role')
  cy.get('[data-testid="submit"]').click()
  world.roleName = name
})

Then('the renamed role is shown in its detail view', () => {
  cy.contains('h1', world.roleName).should('be.visible')
  cy.contains('Updated support role').should('be.visible')
})

Then('the role catalog shows no matches', () => {
  rows('role').should('have.length', 0)
  cy.get('[data-testid="empty"]').should('contain', 'No role matches your search.')
})

When('the administrator opens the details of that application', () => {
  const id = applicationIds[world.appName]
  if (!id) throw new Error(`No seeded application has the name ${world.appName}`)
  cy.visit(`/applications/${id}`)
})

Then('the application detail shows its callback and consent settings', () => {
  cy.contains('h1', world.appName).should('be.visible')
  cy.get('[data-testid="redirect-uris"]').should('contain', 'https://crm.localhost/callback')
  cy.contains('dd', 'First-party, no consent screen').should('be.visible')
})

When(
  'the administrator renames it to {string} with callback {string}',
  (name: string, callback: string) => {
    const id = applicationIds[world.appName]
    if (!id) throw new Error(`No seeded application has the name ${world.appName}`)
    cy.visit(`/applications/${id}/edit`)
    fillField('Name', name)
    fillField('Allowed redirect URIs', callback)
    cy.get('[data-testid="submit"]').click()
    world.appName = name
  },
)

Then('the application detail shows the updated callback', () => {
  cy.contains('h1', world.appName).should('be.visible')
  cy.get('[data-testid="redirect-uris"]').should('contain', 'https://customer.example.com/callback')
})

When('the administrator confirms secret regeneration', () => {
  cy.visit(`/applications/${applicationIds['Admin Dashboard']}`)
  cy.get('[data-testid="regenerate-secret"]').click()
  cy.get('[role="dialog"]').should('contain', 'Regenerate client secret?')
  cy.get('[role="dialog"]').contains('button', 'Regenerate').click()
})

Then('secret regeneration is not available', () => {
  cy.get('[data-testid="regenerate-secret"]').should('not.exist')
})

Then('the application catalog shows no matches', () => {
  rows('application').should('have.length', 0)
  cy.get('[data-testid="empty"]').should('contain', 'No application matches your search.')
})

When('the administrator opens the failed sign-in event and returns to the log list', () => {
  cy.visit('/logs')
  cy.contains('a', 'login.failed').click()
  cy.contains('a', 'Back to logs').click()
})

When('the administrator clears the audit log search', () => {
  cy.get('[aria-label="Search events"]').clear()
})

Then('all seeded audit events are listed', () => {
  rows('log').should('have.length', 4)
})