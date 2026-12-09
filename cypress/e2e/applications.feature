Feature: Client application management in the OIDC dashboard
  As an administrator
  I want to control the applications that use my identity provider
  So that only trusted applications can sign users in

  Scenario: Administrator sees every application
    Given an identity provider with registered applications
    When the administrator opens the applications list
    Then every application is listed with its status

  Scenario: Administrator sees what each application can request
    Given an identity provider with registered applications
    When the administrator opens the applications list
    Then each application shows the scopes it can request

  Scenario: Administrator searches for an application
    Given an identity provider with registered applications
    When the administrator searches for an application by name
    Then only the matching application is listed

  Scenario: Administrator registers a new application
    Given an application that is not registered yet
    When the administrator registers the application
    Then the application is listed as active with a client ID

  Scenario: An application cannot be registered without a name
    Given an application without a name
    When the administrator registers the application
    Then the administrator is told that the name is required

  Scenario: Administrator allows an application to read the logs
    Given an application that cannot read the logs
    When the administrator allows the application to read the logs
    Then the application can read the logs

  Scenario: Administrator revokes an application
    Given an active application
    When the administrator revokes the application
    Then the application is shown as revoked

  Scenario: A revoked application cannot be revoked again
    Given a revoked application
    When the administrator opens the applications list
    Then the administrator cannot revoke the application again
