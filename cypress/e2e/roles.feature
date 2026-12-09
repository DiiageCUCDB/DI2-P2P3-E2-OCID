Feature: Role and scope management
  As an administrator
  I want to define reusable roles and their scopes
  So that application permissions can be managed consistently

  Scenario: The role list shows the built-in roles and scopes
    Given the seeded role catalog
    When the administrator opens the role catalog
    Then the built-in roles and their scopes are listed

  Scenario: The administrator searches roles by name
    Given the seeded role catalog
    When the administrator searches roles for "support"
    Then only the "support" role is listed

  Scenario: The administrator creates a role with an audit scope
    Given a new role named "Audit reader"
    When the administrator creates the role with the "logs:read" scope
    Then the role details show the "logs:read" scope

  Scenario: A role cannot be created without a name
    Given a new role form
    When the administrator submits the role without a name
    Then the role name is required

  Scenario: Role names must be unique
    Given the built-in "admin" role
    When the administrator tries to create another role named "admin"
    Then the duplicate role is rejected

  Scenario: The administrator can update a role's scopes
    Given the built-in "support" role
    When the administrator adds the "apps:write" scope to the role
    Then the role details include the "apps:write" scope

  Scenario: Deleting a role removes it from the catalog
    Given the built-in "support" role
    When the administrator deletes the role
    Then the deleted role is no longer listed
