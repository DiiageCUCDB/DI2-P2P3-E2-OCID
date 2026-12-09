Feature: User administrator privileges
  As an administrator
  I want to control which accounts have administrator privileges
  So that elevated access is granted only when it is needed

  Scenario: New users do not receive administrator privileges by default
    Given an unused user email address
    When the administrator opens a new user form using that email address
    Then administrator access is not selected by default

  Scenario: The administrator can grant elevated access to a user
    Given the standard user "alex.dupont@example.com"
    When the administrator grants that user administrator privileges
    Then the user is listed as an administrator

  Scenario: The administrator can remove elevated access from an account
    Given the administrator account "sophie.martin@example.com"
    When the administrator removes that user's administrator privileges
    Then the user is listed as a standard user
