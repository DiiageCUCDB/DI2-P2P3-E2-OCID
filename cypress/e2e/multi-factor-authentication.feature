@smoke
Feature: Multi-factor authentication
  As an account holder
  I want to verify my identity with a second factor
  So that I can securely access the application

  Scenario: The demo administrator signs in with an authenticator code
    Given I visit "/"
    When I fill in "Email address" with "admin@accessflow.fr"
    And I press the "Next" button
    And I fill in "Password" with "demopassword"
    And I press the "Sign in" button
    And I should see the heading "Verify it's you"
    And I choose authenticator code verification
    And I fill in "6-digit code" with "123456"
    And I press the "Verify and sign in" button
    And I press the "Allow" button
    Then I should be on "/users"
    And I should see the heading "Users"

  Scenario: A visitor with valid credentials reaches multi-factor verification
    Given I visit "/"
    When I fill in "Email address" with "visitor@example.com"
    And I press the "Next" button
    And I fill in "Password" with "visitor-password"
    And I press the "Sign in" button
    Then I should see the heading "Verify it's you"
    And I should see "visitor@example.com"

  Scenario: The demo administrator signs in with a passkey
    Given I visit "/"
    When I fill in "Email address" with "admin@accessflow.fr"
    And I press the "Next" button
    And I fill in "Password" with "demopassword"
    And I press the "Sign in" button
    And I should see the heading "Verify it's you"
    And I choose passkey verification
    And I should see the heading "Passkey"
    And I press the "Use a passkey" button
    And I press the "Allow" button
    Then I should be on "/users"
    And I should see the heading "Users"

  Scenario: An authenticator code with fewer than six digits is rejected
    Given I visit "/"
    When I fill in "Email address" with "admin@accessflow.fr"
    And I press the "Next" button
    And I fill in "Password" with "demopassword"
    And I press the "Sign in" button
    And I choose authenticator code verification
    And I fill in "6-digit code" with "12345"
    And I press the "Verify and sign in" button
    Then I should see "The code must contain 6 digits."
    And I should be on "/2fa"

  Scenario: An administrator can cancel before completing multi-factor verification
    Given I visit "/"
    When I fill in "Email address" with "admin@accessflow.fr"
    And I press the "Next" button
    And I fill in "Password" with "demopassword"
    And I press the "Sign in" button
    And I press the "Back to sign in" button
    Then I should see the heading "Sign in"
    And I should be on "/signin"

  Scenario: An administrator can decline the consent request
    Given I visit "/"
    When I fill in "Email address" with "admin@accessflow.fr"
    And I press the "Next" button
    And I fill in "Password" with "demopassword"
    And I press the "Sign in" button
    And I choose authenticator code verification
    And I fill in "6-digit code" with "123456"
    And I press the "Verify and sign in" button
    And I press the "Deny" button
    Then I should see "Access denied: you declined to authorize AccessFlow Admin Console."
    And I should be on "/signin"