import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor'

function openRoleDetails(role: string) {
  cy.visit('/roles')
  cy.contains('[data-testid="role-row"]', role).find('a').first().click()
}

Given('the administrator opens the {} role details', (role: string) => {
  openRoleDetails(role)
})

When(/^the administrator adds ([^\s]+@[^\s]+) to the role$/, (email: string) => {
  cy.get('[data-testid="manage-members"]').click()
  cy.get('[data-testid="member-picker"]').contains('label', email).find('input').check()
  cy.contains('[role="dialog"] button', 'Add members').click()
})

When(/^the administrator removes ([^\s]+@[^\s]+) from the role$/, (email: string) => {
  cy.get('[data-testid="role-members"]')
    .contains('[data-testid="role-member"]', email)
    .contains('button', 'Remove')
    .click()
})

Then(/^the role member list includes ([^\s]+@[^\s]+)$/, (email: string) => {
  cy.get('[data-testid="role-members"]').should('contain', email)
})

Then(/^the role member list does not include ([^\s]+@[^\s]+)$/, (email: string) => {
  cy.get('[data-testid="role-members"]').should('not.contain', email)
})