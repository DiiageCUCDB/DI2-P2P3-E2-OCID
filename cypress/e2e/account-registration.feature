Feature: Account registration and second-factor enrollment
  As a new account holder
  I want to create an account and enroll a second factor
  So that my account is protected before I sign in

  Scenario: Registration rejects an invalid email address
    Given I visit "/register"
    When I fill in "Email address" with "not-an-email"
    And I fill in "Password" with "StrongPassword123!"
    And I fill in "Confirm password" with "StrongPassword123!"
    And I press the "Create account" button
    Then I should see "Enter a valid email address."
    And I should be on "/register"

  Scenario: Registration enforces the password requirements
    Given I visit "/register"
    When I fill in "Email address" with "new.member@example.com"
    And I fill in "Password" with "weak"
    And I fill in "Confirm password" with "weak"
    And I press the "Create account" button
    Then I should see "Your password does not meet all the requirements."
    And I should be on "/register"

  Scenario: Registration requires matching passwords
    Given I visit "/register"
    When I fill in "Email address" with "new.member@example.com"
    And I fill in "Password" with "StrongPassword123!"
    And I fill in "Confirm password" with "DifferentPassword456!"
    And I press the "Create account" button
    Then I should see "The two passwords do not match."
    And I should be on "/register"

  Scenario: An existing account cannot be registered again
    Given I visit "/register"
    When I fill in "Email address" with "admin@accessflow.fr"
    And I fill in "Password" with "StrongPassword123!"
    And I fill in "Confirm password" with "StrongPassword123!"
    And I press the "Create account" button
    Then I should see "An account already exists with this email."
    And I should be on "/register"

  Scenario: A new account can enroll an authenticator before signing in
    Given I visit "/register"
    When I fill in "Email address" with "mfa.member@example.com"
    And I fill in "Password" with "StrongPassword123!"
    And I fill in "Confirm password" with "StrongPassword123!"
    And I press the "Create account" button
    Then I should be on "/setup-2fa"
    And I cannot continue before enrolling a second factor
    When I choose the authenticator app enrollment method
    Then the authenticator setup key is displayed
    When I fill in "6-digit code" with "12345"
    And I press the "Verify and enable" button
    Then I should see "The code must contain 6 digits."
    When I fill in "6-digit code" with "123456"
    And I press the "Verify and enable" button
    Then the authenticator enrollment method is enabled
    When I press the "Continue" button
    Then I should be on "/consent"
    When I press the "Allow" button
    Then I should be on "/users"

  Scenario: A new account can enroll a passkey before signing in
    Given I visit "/register"
    When I fill in "Email address" with "passkey.member@example.com"
    And I fill in "Password" with "StrongPassword123!"
    And I fill in "Confirm password" with "StrongPassword123!"
    And I press the "Create account" button
    Then I should be on "/setup-2fa"
    When I choose the passkey enrollment method
    And I create a passkey for the new account
    Then the passkey enrollment method is enabled
    When I press the "Continue" button
    Then I should be on "/consent"