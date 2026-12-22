@api @admin
Feature: Admin Users API
  System users are exposed through the v2 admin API.

  @smoke @regression
  Scenario: List system users
    Given an authenticated admin API session
    When the client requests the system user list with limit 50
    Then the response status code should be 200
    And the response should include a user with username "Admin"
    And the response should match the JSON schema "user-list"

  @regression @negative
  Scenario: System users cannot be listed without a session
    Given no API session is established
    When the client requests the system user list with limit 50
    Then the response status code should be one of "401, 302"
