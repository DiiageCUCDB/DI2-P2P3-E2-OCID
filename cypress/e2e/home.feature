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

  Scenario: An unknown account cannot sign in
    Given I visit "/signin"
    When I fill in "Email address" with "unknown@example.com"
    And I press the "Next" button
    And I press the "Sign in" button
    Then I should see "Invalid email or password."
    And I should be on "/signin"

  Scenario: The demo administrator completes multi-factor sign-in
    Given I visit "/signin"
    When I fill in "Email address" with "admin@accessflow.fr"
    And I press the "Next" button
    And I press the "Sign in" button
    And I choose authenticator code verification
    And I fill in "6-digit code" with "123456"
    And I press the "Verify and sign in" button
    And I press the "Allow" button
    Then I should be on "/users"
    And I should see the heading "Users"
