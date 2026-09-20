import { Before, After } from '@cucumber/cucumber';
import scenarioContext from '../context/scenario_context.js';
import logger from '../utils/logger.js';
import petStoreClient from '../utils/api/petStoreClient.js';

Before(function (scenario) {
  // Attach scenario name to world - accessible in all steps
  this.scenarioName = scenario.pickle.name;
  logger.info(`📋 Starting scenario: ${this.scenarioName}`);
});

After(async function (scenario) {
  logger.info(`✓ Scenario completed: ${scenario.result.status}`);

  // Attached here (not in each step) so every axios call made during the scenario is captured
  // in the HTML report regardless of pass/fail - this runs even when a Then assertion throws,
  // whereas attaching inline in a When step would be skipped if that step itself failed first.
  for (const call of petStoreClient.getCallLog()) {
    await this.attach(JSON.stringify(call, null, 2), 'application/json');
  }
  petStoreClient.clearCallLog();

  scenarioContext.getScenarioContext().clear();
  logger.debug('Scenario Context cleared');
});
