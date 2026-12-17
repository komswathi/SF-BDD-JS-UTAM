// Standalone WDIO config for driving the tn5250j desktop app (native Windows automation via
// Appium's Windows driver / WinAppDriver) - kept separate from wdio.shared.conf.js /
// wdio.conf.edge.js / wdio.conf.chrome.js since this session targets a native Windows app
// (platformName: 'Windows'), not a browser, and shares none of their capabilities/services.
//
// Prerequisites on the machine running tn5250j (Windows only):
//   1. WinAppDriver installed (https://github.com/microsoft/WinAppDriver).
//   2. Java Access Bridge enabled, so Windows UI Automation can see inside the Swing app -
//      run scripts/enable-java-access-bridge.ps1 (or `jabswitch -enable` directly) once, then
//      restart tn5250j. Without this, only the outer window is visible to Appium - no fields.
//   3. The Appium Windows driver installed via Appium's own driver manager (NOT a plain npm
//      devDependency - Appium 2.x/3.x manages drivers itself):
//        npx appium driver install windows
//   4. `appium:app` below updated to the real path/executable used to launch tn5250j.
//
// Element locators referenced in step-definitions/tn5250.steps.js are placeholders - find the
// real AutomationId/Name values using Appium Inspector against a live tn5250j session before
// relying on this config.

import os from 'os';

export const config = {
  runner: 'local',
  specs: ['./features/tn5250.feature'],
  capabilities: [
    {
      platformName: 'Windows',
      'appium:automationName': 'Windows',
      'appium:app': 'C:\\Path\\To\\tn5250j\\launcher.exe' // TODO: update to the real launch target
    }
  ],
  logLevel: 'debug',
  bail: 0,
  waitForTimeout: 30 * 1000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,
  services: [
    [
      'appium',
      {
        command: 'appium'
      }
    ]
  ],
  framework: 'cucumber',
  reporters: [
    'spec',
    [
      'allure',
      {
        outputDir: 'allure-results',
        disableWebdriverStepsReporting: false,
        disableWebdriverScreenshotsReporting: false,
        addConsoleLogs: true,
        reportedEnvironmentVars: {
          os_platform: os.platform(),
          os_release: os.release(),
          os_version: os.version()
        }
      }
    ]
  ],
  cucumberOpts: {
    require: ['./step-definitions/**/*.js'],
    format: ['pretty'],
    backtrace: false,
    requireModule: [],
    dryRun: false,
    failFast: false,
    snippets: true,
    source: true,
    profile: [],
    strict: false,
    tagExpression: '',
    timeout: 120000,
    ignoreUndefinedDefinitions: false
  }
};
