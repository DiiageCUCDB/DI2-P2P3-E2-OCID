import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor'

// Reusable steps shared by every feature file.

Given('I open the application', () => {
  cy.visit('/')
})

Given('a visitor follows an invalid application link', () => {
  cy.visit('/this-page-does-not-exist')
})

Given('the sign-in page is open', () => {
  cy.visit('/signin')
})

Given('the registration form is open', () => {
  cy.visit('/register')
})

Given('a visitor opens the terms of use', () => {
  cy.visit('/terms')
})

Given('a visitor opens the privacy information', () => {
  cy.visit('/privacy')
})

Given('a visitor opens sign-in help', () => {
  cy.visit('/help')
})

Given('an administrator is in the management console', () => {
  cy.visit('/roles')
})

Given('I visit {}', (path: string) => {
  cy.visit(path)
})

When('I click on {}', (text: string) => {
  cy.contains(text).click()
})

When('I type {} in the {} field', (value: string, field: string) => {
  cy.get(`[name="${field}"], [data-testid="${field}"]`).type(value)
})

Then('I should see the heading {}', (text: string) => {
  cy.contains('h1', text).should('be.visible')
})

Then(/^I should see (?!the heading )(.+)$/, (text: string) => {
  cy.contains(text).should('be.visible')
})

Then('I should be on {}', (path: string) => {
  cy.location('pathname').should('eq', path)
})

Then('the sign-in page is shown', () => {
  cy.location('pathname').should('eq', '/signin')
  cy.contains('h1', 'Sign in').should('be.visible')
})

Then('the registration form remains open', () => {
  cy.location('pathname').should('eq', '/register')
})

Then('the second-factor setup is shown', () => {
  cy.location('pathname').should('eq', '/setup-2fa')
})

Then('the second-factor setup remains open', () => {
  cy.location('pathname').should('eq', '/setup-2fa')
})

Then('factor verification remains open', () => {
  cy.location('pathname').should('eq', '/2fa')
})

Then('consent is requested', () => {
  cy.location('pathname').should('eq', '/consent')
})

Then('the user directory is shown', () => {
  cy.location('pathname').should('eq', '/users')
  cy.contains('h1', 'Users').should('be.visible')
})

Then('the dashboard overview is shown', () => {
  cy.location('pathname').should('eq', '/dashboard')
  cy.contains('h1', 'Dashboard').should('be.visible')
})
