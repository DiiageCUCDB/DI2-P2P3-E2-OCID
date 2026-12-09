import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor'

// Steps for the (mocked) OIDC sign-in flow and the admin console.

When('I fill in {string} with {string}', (label: string, value: string) => {
  cy.get(`[aria-label="${label}"]`).clear()
  cy.get(`[aria-label="${label}"]`).type(value)
})

When('I fill in the {string} field with {string}', (label: string, value: string) => {
  cy.contains('label', label).find('input').clear()
  cy.contains('label', label).find('input').type(value)
})

When('I press the {string} button', (text: string) => {
  cy.contains('button', text).click()
})

When('I press the {string} button in the dialog', (text: string) => {
  cy.get('[role="dialog"]').contains('button', text).click()
})

When('I press the button labelled {string}', (label: string) => {
  cy.get(`[aria-label="${label}"]`).click()
})

When('I submit an empty email address', () => {
  cy.get('[aria-label="Email address"]').clear()
  cy.contains('button', 'Next').click()
})

When('I submit an empty password', () => {
  cy.get('[aria-label="Password"]').clear()
  cy.contains('button', 'Sign in').click()
})

When('I return to the email entry step', () => {
  cy.get('[aria-label="Back"]').click()
})

Then('the email address remains {string}', (email: string) => {
  cy.get('[aria-label="Email address"]').should('have.value', email)
})

When('I choose authenticator code verification', () => {
  cy.contains('button', 'Authenticator code (MFA)').click()
})

When('I choose passkey verification', () => {
  cy.contains('button', 'Passkey').click()
})

When('I open the {string} page', (name: string) => {
  cy.get('nav[aria-label="Main navigation"]').contains('button', name).click()
})

Then('I should not see {string}', (text: string) => {
  cy.contains(text).should('not.exist')
})

// Goes through the whole flow: password, authenticator code, consent and callback.
Given('I am signed in as the demo administrator', () => {
  cy.visit('/signin')
  cy.contains('button', 'Next').click()
  cy.contains('button', 'Sign in').click()
  cy.contains('h1', "Verify it's you").should('be.visible')
  cy.contains('Authenticator code (MFA)').click()
  cy.get('[aria-label="6-digit code"]').type('123456')
  cy.contains('button', 'Verify and sign in').click()
  cy.contains('button', 'Allow').click()
  cy.contains('h1', 'Users').should('be.visible')
})
