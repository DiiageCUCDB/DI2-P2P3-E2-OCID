Feature: User permission management in the OIDC dashboard
  As an administrator
  I want to manage my users' permissions
  So that I can control who can log in and access resources

  Scenario: Administrator disables a user account
    Given a user with an active account
    When the administrator disables the account
    Then the user can no longer log in

  Scenario: Disabling an account ends the user's session
    Given a user who is logged in to an application
    When the administrator disables the account
    Then the user is sent back to the login page on their next action

  Scenario: Administrator grants a user access to an application
    Given a user without access to the reports application
    When the administrator grants the user access to the reports application
    Then the user can open the reports application

  Scenario: Administrator removes a user's access to an application
    Given a user with access to the reports application
    When the administrator removes the user's access to the reports application
    Then the user is told that they do not have access to the reports application

  Scenario: Administrator assigns a role to a user
    Given a user with the role viewer
    When the administrator changes the role to editor
    Then the user can edit documents in the reports application

  Scenario: A user without the admin role cannot open the dashboard
    Given a user without the admin role
    When the user opens the dashboard
    Then the user is told that they do not have access
