import { Then, When } from '@badeball/cypress-cucumber-preprocessor'

When('I choose the authenticator app enrollment method', () => {
  cy.contains('button', 'Authenticator app (MFA)').click()
})

When('I choose the passkey enrollment method', () => {
  cy.contains('button', 'Passkey').click()
})

When('I create a passkey for the new account', () => {
  cy.contains('button', 'Create a passkey').click()
})

Then('I cannot continue before enrolling a second factor', () => {
  cy.contains('button', 'Continue').should('be.disabled')
})

Then('the authenticator setup key is displayed', () => {
  cy.get('code').should('be.visible').and('not.be.empty')
})

Then('the authenticator enrollment method is enabled', () => {
  cy.contains('button', 'Authenticator app (MFA)')
    .should('be.disabled')
    .and('contain', 'Enabled')
})

Then('the passkey enrollment method is enabled', () => {
  cy.contains('button', 'Passkey').should('be.disabled').and('contain', 'Enabled')
})