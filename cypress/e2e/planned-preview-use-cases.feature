@planned
Feature: Remaining preview workspace behavior
  As an administrator
  I want a workspace overview when I open the dashboard
  So that I can see the identity service at a glance

  Scenario: The dashboard navigation opens a workspace overview
    Given I visit "/roles"
    When I open the "Dashboard" page
    Then I should be on "/dashboard"
    And I should see the heading "Dashboard"