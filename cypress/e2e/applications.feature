@applications
Feature: Client applications
  As an administrator
  I want to register and manage the client applications
  So that they can sign users in through the Security Server

  # Runs against the mocked API (VITE_USE_MOCK=true): three applications are seeded.

  Background:
    Given I visit "/applications"

  Scenario: Listing and searching the applications
    Then I should see "Admin Dashboard"
    And I should see "Public Demo App"
    When I search the applications for "crm"
    Then I should see "Internal CRM"
    And I should not see "Public Demo App"

  Scenario: Registering a confidential application shows its secret once
    When I click on "New application"
    And I enter "Billing portal" in the "Name" field
    And I enter "https://billing.example.com/callback" in the "Allowed redirect URIs" field
    And I press the "Create application" button
    Then I should see the one-time client secret
    When I press the "I have copied it" button
    Then I should see the heading "Billing portal"
    And I should see "https://billing.example.com/callback"
    And I should not see "I have copied it"

  Scenario: Registering a public application goes straight to its page
    When I click on "New application"
    And I enter "Mobile app" in the "Name" field
    And I choose the public client type
    And I press the "Create application" button
    Then I should see the heading "Mobile app"
    And I should see "Public client: no secret, signs in with PKCE."

  Scenario: An invalid redirect URI is refused before the request
    When I click on "New application"
    And I enter "Unsafe app" in the "Name" field
    And I enter "http://evil.example.com/callback" in the "Allowed redirect URIs" field
    And I press the "Create application" button
    Then I should see "Invalid redirect URI: http://evil.example.com/callback"
    And I should be on "/applications/create"

  Scenario: Editing an application
    When I click on "Internal CRM"
    And I press the "Edit" link
    Then I should see "The client type cannot be changed after creation."
    When I enter "Internal CRM v2" in the "Name" field
    And I press the "Save changes" button
    Then I should see the heading "Internal CRM v2"

  Scenario: Regenerating the secret of a confidential application
    When I click on "Admin Dashboard"
    And I press the "Regenerate secret" button
    And I press the "Regenerate" button in the dialog
    Then I should see the one-time client secret

  Scenario: A public application has no secret to regenerate
    When I click on "Public Demo App"
    Then I should not see "Regenerate secret"

  Scenario: Deleting an application from the list
    When I press the button labelled "Delete Public Demo App"
    And I press the "Delete" button in the dialog
    Then I should see "Application \"Public Demo App\" deleted."
    And there should be 2 applications in the table
