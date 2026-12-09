import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor'
import {
  INES,
  LUCAS,
  SOPHIE,
  THOMAS,
  asAdministrator,
  capitalize,
  confirm,
  openPage,
  openRoleDialog,
  roleBox,
  row,
  rows,
  saveDialog,
  search,
  signInAsSubject,
  signOut,
  world,
} from '../console'

// Steps for users.feature, roles.feature, applications.feature and logs.feature.
// Steps shared with user-permissions.feature live in permissions.steps.ts.
// The UI contract is described in cypress/support/console.ts.

// =====================================================================
// Users
// =====================================================================

Given('an organization with several users', () => {})

Given('an email address that is not used yet', () => {
  world.newEmail = 'camille.dubois@acme.fr'
})

Given('an email address that already belongs to a user', () => {
  world.newEmail = THOMAS.email
})

When('the administrator opens the users list', () => {
  asAdministrator(() => openPage('Users'))
})

When('the administrator searches for a user by name', () => {
  world.subject = THOMAS
  asAdministrator(() => {
    openPage('Users')
    search('Thomas')
  })
})

When('the administrator searches for a user by email address', () => {
  world.subject = INES
  asAdministrator(() => {
    openPage('Users')
    search('ines.robert')
  })
})

When('the administrator searches for a user that does not exist', () => {
  asAdministrator(() => {
    openPage('Users')
    search('nobody')
  })
})

When('the administrator creates a user with that email address', () => {
  asAdministrator(() => {
    openPage('Users')
    cy.contains('button', 'Add user').click()
    cy.contains('label', 'Name').find('input').type('Camille Dubois')
    cy.contains('label', 'Email').find('input').type(world.newEmail)
    confirm('Create user')
  })
})

When('the administrator enables the account', () => {
  asAdministrator(() => {
    openPage('Users')
    cy.get(`[aria-label="Enable ${world.subject.name}"]`).click()
    confirm('Enable')
    row('user', world.subject.email).should('contain', 'Active')
  })
})

When('the administrator deletes the account', () => {
  asAdministrator(() => {
    openPage('Users')
    cy.get(`[aria-label="Delete ${world.subject.name}"]`).click()
    confirm('Delete')
  })
})

Then('the administrator sees every user with their role and status', () => {
  rows('user').should('have.length', 5)
  row('user', SOPHIE.email).should('contain', 'Administrator')
  row('user', LUCAS.email).should('contain', 'Suspended')
})

Then('only the matching user is listed', () => {
  rows('user').should('have.length', 1)
  rows('user').first().should('contain', world.subject.email)
})

Then('the administrator is told that no user was found', () => {
  rows('user').should('have.length', 0)
  cy.contains('No users found').should('be.visible')
})

Then('the new user appears in the users list as active', () => {
  row('user', world.newEmail).should('contain', 'Active')
})

Then('the administrator is told that an account already exists with this email', () => {
  cy.contains('An account already exists with this email.').should('be.visible')
  rows('user').should('have.length', 5)
})

Then('the user can log in again', () => {
  signOut()
  signInAsSubject()
  cy.location('pathname').should('not.eq', '/signin')
})

Then('the user no longer appears in the users list', () => {
  cy.contains('[data-testid="user-row"]', world.subject.email).should('not.exist')
})

// =====================================================================
// Roles
// =====================================================================

Given('the roles of the organization', () => {})

When('the administrator opens a user to change their role', () => {
  asAdministrator(() => openRoleDialog(THOMAS))
})

When('the administrator starts creating a user with that email address', () => {
  asAdministrator(() => {
    openPage('Users')
    cy.contains('button', 'Add user').click()
    cy.contains('label', 'Email').find('input').type(world.newEmail)
  })
})

When('the administrator adds the role {word}', (role: string) => {
  asAdministrator(() => {
    openRoleDialog(world.subject)
    roleBox(role).check()
    saveDialog()
  })
})

When('the administrator removes the role {word}', (role: string) => {
  asAdministrator(() => {
    openRoleDialog(world.subject)
    roleBox(role).uncheck()
    saveDialog()
  })
})

Then('each role is shown with its description', () => {
  cy.get('[role="dialog"]').within(() => {
    cy.contains('Administrator')
    cy.contains('Full access: users, applications and settings.')
    cy.contains('Developer')
    cy.contains('Manage applications, API keys and logs.')
    cy.contains('Viewer')
    cy.contains('Read-only access.')
  })
})

Then('the {word} role is preselected', (role: string) => {
  roleBox(role).should('be.checked')
})

Then('the user has only the role {word}', (role: string) => {
  row('user', world.subject.email).should('contain', capitalize(role))
  for (const other of ['Administrator', 'Developer', 'Viewer'].filter(
    (name) => name !== capitalize(role),
  )) {
    row('user', world.subject.email).should('not.contain', other)
  }
})

Then('the user has the roles {word} and {word}', (first: string, second: string) => {
  row('user', world.subject.email).should('contain', capitalize(first))
  row('user', world.subject.email).should('contain', capitalize(second))
})

Then('the administrator is told that a user needs at least one role', () => {
  cy.contains('A user needs at least one role.').should('be.visible')
})

// =====================================================================
// Applications
// =====================================================================

Given('an identity provider with registered applications', () => {})

Given('an application that is not registered yet', () => {
  world.appName = 'Reports'
})

Given('an application without a name', () => {
  world.appName = ''
})

Given('an application that cannot read the logs', () => {
  world.appName = 'Partner portal'
})

Given('an active application', () => {
  world.appName = 'Mobile application'
})

Given('a revoked application', () => {
  world.appName = 'Legacy CRM'
})

When('the administrator opens the applications list', () => {
  asAdministrator(() => openPage('Applications'))
})

When('the administrator searches for an application by name', () => {
  world.appName = 'Data connector'
  asAdministrator(() => {
    openPage('Applications')
    search('connector')
  })
})

When('the administrator registers the application', () => {
  asAdministrator(() => {
    openPage('Applications')
    cy.contains('button', 'New application').click()
    if (world.appName) cy.contains('label', 'Name').find('input').type(world.appName)
    confirm('Create application')
  })
})

When('the administrator allows the application to read the logs', () => {
  asAdministrator(() => {
    openPage('Applications')
    cy.get(`[aria-label="Edit ${world.appName}"]`).click()
    cy.get('[data-testid="scope-picker"]')
      .contains('label', 'read:logs')
      .find('input[type="checkbox"]')
      .check()
    saveDialog()
  })
})

When('the administrator revokes the application', () => {
  asAdministrator(() => {
    openPage('Applications')
    cy.get(`[aria-label="Revoke ${world.appName}"]`).click()
    confirm('Revoke')
  })
})

Then('every application is listed with its status', () => {
  rows('application').should('have.length', 4)
  row('application', 'Partner portal').should('contain', 'Active')
  row('application', 'Legacy CRM').should('contain', 'Revoked')
})

Then('each application shows the scopes it can request', () => {
  row('application', 'Mobile application').should('contain', 'offline_access')
  row('application', 'Data connector').should('contain', 'read:logs')
})

Then('only the matching application is listed', () => {
  rows('application').should('have.length', 1)
  rows('application').first().should('contain', world.appName)
})

Then('the application is listed as active with a client ID', () => {
  row('application', world.appName).should('contain', 'Active')
  cy.contains('Client ID').should('be.visible')
})

Then('the administrator is told that the name is required', () => {
  cy.contains('The name is required.').should('be.visible')
  rows('application').should('have.length', 4)
})

Then('the application can read the logs', () => {
  row('application', world.appName).should('contain', 'read:logs')
})

Then('the application is shown as revoked', () => {
  row('application', world.appName).should('contain', 'Revoked')
})

Then('the administrator cannot revoke the application again', () => {
  cy.get(`[aria-label="Revoke ${world.appName}"]`).should('be.disabled')
})

// =====================================================================
// Logs
// =====================================================================

Given('an organization where users have been active', () => {})

Given('a user who failed to sign in', () => {
  world.subject = LUCAS
})

Given('a user who has been active', () => {
  world.subject = SOPHIE
})

Given('an application with recent events', () => {
  world.appName = 'Legacy CRM'
})

Given('events of different severity', () => {})

When('the administrator opens the logs', () => {
  asAdministrator(() => openPage('Logs'))
})

When('the administrator searches the logs for that user', () => {
  asAdministrator(() => {
    openPage('Logs')
    search(world.subject.email)
  })
})

When('the administrator searches the logs for that application', () => {
  asAdministrator(() => {
    openPage('Logs')
    search(world.appName)
  })
})

When('the administrator searches the logs for something that never happened', () => {
  asAdministrator(() => {
    openPage('Logs')
    search('nothing happened')
  })
})

Then('the most recent events are listed', () => {
  rows('log').should('have.length', 5)
  row('log', 'Successful sign-in').should('contain', SOPHIE.email)
  row('log', 'Token refreshed').should('contain', 'Mobile application')
})

Then('the event shows who failed to sign in, where and why', () => {
  row('log', 'Failed sign-in')
    .should('contain', LUCAS.email)
    .and('contain', 'Partner portal')
    .and('contain', '91.168.42.10')
    .and('contain', 'Incorrect password')
})

Then('only the events of that user are listed', () => {
  rows('log').should('have.length.greaterThan', 0)
  rows('log').each(($row) => {
    expect($row.text()).to.contain(world.subject.email)
  })
})

Then('only the events of that application are listed', () => {
  rows('log').should('have.length.greaterThan', 0)
  rows('log').each(($row) => {
    expect($row.text()).to.contain(world.appName)
  })
})

Then('the administrator is told that no event was found', () => {
  rows('log').should('have.length', 0)
  cy.contains('No events found').should('be.visible')
})

Then('security events stand out from normal ones', () => {
  row('log', 'Failed sign-in').should('have.attr', 'data-type', 'warning')
  row('log', 'Access revoked').should('have.attr', 'data-type', 'danger')
  row('log', 'Successful sign-in').should('have.attr', 'data-type', 'success')
})

Then('the disabling is recorded in the logs', () => {
  openPage('Logs')
  row('log', 'Account suspended').should('contain', world.subject.email)
})
