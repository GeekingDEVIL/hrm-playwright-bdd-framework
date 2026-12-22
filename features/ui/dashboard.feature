@ui @dashboard
Feature: Dashboard
  As a logged-in user
  I want to see the dashboard widgets and reach every module
  So that I can navigate the application quickly

  Background:
    Given the user is on the OrangeHRM login page
    And the user logs in with valid admin credentials
    And the dashboard should be displayed

  @smoke @regression
  Scenario: Dashboard shows the standard widgets
    Then the following widgets should be visible on the dashboard:
      | Time at Work                      |
      | My Actions                        |
      | Quick Launch                      |
      | Buzz Latest Posts                 |
      | Employees on Leave Today          |
      | Employee Distribution by Sub Unit |
      | Employee Distribution by Location |

  @regression
  Scenario Outline: Navigate to a module from the side menu
    When the user opens the "<module>" module from the side menu
    Then the top bar should show the module "<module>"

    Examples:
      | module      |
      | Admin       |
      | PIM         |
      | Leave       |
      | Time        |
      | Recruitment |
      | Performance |
      | Directory   |

  @regression
  Scenario: Side menu search filters the menu items
    When the user searches the side menu for "Rec"
    Then every visible menu item should contain "Rec"
