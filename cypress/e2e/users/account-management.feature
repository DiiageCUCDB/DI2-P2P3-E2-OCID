@e2e @security
Feature: User directory management
  As an administrator
  I want to find and maintain organization accounts
  So that account details and access statuses stay accurate

  Rule: The directory helps administrators find registered accounts

    Scenario: The directory lists registered users and account statuses
      Given the seeded user directory
      When the administrator opens the user directory
      Then all users and their account statuses are listed

    Scenario: The administrator searches users by name
      Given the seeded user directory
      When the administrator searches users for the name Alex Dupont
      Then only the user alex.dupont@example.com is listed

    Scenario: The administrator searches users by email
      Given the seeded user directory
      When the administrator searches users for the email jamie.chen@example.com
      Then only the user jamie.chen@example.com is listed

    Scenario: Searching for an unknown user shows an empty state
      Given the seeded user directory
      When the administrator searches users for the email nobody@example.com
      Then the user directory shows that no users were found

  Rule: Existing account details can be changed or removed

    Scenario: The administrator deletes a user
      Given the seeded user alex.dupont@example.com
      When the administrator deletes that user
      Then the deleted user is no longer listed

    Scenario: The administrator updates a user's email address
      Given the seeded user alex.dupont@example.com
      When the administrator changes the email of that user to alexander.dupont@example.com
      Then the updated email is listed and the previous email is gone

    Scenario: Canceling a user edit keeps the original email address
      Given the seeded user alex.dupont@example.com
      When the administrator changes that user's email to temporary@example.com but cancels
      Then the original email remains listed and the edit is closed

  Rule: New account provisioning requires a unique email address

    @planned
    Scenario: The administrator creates a standard user
      Given an unused user email address
      When the administrator submits the user creation form with that email address
      Then the new user is listed as a standard user

    @planned
    Scenario: The administrator cannot create a duplicate email address
      Given an email address that is already registered
      When the administrator submits the user creation form with that email address
      Then the duplicate email is rejected
