import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor'
import {
  INES,
  LUCAS,
  SOPHIE,
  THOMAS,
  addScope,
  asAdministrator,
  capitalize,
  confirm,
  fillField,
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

Then('legacy application scopes are shown', () => {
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

// Steps for the currently implemented console screens.

Given('the seeded user directory', () => {})

Given('an unused user email address', () => {
  world.newEmail = 'camille.dubois@example.com'
})

Given('an email address that is already registered', () => {
  world.newEmail = INES.email
})

Given('the seeded user {string}', (email: string) => {
  const person = [SOPHIE, THOMAS, INES].find((user) => user.email === email)
  if (!person) throw new Error(`No seeded user has the email ${email}`)
  world.subject = person
})

When('the administrator opens the user directory', () => {
  cy.visit('/users')
})

When('the administrator searches users for the name {string}', (query: string) => {
  cy.visit('/users')
  cy.get('[aria-label="Search users"]').type(query)
})

When('the administrator searches users for the email {string}', (query: string) => {
  cy.visit('/users')
  cy.get('[aria-label="Search users"]').type(query)
})

When('the administrator searches users for {string}', (query: string) => {
  cy.visit('/users')
  cy.get('[aria-label="Search users"]').type(query)
})

When('the administrator submits the user creation form with that email address', () => {
  cy.visit('/users')
  cy.contains('button', 'New user').click()
  cy.get('#user-email').type(world.newEmail)
  cy.get('#user-password').type('demopassword')
  cy.get('[role="dialog"]').contains('button', 'Create user').click()
})

When('the administrator deletes that user', () => {
  cy.visit('/users')
  cy.get(`[aria-label="Delete ${world.subject.name}"]`).click()
  confirm('Delete')
})

Then('all users and their access levels are listed', () => {
  rows('user').should('have.length', 3)
  row('user', SOPHIE.email).should('contain', 'Administrator')
  row('user', THOMAS.email).should('contain', 'Standard user')
  row('user', INES.email).should('contain', 'Standard user')
})

Then('only the user {string} is listed', (email: string) => {
  rows('user').should('have.length', 1)
  row('user', email).should('be.visible')
})

Then('the user directory shows that no users were found', () => {
  rows('user').should('have.length', 0)
  cy.contains('No users found.').should('be.visible')
})

Then('the new user is listed as a standard user', () => {
  row('user', world.newEmail).should('contain', 'Standard user')
})

Then('the duplicate email is rejected', () => {
  cy.get('[role="dialog"]').should(
    'contain',
    'A user with this email address already exists.',
  )
  rows('user').should('have.length', 3)
})

Then('the deleted user is no longer listed', () => {
  row('user', world.subject.email).should('not.exist')
})

Given('the seeded role catalog', () => {})

Given('a new role named {string}', (name: string) => {
  world.roleName = name
})

Given('a new role form', () => {
  world.roleName = ''
})

Given('the built-in {string} role', (name: string) => {
  world.roleName = name
})

When('the administrator opens the role catalog', () => {
  cy.visit('/roles')
})

When('the administrator searches roles for {string}', (query: string) => {
  cy.visit('/roles')
  cy.get('[aria-label="Search roles"]').type(query)
})

When('the administrator creates the role with the {string} scope', (scope: string) => {
  cy.visit('/roles/create')
  fillField('Name', world.roleName)
  addScope(scope)
  cy.get('[data-testid="submit"]').click()
})

When('the administrator submits the role without a name', () => {
  cy.visit('/roles/create')
  cy.get('[data-testid="submit"]').click()
})

When('the administrator tries to create another role named {string}', (name: string) => {
  world.roleName = name
  cy.visit('/roles/create')
  fillField('Name', name)
  cy.get('[data-testid="submit"]').click()
})

When('the administrator adds the {string} scope to the role', (scope: string) => {
  cy.visit('/roles')
  cy.get(`[aria-label="Edit ${world.roleName}"]`).click()
  addScope(scope)
  cy.get('[data-testid="submit"]').click()
})

When('the administrator deletes the role', () => {
  cy.visit('/roles')
  cy.get(`[aria-label="Delete ${world.roleName}"]`).click()
  confirm('Delete')
})

Then('the built-in roles and their scopes are listed', () => {
  rows('role').should('have.length', 3)
  row('role', 'admin').should('contain', 'apps:read')
  row('role', 'admin')
    .find('.scope-chips__chip--more')
    .should('have.attr', 'title')
    .and('include', 'roles:write')
  row('role', 'support').should('contain', 'logs:read')
})

Then('only the {string} role is listed', (name: string) => {
  rows('role').should('have.length', 1)
  row('role', name).should('be.visible')
})

Then('the role details show the {string} scope', (scope: string) => {
  cy.contains('h1', world.roleName).should('be.visible')
  cy.get('[data-testid="scopes"]').should('contain', scope)
})

Then('the role name is required', () => {
  cy.contains('The name is required.').should('be.visible')
})

Then('the duplicate role is rejected', () => {
  cy.contains('A role named "admin" already exists.').should('be.visible')
})

Then('the role details include the {string} scope', (scope: string) => {
  cy.contains('h1', world.roleName).should('be.visible')
  cy.get('[data-testid="scopes"]').should('contain', scope)
})

Then('the deleted role is no longer listed', () => {
  rows('role').should('have.length', 2)
  row('role', world.roleName).should('not.exist')
})

Given('the registered client applications', () => {})

Given('a new application named {string}', (name: string) => {
  world.appName = name
})

Given('a new application form', () => {
  world.appName = ''
})

Given('an existing application named {string}', (name: string) => {
  world.appName = name
})

When('the administrator opens client applications', () => {
  cy.visit('/applications')
})

When('the administrator searches applications for {string}', (query: string) => {
  cy.visit('/applications')
  cy.get('[aria-label="Search applications"]').type(query)
})

When('the administrator registers the confidential application', () => {
  cy.visit('/applications/create')
  fillField('Name', world.appName)
  fillField('Allowed redirect URIs', 'https://audit.example.com/callback')
  cy.get('[data-testid="submit"]').click()
})

When('the administrator finishes storing the client secret', () => {
  cy.get('[data-testid="secret-done"]').click()
})

When('the administrator submits the application without a name', () => {
  cy.visit('/applications/create')
  fillField('Allowed redirect URIs', 'https://audit.example.com/callback')
  cy.get('[data-testid="submit"]').click()
})

When('the administrator submits an insecure remote redirect URI', () => {
  cy.visit('/applications/create')
  fillField('Name', world.appName)
  fillField('Allowed redirect URIs', 'https://remote.example.com/callback#unsafe')
  cy.get('[data-testid="submit"]').click()
})

When('the administrator adds the {string} scope to {string}', (scope: string, name: string) => {
  world.appName = name
  cy.visit('/applications')
  cy.get(`[aria-label="Edit ${name}"]`).click()
  addScope(scope)
  cy.get('[data-testid="submit"]').click()
})

When('the administrator registers a public application', () => {
  cy.visit('/applications/create')
  fillField('Name', world.appName)
  fillField('Allowed redirect URIs', 'https://public.example.com/callback')
  cy.get('[data-testid="type-public"]').check()
  cy.get('[data-testid="submit"]').click()
})

When('the administrator deletes that application', () => {
  cy.visit('/applications')
  cy.get(`[aria-label="Delete ${world.appName}"]`).click()
  confirm('Delete')
})

Then('all registered applications show their client type and ID', () => {
  rows('application').should('have.length', 3)
  row('application', 'Admin Dashboard').should('contain', 'Confidential').and('contain', 'admin-dashboard')
  row('application', 'Internal CRM').should('contain', 'Confidential').and('contain', 'internal-crm')
  row('application', 'Public Demo App').should('contain', 'Public').and('contain', 'public-demo')
})

Then('each application shows the scopes it can request', () => {
  row('application', 'Admin Dashboard').should('contain', 'logs:read')
  row('application', 'Internal CRM').should('contain', 'offline_access')
  row('application', 'Public Demo App').should('contain', 'openid')
})

Then('only the {string} application is listed', (name: string) => {
  rows('application').should('have.length', 1)
  row('application', name).should('be.visible')
})

Then('the one-time client secret is displayed', () => {
  cy.get('[data-testid="client-secret-modal"]').should('be.visible')
  cy.get('[data-testid="client-secret"]').invoke('text').should('match', /^[A-Za-z0-9_-]{43}$/)
})

Then('the generated client ID is displayed', () => {
  cy.get('[data-testid="client-id"]').invoke('text').should('match', /^[a-f0-9]{32}$/)
})

Then('the new application details are shown', () => {
  cy.contains('h1', world.appName).should('be.visible')
  cy.contains('Client ID').should('be.visible')
})

Then('the application name is required', () => {
  cy.contains('The name is required.').should('be.visible')
})

Then('the redirect URI is rejected with a validation message', () => {
  cy.contains('Invalid redirect URI:').should('be.visible')
})

Then('the application details include the {string} scope', (scope: string) => {
  cy.contains('h1', world.appName).should('be.visible')
  cy.contains(scope).should('be.visible')
})

Then('the public application details are shown without a client secret', () => {
  cy.contains('h1', world.appName).should('be.visible')
  cy.contains('Public').should('be.visible')
  cy.get('[data-testid="client-secret-modal"]').should('not.exist')
})

Then('the deleted application is no longer listed', () => {
  rows('application').should('have.length', 2)
  row('application', world.appName).should('not.exist')
})

Given('the seeded audit events', () => {})

Given('an unknown audit event ID {string}', (id: string) => {
  world.logId = id
})

When('the administrator opens audit logs', () => {
  cy.visit('/logs')
})

When('the administrator opens the failed sign-in event', () => {
  cy.visit('/logs')
  cy.contains('a', 'login.failed').click()
})

When('the administrator filters logs by user ID {string}', (id: string) => {
  world.logUserId = id
  cy.visit('/logs')
  cy.get('[aria-label="Search events"]').type(id)
})

When('the administrator filters logs by application ID {string}', (id: string) => {
  world.logApplicationId = id
  cy.visit('/logs')
  cy.get('[aria-label="Search events"]').type(id)
})

When('the administrator searches audit logs for {string}', (query: string) => {
  cy.visit('/logs')
  cy.get('[aria-label="Search events"]').type(query)
})

When('the administrator opens that event', () => {
  cy.visit(`/logs/${world.logId}`)
})

Then('the newest events are listed first', () => {
  rows('log').should('have.length', 4)
  rows('log').first().should('contain', 'user.created')
  rows('log').last().should('contain', 'login.failed')
})

Then('the event details show its actor, application, and IP address', () => {
  cy.contains('h2', 'login.failed').should('be.visible')
  cy.contains('dd', '018f0000-0000-7000-8000-000000000103').should('be.visible')
  cy.contains('dd', '018f0000-0000-7000-8000-000000000203').should('be.visible')
  cy.contains('dd', '91.168.42.10').should('be.visible')
})

Then('only events for that user are listed', () => {
  rows('log').should('have.length', 2)
  rows('log').each(($event) => expect($event.text()).to.contain(world.logUserId))
})

Then('only events for that application are listed', () => {
  rows('log').should('have.length', 2)
  rows('log').each(($event) => expect($event.text()).to.contain(world.logApplicationId))
})

Then('the audit log reports that no events match', () => {
  rows('log').should('have.length', 0)
  cy.contains('No audit logs match your search.').should('be.visible')
})

Then('failed, attempted, and successful events have different severity indicators', () => {
  row('log', 'login.failed').should('have.attr', 'data-type', 'danger')
  row('log', 'mfa.challenge.attempted').should('have.attr', 'data-type', 'warning')
  row('log', 'user.created').should('have.attr', 'data-type', 'success')
})

Then('the audit event is reported as not found', () => {
  cy.get('[role="alert"]').should('contain', `Log '${world.logId}' not found.`)
})
