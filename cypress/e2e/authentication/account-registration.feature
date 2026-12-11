@e2e @security
Feature: Account registration and second-factor enrollment
  As a new account holder
  I want to create an account and enroll a second factor
  So that my account is protected before I sign in

  Rule: Registration accepts only valid account details

    Scenario: Registration rejects an invalid email address
      Given the registration form is open
      When I fill in Email address with not-an-email
      And I fill in Password with StrongPassword123!
      And I fill in Confirm password with StrongPassword123!
      And I press the Create account button
      Then I should see Enter a valid email address.
      And the registration form remains open

    Scenario: Registration enforces the password requirements
      Given the registration form is open
      When I fill in Email address with new.member@example.com
      And I fill in Password with weak
      And I fill in Confirm password with weak
      And I press the Create account button
      Then I should see Your password does not meet all the requirements.
      And the registration form remains open

    Scenario: Registration requires matching passwords
      Given the registration form is open
      When I fill in Email address with new.member@example.com
      And I fill in Password with StrongPassword123!
      And I fill in Confirm password with DifferentPassword456!
      And I press the Create account button
      Then I should see The two passwords do not match.
      And the registration form remains open

    Scenario: An existing account cannot be registered again
      Given the registration form is open
      When I fill in Email address with admin@accessflow.fr
      And I fill in Password with StrongPassword123!
      And I fill in Confirm password with StrongPassword123!
      And I press the Create account button
      Then I should see An account already exists with this email.
      And the registration form remains open

  Rule: A new account enrolls a second factor before receiving access

    Scenario: A new account cannot continue before enrolling a second factor
      Given the registration form is open
      When I fill in Email address with pending.member@example.com
      And I fill in Password with StrongPassword123!
      And I fill in Confirm password with StrongPassword123!
      And I press the Create account button
      Then the second-factor setup is shown
      And I cannot continue before enrolling a second factor

    Scenario: Authenticator enrollment rejects a code with fewer than six digits
      Given the registration form is open
      When I fill in Email address with invalid.code.member@example.com
      And I fill in Password with StrongPassword123!
      And I fill in Confirm password with StrongPassword123!
      And I press the Create account button
      And I choose the authenticator app enrollment method
      And I fill in 6-digit code with 12345
      And I press the Verify and enable button
      Then I should see The code must contain 6 digits.
      And the second-factor setup remains open

    Scenario: Authenticator setup displays a key before verification
      Given the registration form is open
      When I fill in Email address with authenticator.setup.member@example.com
      And I fill in Password with StrongPassword123!
      And I fill in Confirm password with StrongPassword123!
      And I press the Create account button
      And I choose the authenticator app enrollment method
      Then the authenticator setup key is displayed

    Scenario: A new account can enroll an authenticator before signing in
      Given the registration form is open
      When I fill in Email address with mfa.member@example.com
      And I fill in Password with StrongPassword123!
      And I fill in Confirm password with StrongPassword123!
      And I press the Create account button
      And I choose the authenticator app enrollment method
      And I fill in 6-digit code with 123456
      And I press the Verify and enable button
      Then the authenticator enrollment method is enabled

    Scenario: A new account can reach the user directory after authenticator enrollment
      Given the registration form is open
      When I fill in Email address with authenticator.access.member@example.com
      And I fill in Password with StrongPassword123!
      And I fill in Confirm password with StrongPassword123!
      And I press the Create account button
      And I choose the authenticator app enrollment method
      And I fill in 6-digit code with 123456
      And I press the Verify and enable button
      And I press the Continue button
      And I press the Allow button
      Then the user directory is shown

    Scenario: A new account can enroll a passkey before signing in
      Given the registration form is open
      When I fill in Email address with passkey.member@example.com
      And I fill in Password with StrongPassword123!
      And I fill in Confirm password with StrongPassword123!
      And I press the Create account button
      And I choose the passkey enrollment method
      And I create a passkey for the new account
      Then the passkey enrollment method is enabled

    Scenario: A new account can continue after enrolling a passkey
      Given the registration form is open
      When I fill in Email address with passkey.consent.member@example.com
      And I fill in Password with StrongPassword123!
      And I fill in Confirm password with StrongPassword123!
      And I press the Create account button
      And I choose the passkey enrollment method
      And I create a passkey for the new account
      When I press the Continue button
      Then consent is requested