Feature: Task Management
  As a user
  I want to create, list, and delete my tasks
  So that I can keep track of the work I need to do

  Scenario: Create a task
    Given I have no tasks
    When I create a task titled "Buy groceries"
    Then the task "Buy groceries" should be created

  Scenario: List tasks
    Given I have created the following tasks:
      | title          |
      | Buy groceries  |
      | Walk the dog   |
    When I request the list of tasks
    Then I should see the following tasks:
      | title          |
      | Buy groceries  |
      | Walk the dog   |

  Scenario: Delete a task
    Given I have created the following tasks:
      | title          |
      | Buy groceries  |
      | Walk the dog   |
    When I delete the task "Buy groceries"
    Then I should see the following tasks:
      | title          |
      | Walk the dog   |

  Scenario: Delete the last remaining task
    Given I have created the following tasks:
      | title          |
      | Buy groceries  |
    When I delete the task "Buy groceries"
    Then I should see no tasks
