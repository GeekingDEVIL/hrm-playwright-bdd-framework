@ui @login
Feature: Login
  As an OrangeHRM user
  I want to sign in with my credentials
  So that I can access the HR application

  Background:
    Given the user is on the OrangeHRM login page

  @smoke @regression
  Scenario: Successful login with valid admin credentials
    When the user logs in with valid admin credentials
    Then the dashboard should be displayed
    And the top bar should show the module "Dashboard"

  @regression
  Scenario Outline: Login is rejected for invalid credentials
    When the user logs in with username "<username>" and password "<password>"
    Then the error alert "Invalid credentials" should be displayed

    Examples:
      | username | password     |
      | Admin    | wrongPass123 |
      | ghost    | admin123     |
      | ghost    | ghost        |

  @regression
  Scenario: Login is rejected when both fields are empty
    When the user submits the login form without credentials
    Then the "Required" validation message should be shown for 2 fields

  @regression
  Scenario: Logged-in user can log out
    When the user logs in with valid admin credentials
    And the user logs out
    Then the login page should be displayed
