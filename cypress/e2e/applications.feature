Feature: Client application management
  As an administrator
  I want to register and maintain client applications
  So that each application has the correct identity and requested scopes

  Scenario: The applications list shows each client and its type
    Given the registered client applications
    When the administrator opens client applications
    Then all registered applications show their client type and ID

  Scenario: The applications list shows requested scopes
    Given the registered client applications
    When the administrator opens client applications
    Then each application shows the scopes it can request

  Scenario: The administrator searches applications by name
    Given the registered client applications
    When the administrator searches applications for "Internal CRM"
    Then only the "Internal CRM" application is listed

  Scenario: The administrator searches applications by client ID
    Given the registered client applications
    When the administrator searches applications for "public-demo"
    Then only the "Public Demo App" application is listed

  Scenario: Registering a confidential application reveals its credentials once
    Given a new application named "Audit Portal"
    When the administrator registers the confidential application
    Then the one-time client secret is displayed
    And the generated client ID is displayed
    When the administrator finishes storing the client secret
    Then the new application details are shown

  Scenario: An application cannot be registered without a name
    Given a new application form
    When the administrator submits the application without a name
    Then the application name is required

  Scenario: An application rejects an insecure remote redirect URI
    Given a new application named "Unsafe Redirect Client"
    When the administrator submits an insecure remote redirect URI
    Then the redirect URI is rejected with a validation message

  Scenario: The administrator adds a scope to an application
    Given the registered client applications
    When the administrator adds the "logs:read" scope to "Internal CRM"
    Then the application details include the "logs:read" scope

  Scenario: Registering a public application does not create a secret
    Given a new application named "Public Status Client"
    When the administrator registers a public application
    Then the public application details are shown without a client secret

  Scenario: Deleting an application removes it from the list
    Given an existing application named "Public Demo App"
    When the administrator deletes that application
    Then the deleted application is no longer listed
