import { Given, When, Then } from '@cucumber/cucumber';
import logger from '../utils/logger.js';

// Locators below are PLACEHOLDERS ('~AutomationId' style) - Windows UI Automation IDs for the
// tn5250j Swing fields are not yet confirmed. Find the real values with Appium Inspector against
// a live session (with Java Access Bridge enabled - see scripts/enable-java-access-bridge.ps1)
// before relying on these, then replace the selector strings below with the real ones.
const USERNAME_FIELD_SELECTOR = '~UsernameField';
const PASSWORD_FIELD_SELECTOR = '~PasswordField';
const MAIN_MENU_SELECTOR = '~MainMenuScreen';

Given('I connect to the mainframe terminal', async function () {
  logger.info('tn5250: waiting for the Appium Windows session to reach the sign-on screen');
  // Appium's Windows driver launches the app (per capabilities['appium:app'] in
  // wdio.mainframe.conf.js) as part of session start - by the time this step runs, the
  // tn5250j window should already be up. This waits for the username field to confirm the
  // sign-on screen has actually rendered before proceeding.
  const usernameField = await $(USERNAME_FIELD_SELECTOR);
  await usernameField.waitForDisplayed({ timeout: 30000 });
  logger.info('tn5250: sign-on screen displayed');
});

When('I sign on with username {string} and password {string}', async function (username, password) {
  logger.info(`tn5250: signing on as "${username}"`);
  const usernameField = await $(USERNAME_FIELD_SELECTOR);
  await usernameField.setValue(username);

  const passwordField = await $(PASSWORD_FIELD_SELECTOR);
  await passwordField.setValue(password);

  await browser.keys(['Enter']);
  logger.info('tn5250: sign-on submitted');
});

Then('the mainframe main menu should be displayed', async function () {
  const mainMenu = await $(MAIN_MENU_SELECTOR);
  await mainMenu.waitForDisplayed({ timeout: 30000 });
  logger.info('tn5250: main menu displayed');
});
