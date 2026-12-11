@e2e @security
Feature: Role and scope management
  As an administrator
  I want to define reusable roles and their scopes
  So that application permissions can be managed consistently

  Rule: The role catalog makes available roles and their permissions discoverable

    Scenario: The role list shows the built-in roles and scopes
      Given the seeded role catalog
      When the administrator opens the role catalog
      Then the built-in roles and their scopes are listed

    Scenario: The administrator searches roles by name
      Given the seeded role catalog
      When the administrator searches roles for support
      Then only the support role is listed

    Scenario: Searching for an unknown role shows an empty state
      Given the seeded role catalog
      When the administrator searches roles for no-such-role
      Then the role catalog shows no matches

  Rule: Role creation requires a unique name and explicit scope grants

    Scenario: The administrator creates a role with an audit scope
      Given a new role named Audit reader
      When the administrator creates the role with the logs:read scope
      Then the role details show the logs:read scope

    Scenario: A role cannot be created without a name
      Given a new role form
      When the administrator submits the role without a name
      Then the role name is required

    Scenario: Role names must be unique
      Given the built-in admin role
      When the administrator tries to create another role named admin
      Then the duplicate role is rejected

    Scenario: The scope catalog can be searched by description
      Given a new role form
      When the administrator searches scopes for Lire les utilisateurs
      Then only the users:read scope is available

    Scenario: Selecting a scope namespace grants all of its scopes
      Given a new role named User manager
      When the administrator selects every users scope for the role
      Then the role details show the users:read and users:write scopes

  Rule: Existing roles can be reviewed and maintained

    Scenario: The administrator can update a role's scopes
      Given the built-in support role
      When the administrator adds the apps:write scope to the role
      Then the role details include the apps:write scope

    Scenario: Deleting a role removes it from the catalog
      Given the built-in support role
      When the administrator deletes the role
      Then the deleted role is no longer listed

    Scenario: Opening a role shows its description and granted scopes
      Given the built-in support role
      When the administrator opens the details of that role
      Then the role detail shows its description and scopes

    Scenario: The administrator renames a role and updates its description
      Given the built-in support role
      When the administrator renames the support role to support-lead
      Then the renamed role is shown in its detail view

    Scenario: Removing a scope from a role revokes that grant
      Given the built-in support role
      When the administrator removes the users:read scope from the role
      Then the role details no longer include the users:read scope
