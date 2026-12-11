@smoke
Feature: Sign-in and application entry
  As a visitor
  I want to reach the sign-in screen and authenticate securely
  So that I can access the application

  Scenario: The application root opens the sign-in screen
    Given I visit "/"
    Then I should see the heading "Sign in"
    And I should be on "/signin"

  Scenario: An unknown page returns to sign-in
    Given I visit "/this-page-does-not-exist"
    Then I should see the heading "Sign in"
    And I should be on "/signin"

  Scenario: An empty email address is required
    Given I visit "/signin"
    When I submit an empty email address
    Then I should see "Enter your email address."
    And I should see the heading "Sign in"

  Scenario: An invalid email address is rejected
    Given I visit "/signin"
    When I fill in "Email address" with "not-an-email"
    And I press the "Next" button
    Then I should see "Enter a valid email address."
    And I should see the heading "Sign in"

  Scenario: A locked account cannot continue to password sign-in
    Given I visit "/signin"
    When I fill in "Email address" with "locked@example.com"
    And I press the "Next" button
    Then I should see "This account is locked. Contact your administrator."
    And I should see the heading "Sign in"

  Scenario: A password is required
    Given I visit "/signin"
    When I fill in "Email address" with "admin@accessflow.fr"
    And I press the "Next" button
    And I submit an empty password
    Then I should see "Enter your password."
    And I should see the heading "Enter your password"

  Scenario Outline: Invalid credentials are rejected without revealing account status
    Given I visit "/signin"
    When I fill in "Email address" with "<email>"
    And I press the "Next" button
    And I fill in "Password" with "<password>"
    And I press the "Sign in" button
    Then I should see "Invalid email or password."
    And I should see the heading "Enter your password"

    Examples:
      | email                 | password       |
      | unknown@example.com   | any-password   |
      | admin@accessflow.fr   | wrong-password |
      | visitor@example.com   | wrong-password |

  Scenario: Valid credentials start second-factor verification
    Given I visit "/signin"
    When I fill in "Email address" with "admin@accessflow.fr"
    And I press the "Next" button
    And I fill in "Password" with "demopassword"
    And I press the "Sign in" button
    Then I should see the heading "Verify it's you"

  Scenario: Returning to email entry keeps the address
    Given I visit "/signin"
    When I fill in "Email address" with "admin@accessflow.fr"
    And I press the "Next" button
    And I return to the email entry step
    Then I should see the heading "Sign in"
    And the email address remains "admin@accessflow.fr"