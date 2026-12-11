@e2e @planned
Feature: Dashboard overview
  As an administrator
  I want a workspace overview when I open the dashboard
  So that I can see the identity service at a glance

  Rule: Administrators can open an overview of the identity service

    Scenario: The dashboard navigation opens a workspace overview
      Given an administrator is in the management console
      When I open the Dashboard page
      Then the dashboard overview is shown