Feature: Logs and monitoring in the OIDC dashboard
  As an administrator
  I want to review what happened in my organization
  So that I can spot suspicious activity

  Scenario: Administrator sees the recent events
    Given an organization where users have been active
    When the administrator opens the logs
    Then the most recent events are listed

  Scenario: A failed sign-in shows who, where and why
    Given a user who failed to sign in
    When the administrator opens the logs
    Then the event shows who failed to sign in, where and why

  Scenario: Administrator filters the logs by user
    Given a user who has been active
    When the administrator searches the logs for that user
    Then only the events of that user are listed

  Scenario: Administrator filters the logs by application
    Given an application with recent events
    When the administrator searches the logs for that application
    Then only the events of that application are listed

  Scenario: Administrator searches for something that never happened
    Given an organization where users have been active
    When the administrator searches the logs for something that never happened
    Then the administrator is told that no event was found

  Scenario: Security events stand out from normal ones
    Given events of different severity
    When the administrator opens the logs
    Then security events stand out from normal ones

  Scenario: Disabling a user is recorded in the logs
    Given a user with an active account
    When the administrator disables the account
    Then the disabling is recorded in the logs
