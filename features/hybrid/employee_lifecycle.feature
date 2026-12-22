@hybrid @pim
Feature: Hybrid employee lifecycle (API + UI)
  Data created through one channel must be visible through the other.

  @smoke @regression
  Scenario: Employee created through the API appears in the UI employee list
    Given an authenticated admin API session
    And an employee has been created through the API
    When the user is on the OrangeHRM login page
    And the user logs in with valid admin credentials
    And the user opens the PIM employee list
    And the user searches the employee list by the created employee's id
    Then the employee list should show exactly 1 record
    And the employee list should contain the created employee's first and last name

  @regression
  Scenario: Employee added through the UI can be fetched through the API
    Given the user is on the OrangeHRM login page
    And the user logs in with valid admin credentials
    And the user opens the PIM employee list
    And the user adds a new employee with generated details
    And the personal details page should show the new employee's name
    When an authenticated admin API session
    And the client searches employees by the created employee's id
    Then the response status code should be 200
    And the response should contain 1 employees
    And the response field "data[0].firstName" should equal the created employee's first name
