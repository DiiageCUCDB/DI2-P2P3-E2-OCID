@e2e @security
Feature: Audit log review
  As an administrator
  I want to inspect and filter audit events
  So that I can understand recent activity and investigate failures

  Rule: Audit events provide clear and reviewable evidence of activity

    Scenario: Recent audit events are ordered newest first
      Given the seeded audit events
      When the administrator opens audit logs
      Then the newest events are listed first

    Scenario: A failed sign-in event exposes its available metadata
      Given the seeded audit events
      When the administrator opens the failed sign-in event
      Then the event details show its actor, application, and IP address

    Scenario: Audit event severity is distinguished in the results
      Given the seeded audit events
      When the administrator opens audit logs
      Then failed, attempted, and successful events have different severity indicators

    Scenario: An unknown audit event ID shows a not-found message
      Given an unknown audit event ID not-a-real-event
      When the administrator opens that event
      Then the audit event is reported as not found

    Scenario: Returning from an event detail restores the audit log list
      Given the seeded audit events
      When the administrator opens the failed sign-in event and returns to the log list
      Then all seeded audit events are listed

  Rule: Administrators can filter events and restore the full event list

    Scenario: The administrator filters audit events by user ID
      Given the seeded audit events
      When the administrator filters logs by user ID 018f0000-0000-7000-8000-000000000103
      Then only events for that user are listed

    Scenario: The administrator filters audit events by application ID
      Given the seeded audit events
      When the administrator filters logs by application ID 018f0000-0000-7000-8000-000000000203
      Then only events for that application are listed

    Scenario: A search with no matching events shows an empty state
      Given the seeded audit events
      When the administrator searches audit logs for no-such-event
      Then the audit log reports that no events match

    Scenario: Clearing a log search restores the unfiltered events
      Given the seeded audit events
      When the administrator filters logs by user ID 018f0000-0000-7000-8000-000000000103
      And the administrator clears the audit log search
      Then all seeded audit events are listed
