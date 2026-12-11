@e2e @security @planned
Feature: Role membership management
  As an administrator
  I want to add and remove users from a role
  So that membership and access are managed from the role itself

  Rule: Role membership is managed from the role itself

    Background:
      Given the administrator opens the support role details

    Scenario: A role shows its current members
      Then the role member list includes alex.dupont@example.com

    Scenario: The administrator adds a user from the role details
      When the administrator adds alex.dupont@example.com to the role
      Then the role member list includes alex.dupont@example.com

    Scenario: The administrator removes a user from the role
      When the administrator removes alex.dupont@example.com from the role
      Then the role member list does not include alex.dupont@example.com