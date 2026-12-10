@planned
Feature: External application authorization
  As a visitor or administrator
  I want to sign in to a requesting website through the identity service
  So that I return to the correct website with only the access I was granted

  Scenario: An authorized visitor returns to the requesting website and receives an ID token
    Given a registered external application requests sign-in with state "visitor-state"
    When I fill in "Email address" with "visitor@example.com"
    And I press the "Next" button
    And I fill in "Password" with "visitor-password"
    And I press the "Sign in" button
    And I choose authenticator code verification
    And I fill in "6-digit code" with "123456"
    And I press the "Verify and sign in" button
    And I press the "Allow" button
    Then the external website receives an authorization code and state "visitor-state"
    And the visitor is sent to the external website instead of the administrator console
    When the visitor website exchanges the code for tokens
    Then the ID token contains the email claim "visitor@example.com"
    When the visitor website tries to redeem the authorization code again
    Then the token exchange is rejected with "invalid_grant"

  Scenario: A visitor without access is told why sign-in cannot continue
    Given a registered external application requests sign-in with state "denied-state"
    When I fill in "Email address" with "visitor@example.com"
    And I press the "Next" button
    And I fill in "Password" with "visitor-password"
    And I press the "Sign in" button
    And I choose authenticator code verification
    And I fill in "6-digit code" with "123456"
    And I press the "Verify and sign in" button
    Then the visitor is told they do not have access to "Visitor Portal"
    And no authorization code is issued to the external application

  Scenario: Declining requested access returns an access-denied response to the website
    Given a registered external application requests sign-in with state "consent-state"
    When I fill in "Email address" with "admin@accessflow.fr"
    And I press the "Next" button
    And I fill in "Password" with "demopassword"
    And I press the "Sign in" button
    And I choose authenticator code verification
    And I fill in "6-digit code" with "123456"
    And I press the "Verify and sign in" button
    And I press the "Deny" button
    Then the external website receives an access-denied response with state "consent-state"

  Scenario: An unregistered application cannot start authorization
    Given I visit "/signin?client_id=unknown-client&redirect_uri=https%3A%2F%2Funknown.example.test%2Fcallback&response_type=code&scope=openid&state=unknown-state"
    Then the identity provider explains that the application is not registered
    And the authorization request is rejected on the identity website

  Scenario: An unregistered callback is rejected without redirecting to it
    Given I visit "/signin?client_id=visitor-portal&redirect_uri=https%3A%2F%2Fevil.example.test%2Fcallback&response_type=code&scope=openid&state=unsafe-state"
    Then the identity provider explains that the callback is not allowed
    And the authorization request is rejected on the identity website

  Scenario: A request for an unknown scope is rejected
    Given I visit "/signin?client_id=visitor-portal&redirect_uri=https%3A%2F%2Fvisitor.example.test%2Fcallback&response_type=code&scope=openid%20admin&state=scope-state"
    Then the identity provider explains that the requested access is invalid
    And the authorization request is rejected on the identity website