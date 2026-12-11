@e2e @security @planned
Feature: External application authorization
  As a visitor or administrator
  I want to sign in to a requesting website through the identity service
  So that I return to the correct website with only the access I was granted

  Rule: Authorized visitors receive a code that can be exchanged for their identity

    Scenario: An authorized visitor returns to the requesting website with the requested state
      Given a registered external application requests sign-in with state visitor-state
      When I fill in Email address with visitor@example.com
      And I press the Next button
      And I fill in Password with visitor-password
      And I press the Sign in button
      And I choose authenticator code verification
      And I fill in 6-digit code with 123456
      And I press the Verify and sign in button
      And I press the Allow button
      And the visitor website captures its authorization response
      Then the external website receives an authorization code and state visitor-state
      And the visitor is sent to the external website instead of the administrator console

    Scenario: Exchanging an authorization code returns the visitor's identity claim
      Given a registered external application requests sign-in with state token-state
      When I fill in Email address with visitor@example.com
      And I press the Next button
      And I fill in Password with visitor-password
      And I press the Sign in button
      And I choose authenticator code verification
      And I fill in 6-digit code with 123456
      And I press the Verify and sign in button
      And I press the Allow button
      And the visitor website captures its authorization response
      When the visitor website exchanges the code for tokens
      Then the external website receives an authorization code and state token-state
      And the ID token contains the email claim visitor@example.com

    Scenario: An authorization code cannot be redeemed more than once
      Given a registered external application requests sign-in with state single-use-state
      When I fill in Email address with visitor@example.com
      And I press the Next button
      And I fill in Password with visitor-password
      And I press the Sign in button
      And I choose authenticator code verification
      And I fill in 6-digit code with 123456
      And I press the Verify and sign in button
      And I press the Allow button
      And the visitor website captures its authorization response
      When the visitor website exchanges the code for tokens
      And the visitor website tries to redeem the authorization code again
      Then the external website receives an authorization code and state single-use-state
      And the first exchange succeeds and replay is rejected with invalid_grant

  Rule: Access denial is returned to the requesting website

    Scenario: A visitor without access is told why sign-in cannot continue
      Given a registered external application requests sign-in with state denied-state
      When I fill in Email address with visitor@example.com
      And I press the Next button
      And I fill in Password with visitor-password
      And I press the Sign in button
      And I choose authenticator code verification
      And I fill in 6-digit code with 123456
      And I press the Verify and sign in button
      Then the visitor is told they do not have access to Visitor Portal
      And no authorization code is issued to the external application

    Scenario: Declining requested access returns an access-denied response to the website
      Given a registered external application requests sign-in with state consent-state
      When I fill in Email address with admin@accessflow.fr
      And I press the Next button
      And I fill in Password with demopassword
      And I press the Sign in button
      And I choose authenticator code verification
      And I fill in 6-digit code with 123456
      And I press the Verify and sign in button
      And I press the Deny button
      Then the external website receives an access-denied response with state consent-state

  Rule: The identity provider rejects requests with unregistered application details

    Scenario Outline: An invalid authorization request is rejected on the identity website
      Given an authorization request with invalid <configuration>
      Then the identity provider explains that <problem>
      And the authorization request is rejected on the identity website

      Examples:
        | configuration      | problem                           |
        | unregistered client | the application is not registered |
        | unapproved callback | the callback is not allowed       |
        | unknown scope       | the requested access is invalid   |