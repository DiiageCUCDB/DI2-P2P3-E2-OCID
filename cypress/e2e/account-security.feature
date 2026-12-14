Feature: Account security settings
  As an account holder
  I want to review the sign-in methods configured for my account
  So that I can understand how my account is protected

  Scenario: Configured password and external provider are listed as sign-in methods
    Given my account has a password and a linked Google account
    When I open the security section of my account
    Then my account email and configured sign-in methods are shown

  Scenario: An account without configured sign-in methods is identified
    Given my account has no configured sign-in methods
    When I open the security section of my account
    Then I am told that no sign-in method is configured

  Scenario: Registered passkeys are listed
    Given my account has a passkey named "MacBook"
    When I open the security section of my account
    Then the passkey "MacBook" is listed

  Scenario: A passkey can be removed
    Given my account has a passkey named "MacBook"
    When I open the security section of my account
    And I remove the passkey "MacBook"
    Then the passkey "MacBook" is no longer listed
