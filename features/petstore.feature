@api @petstore @test
Feature: Petstore API - manage a pet's lifecycle

  Scenario: Add a new pet to the store
    When I send a POST request to add a new pet
    Then the response status should be 200
    And the response body should contain the created pet details

  Scenario: Update an existing pet in the store
    Given a pet already exists in the store
    When I send a PUT request to update the pet
    Then the response status should be 200
    And the response body should contain the updated pet details

  Scenario: Find a pet by Id
    Given a pet already exists in the store
    When I send a GET request to find the pet by Id
    Then the response status should be 200
    And the response body should contain the pet details

  Scenario: Delete a pet
    Given a pet already exists in the store
    When I send a DELETE request to remove the pet
    Then the response status should be 200
    And the pet should no longer be found by Id
