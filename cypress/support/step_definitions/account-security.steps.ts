import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor'

const securityProfile = {
  id: '018f0000-0000-7000-8000-000000000103',
  email: 'alex@example.com',
  isOverlord: false,
  createdAt: '2026-01-01T10:00:00Z',
  updatedAt: '2026-01-03T14:05:00Z',
  applications: [],
}

const securityProviders = [
  { id: 'google', name: 'Google', enabled: true },
  { id: 'github', name: 'GitHub', enabled: false },
]

const googleConnection = {
  provider: 'google',
  email: 'alex@example.com',
  displayName: 'Alex Dupont',
  linkedAt: '2026-01-03T14:05:00Z',
  accessTokenExpiresAt: null,
}

const corsHeaders = {
  'access-control-allow-origin': 'http://localhost:4173',
  'access-control-allow-credentials': 'true',
}

const macPasskey = {
  id: '018f0000-0000-7000-8000-0000000001a1',
  name: 'MacBook',
  isBackedUp: true,
  createdAt: '2026-01-02T09:00:00Z',
  lastUsedAt: null,
}

function stubSecurityApi(
  passwordConfigured: boolean,
  linkedProviders: string[],
  passkeys: (typeof macPasskey)[] = [],
) {
  cy.intercept('GET', '**/api/account/passkeys', {
    statusCode: 200,
    body: passkeys,
    headers: corsHeaders,
  })
  cy.intercept('GET', '**/api/account/me', {
    statusCode: 200,
    body: securityProfile,
    headers: corsHeaders,
  })
  cy.intercept('GET', '**/api/account/security', {
    statusCode: 200,
    body: { passwordConfigured, externalProviders: linkedProviders },
    headers: corsHeaders,
  })
  cy.intercept('GET', '**/api/external/providers', {
    statusCode: 200,
    body: securityProviders,
    headers: corsHeaders,
  })
  cy.intercept('GET', '**/api/external/connections', {
    statusCode: 200,
    body: linkedProviders.includes('google') ? [googleConnection] : [],
    headers: corsHeaders,
  })
}

Given('my account has a password and a linked Google account', () => {
  stubSecurityApi(true, ['google'])
})

Given('my account has a passkey named {string}', (name: string) => {
  stubSecurityApi(true, [], [{ ...macPasskey, name }])
  cy.intercept('DELETE', `**/api/account/passkeys/${macPasskey.id}`, {
    statusCode: 204,
    headers: corsHeaders,
  }).as('removePasskey')
})

Given('my account has no configured sign-in methods', () => {
  stubSecurityApi(false, [])
})

When('I open the security section of my account', () => {
  cy.visit('/account/security')
})

Then('my account email and configured sign-in methods are shown', () => {
  cy.get('section[aria-label="Account security methods"]')
    .should('contain', 'alex@example.com')
    .and('contain', 'OCID password')
    .and('contain', 'Configured')
    .and('contain', 'Google')
    .and('contain', 'Connected')
})

Then('I am told that no sign-in method is configured', () => {
  cy.contains('No sign-in method is configured.').should('be.visible')
})

Then('the passkey {string} is listed', (name: string) => {
  cy.get('section[aria-label="Passkeys"]').should('contain', name).and('contain', 'Synced')
})

When('I remove the passkey {string}', (name: string) => {
  cy.get(`button[aria-label="Remove passkey ${name}"]`).click()
  cy.contains('button', /^Remove$/).click()
  cy.wait('@removePasskey')
})

Then('the passkey {string} is no longer listed', (name: string) => {
  cy.get('section[aria-label="Passkeys"]')
    .should('not.contain', name)
    .and('contain', 'No passkey yet.')
})
