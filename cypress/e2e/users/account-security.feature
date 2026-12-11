@e2e @security
Feature: Account security settings
  As an account holder
  I want to review the sign-in methods configured for my account
  So that I can understand how my account is protected

  Rule: Configured sign-in methods are visible to the account holder

    Scenario: Configured password and external provider are listed as sign-in methods
      Given my account has a password and a linked Google account
      When I open the security section of my account
      Then my account email and configured sign-in methods are shown

  Rule: An account with no sign-in method is clearly identified

    Scenario: An account without configured sign-in methods is identified
      Given my account has no configured sign-in methods
      When I open the security section of my account
      Then I am told that no sign-in method is configured