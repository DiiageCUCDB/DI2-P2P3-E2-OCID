import { Then, When } from '@badeball/cypress-cucumber-preprocessor'

// Steps of the client applications pages (list, form, detail).

When('I search the applications for {string}', (text: string) => {
  cy.get('[aria-label="Search applications"]').clear()
  cy.get('[aria-label="Search applications"]').type(text)
})

// FormField renders `<label for>` next to its input / textarea, not around it.
When('I enter {string} in the {string} field', (value: string, label: string) => {
  cy.contains('label', label)
    .invoke('attr', 'for')
    .then((id) => {
      cy.get(`[id="${id}"]`).clear()
      cy.get(`[id="${id}"]`).type(value)
    })
})

When('I choose the public client type', () => {
  cy.get('[data-testid="type-public"]').check()
})

When('I press the {string} link', (text: string) => {
  cy.contains('a', text).click()
})

Then('I should see the one-time client secret', () => {
  cy.get('[data-testid="client-secret-modal"]').should('be.visible')
  cy.get('[data-testid="client-secret"]')
    .invoke('text')
    .should('match', /^[A-Za-z0-9_-]{43}$/)
})

Then('there should be {int} applications in the table', (count: number) => {
  cy.get('[data-testid="application-row"]').should('have.length', count)
})
