Feature: Role management in the OIDC dashboard
  As an administrator
  I want to give users the role that matches their job
  So that they only get the access they need

  Scenario: Administrator sees what each role allows
    Given the roles of the organization
    When the administrator opens a user to change their role
    Then each role is shown with its description

  Scenario: New users get the developer role by default
    Given an email address that is not used yet
    When the administrator starts creating a user with that email address
    Then the developer role is preselected

  Scenario: Administrator replaces the role of a user
    Given a user with the role viewer
    When the administrator changes the role to developer
    Then the user has only the role developer

  Scenario: Administrator gives a user several roles
    Given a user with the role developer
    When the administrator adds the role viewer
    Then the user has the roles developer and viewer

  Scenario: A user cannot be left without a role
    Given a user with the role viewer
    When the administrator removes the role viewer
    Then the administrator is told that a user needs at least one role
