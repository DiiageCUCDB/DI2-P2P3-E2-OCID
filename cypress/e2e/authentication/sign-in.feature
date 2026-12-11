@e2e @security
Feature: Sign-in and application entry
  As a visitor
  I want to reach the sign-in screen and authenticate securely
  So that I can access the application

  Rule: Visitors can reach sign-in from the application or an invalid link

    Scenario: The application opens at sign-in
      Given I open the application
      Then the sign-in page is shown

    Scenario: An unknown page returns the visitor to sign-in
      Given a visitor follows an invalid application link
      Then the sign-in page is shown

  Rule: Email entry rejects empty or malformed addresses

    Scenario: An empty email address is rejected
      Given the sign-in page is open
      When I submit an empty email address
      Then I should see Enter your email address.
      And the sign-in page is shown

    Scenario: An invalid email address is rejected
      Given the sign-in page is open
      When I fill in Email address with not-an-email
      And I press the Next button
      Then I should see Enter a valid email address.
      And the sign-in page is shown

  Rule: A locked account cannot continue to password sign-in

    Scenario: A locked account cannot continue to password sign-in
      Given the sign-in page is open
      When I fill in Email address with locked@example.com
      And I press the Next button
      Then I should see This account is locked. Contact your administrator.
      And the sign-in page is shown

  Rule: Password authentication must reject missing or invalid credentials

    Scenario: A password is required
      Given the sign-in page is open
      When I fill in Email address with admin@accessflow.fr
      And I press the Next button
      And I submit an empty password
      Then I should see Enter your password.
      And I should see the heading Enter your password

    Scenario Outline: Invalid credentials are rejected without revealing account status
      Given the sign-in page is open
      When I fill in Email address with <email>
      And I press the Next button
      And I fill in Password with <password>
      And I press the Sign in button
      Then I should see Invalid email or password.
      And I should see the heading Enter your password

      Examples:
        | email               | password       |
        | unknown@example.com | any-password   |
        | admin@accessflow.fr | wrong-password |
        | visitor@example.com | wrong-password |

    @smoke
    Scenario: Valid credentials start second-factor verification
      Given the sign-in page is open
      When I fill in Email address with admin@accessflow.fr
      And I press the Next button
      And I fill in Password with demopassword
      And I press the Sign in button
      Then I should see the heading Verify it's you

  Rule: A visitor can correct the email address before signing in

    Scenario: Returning to email entry keeps the address
      Given the sign-in page is open
      When I fill in Email address with admin@accessflow.fr
      And I press the Next button
      And I return to the email entry step
      Then the sign-in page is shown
      And the email address remains admin@accessflow.fr