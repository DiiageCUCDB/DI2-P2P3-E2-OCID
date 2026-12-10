Feature: Public information pages
  As a visitor
  I want to read the service terms, privacy information, and sign-in help
  So that I understand how the identity service works

  Scenario: The terms of use explain acceptable account security
    Given I visit "/terms"
    Then I should see the heading "Terms of use"
    And I should see "1. Acceptable use"
    And I should see "Enable multi-factor authentication or a passkey"

  Scenario: The privacy page explains data processing and retention
    Given I visit "/privacy"
    Then I should see the heading "Privacy & cookies"
    And I should see "Data we process"
    And I should see "Audit logs are kept for 12 months"

  Scenario: Sign-in help explains account locks and second factors
    Given I visit "/help"
    Then I should see the heading "Help"
    And I should see "My account is locked"
    And I should see "Using a passkey or authenticator code"