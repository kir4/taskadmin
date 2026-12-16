Feature: Task Management
  As a user
  I want to create and list my tasks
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
