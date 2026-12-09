import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor'

const providers = [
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

const accountProfile = {
  id: '018f0000-0000-7000-8000-000000000103',
  email: 'alex@example.com',
  isOverlord: false,
  createdAt: '2026-01-01T10:00:00Z',
  updatedAt: '2026-01-03T14:05:00Z',
  applications: [],
}

const corsHeaders = {
  'access-control-allow-origin': 'http://localhost:4173',
  'access-control-allow-credentials': 'true',
}

function stubConnectorApi(initiallyLinked: boolean) {
  let googleLinked = initiallyLinked

  cy.intercept('GET', '**/api/account/me', {
    statusCode: 200,
    body: accountProfile,
    headers: corsHeaders,
  })

  cy.intercept('GET', '**/api/account/security', (request) => {
    request.reply({
      statusCode: 200,
      body: {
        passwordConfigured: true,
        externalProviders: googleLinked ? ['google'] : [],
      },
      headers: corsHeaders,
    })
  })

  cy.intercept('GET', '**/api/external/providers', {
    statusCode: 200,
    body: providers,
    headers: corsHeaders,
  })

  cy.intercept('GET', '**/api/external/connections', (request) => {
    request.reply({
      statusCode: 200,
      body: googleLinked ? [googleConnection] : [],
      headers: corsHeaders,
    })
  })

  cy.intercept('DELETE', '**/api/external/connections/google', (request) => {
    googleLinked = false
    request.reply({ statusCode: 204, headers: corsHeaders })
  })
}

Given('the external provider catalog has enabled Google and disabled GitHub', () => {
  stubConnectorApi(false)
})

Given('Google is linked and GitHub is unavailable', () => {
  stubConnectorApi(true)
})

When('I open external sign-in', () => {
  cy.visit('/signin')
})

When('I open sign-in after an existing-account connector error', () => {
  cy.visit('/signin?error=existing_account')
})

When('I open external connector settings', () => {
  cy.visit('/account/security')
})

When('I unlink the Google account', () => {
  cy.visit('/account/security')
  cy.contains('article', 'Google').contains('button', 'Unlink').click()
})

When('I return from a successful Google connection', () => {
  cy.visit('/account/security?external=linked-google')
})

When('I return from a failed external connection', () => {
  cy.visit('/account/security?external=link-failed')
})

Then('I can continue with Google', () => {
  cy.contains('button', 'Continue with Google').should('be.visible')
})

Then('GitHub is not offered for external sign-in', () => {
  cy.contains('button', 'Continue with GitHub').should('not.exist')
})

Then('I am told to connect the external provider from account settings', () => {
  cy.contains(
    'An account already exists for this email. Sign in the way you did before, then connect this provider from External connectors.',
  ).should('be.visible')
})

Then('Google is shown as connected to {string}', (email: string) => {
  cy.contains('article', 'Google').should('contain', email).and('contain', 'Connected')
})

Then('GitHub is marked as not configured', () => {
  cy.contains('article', 'GitHub').should('contain', 'Not configured')
})

Then('GitHub cannot be connected', () => {
  cy.contains('article', 'GitHub').contains('button', 'Connect account').should('be.disabled')
})

Then('Google is shown as not connected', () => {
  cy.contains('article', 'Google').should('contain', 'Not connected')
  cy.contains('article', 'Google').contains('button', 'Connect account').should('be.enabled')
})

Then('the Google connector is removed from sign-in methods', () => {
  cy.get('section[aria-label="Account security methods"]').should('not.contain', 'Google')
})

Then('I am told that the Google account was linked successfully', () => {
  cy.contains('[role="status"]', 'Google account linked successfully.').should('be.visible')
})

Then('the external callback result is removed from the URL', () => {
  cy.location('search').should('not.contain', 'external')
})

Then('I am told that the external account could not be linked', () => {
  cy.contains('[role="alert"]', 'The external account could not be linked. Please try again.').should(
    'be.visible',
  )
})