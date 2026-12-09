// Shared state and helpers for the administrator-console step definitions.
//
// UI contract (the screens are not built yet):
//   - nav[aria-label="Main navigation"] with Users / Applications / Logs buttons
//   - list rows are [data-testid="user-row" | "application-row" | "log-row"]
//   - log rows carry data-type="success|info|warning|danger"
//   - the search field is [aria-label="Search"]
//   - row actions are buttons labelled "<Action> <name>", e.g. "Disable Thomas Bernard",
//     "Edit Thomas Bernard", "Grant Reports to Thomas Bernard", "Revoke Mobile application"
//   - dialogs use role="dialog"; role and scope pickers are checkboxes inside
//     [data-testid="role-picker"] / [data-testid="scope-picker"]

export type Person = { name: string; email: string }

export const ADMIN_EMAIL = 'admin@accessflow.fr'
export const USER_PASSWORD = 'demopassword'

// Seed data from src/lib/data/mock-data.ts
export const SOPHIE: Person = { name: 'Sophie Martin', email: 'sophie.martin@acme.fr' } // Administrator
export const THOMAS: Person = { name: 'Thomas Bernard', email: 'thomas.bernard@acme.fr' } // Developer
export const INES: Person = { name: 'Inès Robert', email: 'ines.robert@acme.fr' } // Viewer
export const LUCAS: Person = { name: 'Lucas Petit', email: 'lucas.petit@acme.fr' } // Suspended

export const USER_WITH_ROLE: Record<string, Person> = {
  administrator: SOPHIE,
  developer: THOMAS,
  viewer: INES,
}

export const world = {
  subject: THOMAS,
  newEmail: '',
  appName: '',
  adminActive: false,
}

export function resetWorld() {
  world.subject = THOMAS
  world.newEmail = ''
  world.appName = ''
  world.adminActive = false
}

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

export function signIn(email: string, password: string) {
  world.adminActive = false
  cy.visit('/signin')
  cy.get('[aria-label="Email"]').clear()
  cy.get('[aria-label="Email"]').type(email)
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

/**
 * Runs `actions` as the administrator. The session is opened once per scenario: the mocked
 * backend keeps its state in memory, so reloading the app between steps would reset it.
 */
export function asAdministrator(actions: () => void) {
  if (!world.adminActive) {
    cy.session(
      `admin:${ADMIN_EMAIL}`,
      () => {
        cy.visit('/signin')
        cy.contains('button', 'Next').click()
        cy.contains('button', 'Sign in').click()
        cy.contains('Authenticator code (MFA)').click()
        cy.get('[aria-label="6-digit code"]').type('123456')
        cy.contains('button', 'Verify and sign in').click()
        cy.contains('button', 'Allow').click()
        cy.contains('h1', 'Dashboard').should('be.visible')
      },
      { cacheAcrossSpecs: false },
    )
    cy.visit('/')
    world.adminActive = true
  }
  actions()
}

export function openPage(name: 'Users' | 'Applications' | 'Logs') {
  cy.get('nav[aria-label="Main navigation"]').contains('button', name).click()
}

export function search(query: string) {
  cy.get('[aria-label="Search"]').clear()
  cy.get('[aria-label="Search"]').type(query)
}

export type RowKind = 'user' | 'application' | 'log'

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
