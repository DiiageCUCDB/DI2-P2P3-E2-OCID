// Shared state and helpers for the Cypress scenarios.

export type Person = { name: string; email: string }

export const ADMIN_EMAIL = 'admin@accessflow.fr'
export const USER_PASSWORD = 'demopassword'

// Seed data from src/lib/mocks/users.mocks.ts
export const SOPHIE: Person = { name: 'Sophie Martin', email: 'sophie.martin@example.com' }
export const THOMAS: Person = { name: 'Alex Dupont', email: 'alex.dupont@example.com' }
export const INES: Person = { name: 'Jamie Chen', email: 'jamie.chen@example.com' }
export const LUCAS: Person = { name: 'Lucas Petit', email: 'lucas.petit@example.com' }

export const USER_WITH_ROLE: Record<string, Person> = {
  administrator: SOPHIE,
  developer: THOMAS,
  viewer: INES,
}

export const world = {
  subject: THOMAS,
  newEmail: '',
  appName: '',
  roleName: '',
  logUserId: '',
  logApplicationId: '',
  logId: '',
  adminActive: false,
}

export function resetWorld() {
  world.subject = THOMAS
  world.newEmail = ''
  world.appName = ''
  world.roleName = ''
  world.logUserId = ''
  world.logApplicationId = ''
  world.logId = ''
  world.adminActive = false
}

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

export function signIn(email: string, password: string) {
  world.adminActive = false
  cy.visit('/signin')
  cy.get('[aria-label="Email address"]').clear()
  cy.get('[aria-label="Email address"]').type(email)
  cy.contains('button', 'Next').click()
  cy.get('[aria-label="Password"]').type(password, { log: false })
  cy.contains('button', 'Sign in').click()
}

export function signInAsSubject() {
  signIn(world.subject.email, USER_PASSWORD)
}

export function signOut() {
  world.adminActive = false
  cy.clearCookies()
  cy.clearLocalStorage()
  cy.window().then((win) => win.sessionStorage.clear())
}

// Admin pages are currently unguarded, so UI scenarios can exercise them without a backend session.
export function asAdministrator(actions: () => void) {
  cy.visit('/users')
  world.adminActive = true
  actions()
}

export function openPage(name: 'Users' | 'Roles' | 'Applications' | 'Logs') {
  cy.get('nav[aria-label="Main navigation"]').contains('a', name).click()
}

export function search(query: string, field = 'Search') {
  cy.get(`[aria-label="${field}"]`).clear()
  cy.get(`[aria-label="${field}"]`).type(query)
}

export function fillField(label: string, value: string) {
  cy.contains('label', label)
    .invoke('attr', 'for')
    .then((id) => {
      cy.get(`[id="${id}"]`).clear().type(value)
    })
}

export function addScope(name: string) {
  cy.get('[data-testid="scope-add"]').click()
  cy.get(`[aria-label="Toggle ${name}"]`).check()
  cy.get('[data-testid="scope-add"]').click()
}

export type RowKind = 'user' | 'role' | 'application' | 'log'

export const rows = (kind: RowKind) => cy.get(`[data-testid="${kind}-row"]`)
export const row = (kind: RowKind, text: string) => cy.contains(`[data-testid="${kind}-row"]`, text)

export function confirm(button: string) {
  cy.get('[role="dialog"]').contains('button', button).click()
}

export const roleBox = (role: string) =>
  cy
    .get('[data-testid="role-picker"]')
    .contains('label', capitalize(role))
    .find('input[type="checkbox"]')

export function openRoleDialog(person: Person) {
  openPage('Users')
  cy.get(`[aria-label="Edit ${person.name}"]`).click()
}

export function saveDialog() {
  confirm('Save changes')
}
