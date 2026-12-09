import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor'

const accountEmail = 'alex@example.com'
const applicationProfile = {
  id: '018f0000-0000-7000-8000-000000000103',
  email: accountEmail,
  isOverlord: false,
  createdAt: '2026-01-01T10:00:00Z',
  updatedAt: '2026-01-03T14:05:00Z',
}

const corsHeaders = {
  'access-control-allow-origin': 'http://localhost:4173',
  'access-control-allow-credentials': 'true',
}

function stubAccountApplications(applications: Array<{
  id: string
  name: string
  clientId: string
  scopes: string[]
}>) {
  cy.intercept('GET', '**/api/account/me', {
    statusCode: 200,
    body: { ...applicationProfile, applications },
    headers: corsHeaders,
  })
}

Given('my account has assigned applications and scopes', () => {
  stubAccountApplications([
    {
      id: '00000000-0000-4000-8000-0000000000a2',
      name: 'Internal CRM',
      clientId: 'internal-crm',
      scopes: ['email', 'openid', 'users:read'],
    },
    {
      id: '00000000-0000-4000-8000-0000000000a3',
      name: 'Public Demo App',
      clientId: 'public-demo',
      scopes: [],
    },
  ])
})

Given('my account has no assigned applications', () => {
  stubAccountApplications([])
})

When('I open the applications section of my account', () => {
  cy.visit('/account/applications')
})

Then('the assigned applications and scopes are shown', () => {
  cy.contains('section[aria-label="Applications and scopes"]', accountEmail).should('be.visible')
  cy.contains('article', 'Internal CRM')
    .should('contain', 'internal-crm')
    .and('contain', 'email, openid, users:read')
  cy.contains('article', 'Public Demo App')
    .should('contain', 'public-demo')
    .and('contain', 'No scopes assigned')
})

Then('I am told that no applications are assigned', () => {
  cy.contains('No applications are assigned to this account.').should('be.visible')
})