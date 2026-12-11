@e2e @security
Feature: External identity connectors
  As an account holder
  I want to connect my account to external identity providers
  So that I can use a trusted provider to sign in

  Rule: Only enabled providers are available for federated sign-in

    Scenario: Only enabled providers are offered for federated sign-in
      Given the external provider catalog has enabled Google and disabled GitHub
      When I open external sign-in
      Then I can continue with Google
      And GitHub is not offered for external sign-in

  Rule: Existing-account connector errors guide the user to account settings

    Scenario: An existing account is directed to connect its external provider
      Given the external provider catalog has enabled Google and disabled GitHub
      When I open sign-in after an existing-account connector error
      Then I am told to connect the external provider from account settings

  Rule: Account holders can review and manage their linked providers

    Scenario: The security page shows linked and unavailable providers
      Given Google is linked and GitHub is unavailable
      When I open external connector settings
      Then Google is shown as connected to alex@example.com
      And GitHub is marked as not configured
      And GitHub cannot be connected

    Scenario: Unlinking a provider removes it from the account
      Given Google is linked and GitHub is unavailable
      When I unlink the Google account
      Then Google is shown as not connected
      And the Google connector is removed from sign-in methods

  Rule: Provider callbacks report whether linking succeeded

    Scenario: A successful provider callback confirms the connection
      Given the external provider catalog has enabled Google and disabled GitHub
      When I return from a successful Google connection
      Then I am told that the Google account was linked successfully
      And the external callback result is removed from the URL

    Scenario: A failed provider callback explains that linking did not work
      Given the external provider catalog has enabled Google and disabled GitHub
      When I return from a failed external connection
      Then I am told that the external account could not be linked
