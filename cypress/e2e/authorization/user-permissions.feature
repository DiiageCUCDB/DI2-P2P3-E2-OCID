@e2e @security @planned
Feature: User access through roles
  As an administrator
  I want user access to be derived from role membership
  So that permissions are managed consistently through reusable roles

  Rule: Users receive the scopes granted by their assigned roles

    Scenario: A user inherits the scopes of an assigned role
      Given the support role is assigned to alex.dupont@example.com
      When the user's effective access is reviewed
      Then the user has the logs:read and users:read scopes

    Scenario: Removing a role revokes its scopes without affecting other roles
      Given the support and user roles are assigned to alex.dupont@example.com
      When the support role is removed from that user
      Then the user retains the openid scope but not logs:read or users:read
