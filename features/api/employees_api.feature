@api @pim
Feature: PIM Employees API
  The v2 PIM API lets authenticated users list, create, read, update and delete employees.

  Background:
    Given an authenticated admin API session

  @smoke @regression
  Scenario: List employees
    When the client requests the employee list with limit 10
    Then the response status code should be 200
    And the response should contain at most 10 employees
    And every employee in the response should have an "empNumber"
    And the response should match the JSON schema "employee-list"

  @regression
  Scenario: Create, read, update and delete an employee
    When the client creates an employee with generated details
    Then the response status code should be 200
    And the response should echo the employee's first and last name
    When the client fetches the created employee by empNumber
    Then the response status code should be 200
    And the response field "data.employeeId" should equal the created employee's id
    When the client updates the created employee's last name to "Updated"
    Then the response status code should be 200
    And the response field "data.lastName" should be "Updated"
    When the client deletes the created employee
    Then the response status code should be 200
    When the client searches employees by the created employee's id
    Then the response status code should be 200
    And the response should contain 0 employees

  @regression @negative
  Scenario: Creating an employee without a first name is rejected
    When the client creates an employee with an empty first name
    Then the response status code should be 422

  @regression @negative
  Scenario: Fetching a non-existent employee is rejected as an invalid parameter
    When the client fetches the employee with empNumber 999999999
    Then the response status code should be 422
    And the response field "error.message" should be "Invalid Parameter"
