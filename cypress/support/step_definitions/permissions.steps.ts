import { Before, Given, When, Then } from '@badeball/cypress-cucumber-preprocessor'
import {
  LUCAS,
  THOMAS,
  USER_WITH_ROLE,
  asAdministrator,
  confirm,
  openPage,
  openRoleDialog,
  resetWorld,
  roleBox,
  row,
  saveDialog,
  signInAsSubject,
  signOut,
  world,
} from '../console'

// Steps for cypress/e2e/user-permissions.feature (and the Given/When steps it shares with the
// other console features). The UI contract is described in cypress/support/console.ts.

Before(() => {
  resetWorld()
})

// ---------- Given ----------

Given('a user with an active account', () => {
  world.subject = THOMAS
})

Given('a user who is logged in to an application', () => {
  world.subject = THOMAS
  signInAsSubject()
  cy.contains('h1', 'Dashboard').should('be.visible')
})

Given('a user without access to the reports application', () => {
  world.subject = THOMAS
  asAdministrator(() => {
    openPage('Applications')
    row('user', world.subject.email).should('not.contain', 'Reports')
  })
})

Given('a user with access to the reports application', () => {
  world.subject = THOMAS
  asAdministrator(() => {
    openPage('Users')
    cy.get(`[aria-label="Grant Reports to ${world.subject.name}"]`).click()
    confirm('Confirm')
  })
})

Given('a user with the role {word}', (role: string) => {
  const person = USER_WITH_ROLE[role.toLowerCase()]
  if (!person) throw new Error(`No seed user has the role ${role}`)
  world.subject = person
  asAdministrator(() => {
    openPage('Users')
    row('user', person.email).should('contain', role.charAt(0).toUpperCase() + role.slice(1))
  })
})

Given('a user without the admin role', () => {
  world.subject = THOMAS
})

Given('a user whose account is disabled', () => {
  world.subject = LUCAS
})

// ---------- When ----------

When('the administrator disables the account', () => {
  asAdministrator(() => {
    openPage('Users')
    cy.get(`[aria-label="Disable ${world.subject.name}"]`).click()
    confirm('Disable')
    row('user', world.subject.email).should('contain', 'Suspended')
  })
})

When('the administrator grants the user access to the reports application', () => {
  asAdministrator(() => {
    openPage('Users')
    cy.get(`[aria-label="Grant Reports to ${world.subject.name}"]`).click()
    confirm('Confirm')
  })
})

When("the administrator removes the user's access to the reports application", () => {
  asAdministrator(() => {
    openPage('Users')
    cy.get(`[aria-label="Revoke Reports from ${world.subject.name}"]`).click()
    confirm('Confirm')
  })
})

// Replaces every role of the user by the given one.
When('the administrator changes the role to {word}', (role: string) => {
  asAdministrator(() => {
    openRoleDialog(world.subject)
    cy.get('[data-testid="role-picker"] input[type="checkbox"]').uncheck({ multiple: true })
    roleBox(role).check()
    saveDialog()
  })
})

When('the user opens the dashboard', () => {
  signInAsSubject()
  cy.visit('/dashboard')
})

// ---------- Then ----------

Then('the user can no longer log in', () => {
  signOut()
  signInAsSubject()
  cy.contains('This account is locked. Contact your administrator.').should('be.visible')
  cy.location('pathname').should('eq', '/signin')
})

Then('the user is sent back to the login page on their next action', () => {
  signOut()
  cy.visit('/')
  openPage('Applications')
  cy.location('pathname').should('eq', '/signin')
})

Then('the user can open the reports application', () => {
  signInAsSubject()
  openPage('Applications')
  cy.contains('Reports').click()
  cy.contains('h1', 'Reports').should('be.visible')
})

Then('the user is told that they do not have access to the reports application', () => {
  signInAsSubject()
  cy.visit('/applications/reports')
  cy.contains("You don't have access to the Reports application.").should('be.visible')
})

Then('the user can edit documents in the reports application', () => {
  signInAsSubject()
  cy.visit('/applications/reports')
  cy.contains('button', 'Edit document').should('be.enabled')
})

Then('the user is told that they do not have access', () => {
  cy.contains("You don't have access to this page.").should('be.visible')
  cy.contains('h1', 'Dashboard').should('not.exist')
})
