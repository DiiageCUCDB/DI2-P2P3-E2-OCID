@e2e @security
Feature: Account application access
  As an account holder
  I want to review the applications and scopes assigned to my account
  So that I know which services can use my identity

  Rule: Account holders can review the applications available to them

    Scenario: Assigned applications show their client IDs and scopes
      Given my account has assigned applications and scopes
      When I open the applications section of my account
      Then the assigned applications and scopes are shown

    Scenario: An account without application access sees an empty state
      Given my account has no assigned applications
      When I open the applications section of my account
      Then I am told that no applications are assigned