@ui @pim
Feature: PIM - Employee management
  As an HR admin
  I want to add and find employees
  So that employee records stay accurate

  Background:
    Given the user is on the OrangeHRM login page
    And the user logs in with valid admin credentials
    And the user opens the PIM employee list

  @smoke @regression
  Scenario: Add a new employee through the UI
    When the user adds a new employee with generated details
    Then the personal details page should show the new employee's name

  @regression
  Scenario: Searching for an unknown employee id shows no records
    When the user searches the employee list by employee id "ZZ-NOPE-404"
    Then the employee list should show "No Records Found"
