import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor'

const callbackUrl = 'https://visitor.example.test/callback'

Given('a registered external application requests sign-in with state {string}', (state: string) => {
  cy.intercept('GET', `${callbackUrl}*`, (request) => {
    request.reply({ statusCode: 200, body: '<main>Visitor Portal</main>' })
  }).as('externalCallback')

  const query = new URLSearchParams({
    client_id: 'visitor-portal',
    redirect_uri: callbackUrl,
    response_type: 'code',
    scope: 'openid email',
    state,
  })
  cy.visit(`/signin?${query.toString()}`)
})

Then('the external website receives an authorization code and state {string}', (state: string) => {
  cy.wait('@externalCallback').then(({ request }) => {
    const callback = new URL(request.url)
    expect(callback.origin).to.equal(new URL(callbackUrl).origin)
    expect(callback.searchParams.get('code')).to.be.a('string').and.not.be.empty
    expect(callback.searchParams.get('state')).to.equal(state)
    expect(callback.searchParams.has('id_token')).to.equal(false)
    cy.wrap(callback.searchParams.get('code')).as('authorizationCode')
  })
})

Then('the visitor is sent to the external website instead of the administrator console', () => {
  cy.get('@externalCallback.all').should('have.length', 1).then((requests) => {
    const target = new URL(requests[0]!.request.url)
    expect(target.origin).to.equal(new URL(callbackUrl).origin)
    expect(target.pathname).not.to.equal('/users')
  })
})

When('the visitor website exchanges the code for tokens', () => {
  cy.get('@authorizationCode').then((code) => {
    cy.request({
      method: 'POST',
      url: '/oauth/token',
      body: {
        grant_type: 'authorization_code',
        code,
        client_id: 'visitor-portal',
        redirect_uri: callbackUrl,
      },
      failOnStatusCode: false,
    }).as('tokenResponse')
  })
})

Then('the ID token contains the email claim {string}', (email: string) => {
  cy.get('@tokenResponse').then((response) => {
    expect(response.status).to.equal(200)
    const idToken = response.body.id_token as string
    const [header, payload, signature] = idToken.split('.')
    expect(header).to.be.a('string').and.not.be.empty
    expect(signature).to.be.a('string').and.not.be.empty

    const base64Payload = payload!.replace(/-/g, '+').replace(/_/g, '/')
    const claims = JSON.parse(atob(base64Payload)) as { email?: string }
    expect(claims.email).to.equal(email)
  })
})

When('the visitor website tries to redeem the authorization code again', () => {
  cy.get('@authorizationCode').then((code) => {
    cy.request({
      method: 'POST',
      url: '/oauth/token',
      body: {
        grant_type: 'authorization_code',
        code,
        client_id: 'visitor-portal',
        redirect_uri: callbackUrl,
      },
      failOnStatusCode: false,
    }).as('replayResponse')
  })
})

Then('the token exchange is rejected with {string}', (error: string) => {
  cy.get('@replayResponse').its('body.error').should('equal', error)
})

Then('the visitor is told they do not have access to {string}', (application: string) => {
  cy.get('[role="alert"]')
    .should('be.visible')
    .and('contain', `You do not have access to ${application}.`)
})

Then('no authorization code is issued to the external application', () => {
  cy.get('@externalCallback.all').should('have.length', 0)
})

Then('the external website receives an access-denied response with state {string}', (state: string) => {
  cy.wait('@externalCallback').then(({ request }) => {
    const callback = new URL(request.url)
    expect(callback.searchParams.get('error')).to.equal('access_denied')
    expect(callback.searchParams.get('state')).to.equal(state)
    expect(callback.searchParams.has('code')).to.equal(false)
  })
})

Then('the identity provider explains that the application is not registered', () => {
  cy.get('[role="alert"]').should('contain', 'This application is not registered.')
})

Then('the identity provider explains that the callback is not allowed', () => {
  cy.get('[role="alert"]').should('contain', 'This callback URL is not allowed.')
})

Then('the identity provider explains that the requested access is invalid', () => {
  cy.get('[role="alert"]').should('contain', 'The requested access is invalid.')
})

Then('the authorization request is rejected on the identity website', () => {
  cy.location('pathname').should('eq', '/signin')
  cy.location('origin').should('eq', new URL(Cypress.config('baseUrl') ?? '').origin)
  cy.location('search').should('not.contain', 'code=')
})