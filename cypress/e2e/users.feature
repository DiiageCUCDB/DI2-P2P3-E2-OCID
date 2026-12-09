Feature: User management in the OIDC dashboard
  As an administrator
  I want to see and maintain the users of my organization
  So that the right people have an account

  Scenario: Administrator sees every user
    Given an organization with several users
    When the administrator opens the users list
    Then the administrator sees every user with their role and status

  Scenario: Administrator searches for a user by name
    Given an organization with several users
    When the administrator searches for a user by name
    Then only the matching user is listed

  Scenario: Administrator searches for a user by email address
    Given an organization with several users
    When the administrator searches for a user by email address
    Then only the matching user is listed

  Scenario: Administrator searches for a user who does not exist
    Given an organization with several users
    When the administrator searches for a user that does not exist
    Then the administrator is told that no user was found

  Scenario: Administrator creates a user
    Given an email address that is not used yet
    When the administrator creates a user with that email address
    Then the new user appears in the users list as active

  Scenario: Administrator cannot create a second account with the same email address
    Given an email address that already belongs to a user
    When the administrator creates a user with that email address
    Then the administrator is told that an account already exists with this email

  Scenario: Administrator enables a disabled account
    Given a user whose account is disabled
    When the administrator enables the account
    Then the user can log in again

  Scenario: Administrator deletes a user
    Given a user with an active account
    When the administrator deletes the account
    Then the user no longer appears in the users list
