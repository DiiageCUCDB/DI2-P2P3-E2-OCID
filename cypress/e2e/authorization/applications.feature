@e2e @security
Feature: Client application management
  As an administrator
  I want to register and maintain client applications
  So that each application has the correct identity and requested scopes

  Rule: The application catalog makes registered client configuration discoverable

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
      When the administrator searches applications for Internal CRM
      Then only the Internal CRM application is listed

    Scenario: The administrator searches applications by client ID
      Given the registered client applications
      When the administrator searches applications for public-demo
      Then only the Public Demo App application is listed

    Scenario: Searching for an unknown application shows an empty state
      Given the registered client applications
      When the administrator searches applications for no-such-application
      Then the application catalog shows no matches

  Rule: Application registration enforces safe callback and credential requirements

    Scenario: Registering a confidential application reveals its credentials once
      Given a new application named Audit Portal
      When the administrator registers the confidential application
      Then the one-time client secret is displayed
      And the generated client ID is displayed

    Scenario: Finishing credential storage opens the new application details
      Given a new application named Credential Storage Portal
      When the administrator registers the confidential application
      And the administrator finishes storing the client secret
      Then the new application details are shown

    Scenario: An application cannot be registered without a name
      Given a new application form
      When the administrator submits the application without a name
      Then the application name is required

    Scenario: An application rejects an insecure remote redirect URI
      Given a new application named Unsafe Redirect Client
      When the administrator submits an insecure remote redirect URI
      Then the redirect URI is rejected with a validation message

    Scenario: Registering a public application does not create a secret
      Given a new application named Public Status Client
      When the administrator registers a public application
      Then the public application details are shown without a client secret

  Rule: Existing application settings can be reviewed and maintained

    Scenario: The administrator adds a scope to an application
      Given the registered client applications
      When the administrator adds the logs:read scope to Internal CRM
      Then the application details include the logs:read scope

    Scenario: Deleting an application removes it from the list
      Given an existing application named Public Demo App
      When the administrator deletes that application
      Then the deleted application is no longer listed

    Scenario: Opening an application shows its redirect URI and consent policy
      Given an existing application named Internal CRM
      When the administrator opens the details of that application
      Then the application detail shows its callback and consent settings

    Scenario: The administrator updates an application's name and callback URI
      Given an existing application named Internal CRM
      When the administrator renames it to Customer CRM with callback https://customer.example.com/callback
      Then the application detail shows the updated callback

    Scenario: A confidential client secret can be regenerated after confirmation
      Given an existing application named Admin Dashboard
      When the administrator confirms secret regeneration
      Then the one-time client secret is displayed

    Scenario: A public application has no secret regeneration action
      Given an existing application named Public Demo App
      When the administrator opens the details of that application
      Then secret regeneration is not available
