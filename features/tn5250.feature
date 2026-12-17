@mainframe @tn5250
Feature: tn5250 mainframe terminal - sign on

  Scenario: Connect to the mainframe terminal and sign on
    Given I connect to the mainframe terminal
    When I sign on with username "MYUSERID" and password "MYPASSWORD"
    Then the mainframe main menu should be displayed
