@e2e
Feature: Public information pages
  As a visitor
  I want to read the service terms, privacy information, and sign-in help
  So that I understand how the identity service works

  Rule: Public guidance explains the service policies and account protection

    Scenario: The terms of use explain acceptable account security
      Given a visitor opens the terms of use
      Then I should see the heading Terms of use
      And I should see 1. Acceptable use
      And I should see Enable multi-factor authentication or a passkey

    Scenario: The privacy page explains data processing and retention
      Given a visitor opens the privacy information
      Then I should see the heading Privacy & cookies
      And I should see Data we process
      And I should see Audit logs are kept for 12 months

    Scenario: Sign-in help explains account locks and second factors
      Given a visitor opens sign-in help
      Then I should see the heading Help
      And I should see My account is locked
      And I should see Using a passkey or authenticator code