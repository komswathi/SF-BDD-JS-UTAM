import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { Given, When, Then } from '@cucumber/cucumber';
import petStoreClient from '../../utils/api/petStoreClient.js';
import logger from '../../utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const petPayloads = JSON.parse(readFileSync(path.join(__dirname, '../../data/petstore/petPayloads.json'), 'utf-8'));

let lastResponse;
let currentPetId;

Given('a pet already exists in the store', async function () {
  const { headers, params, body } = petPayloads.createPet;
  const response = await petStoreClient.post('/pet', body, { headers, params });
  currentPetId = response.data?.id ?? body.id;
  logger.info(`Petstore: seeded pet with id ${currentPetId}`);
});

When('I send a POST request to add a new pet', async function () {
  const { headers, params, body } = petPayloads.createPet;
  lastResponse = await petStoreClient.post('/pet', body, { headers, params });
  currentPetId = lastResponse.data?.id ?? body.id;
});

When('I send a PUT request to update the pet', async function () {
  const { headers, params, body } = petPayloads.updatePet;
  const updatedBody = { ...body, id: currentPetId };
  lastResponse = await petStoreClient.put('/pet', updatedBody, { headers, params });
});

When('I send a GET request to find the pet by Id', async function () {
  const { headers, params } = petPayloads.getPetById;
  lastResponse = await petStoreClient.get(`/pet/${currentPetId}`, { headers, params });
});

When('I send a DELETE request to remove the pet', async function () {
  const { headers, params } = petPayloads.deletePet;
  lastResponse = await petStoreClient.delete(`/pet/${currentPetId}`, { headers, params });
});

Then('the response status should be {int}', function (expectedStatus) {
  expect(lastResponse.status).toEqual(expectedStatus);
});

Then('the response body should contain the created pet details', function () {
  expect(lastResponse.data.id).toEqual(currentPetId);
  expect(lastResponse.data.name).toEqual(petPayloads.createPet.body.name);
});

Then('the response body should contain the updated pet details', function () {
  expect(lastResponse.data.id).toEqual(currentPetId);
  expect(lastResponse.data.name).toEqual(petPayloads.updatePet.body.name);
  expect(lastResponse.data.status).toEqual(petPayloads.updatePet.body.status);
});

Then('the response body should contain the pet details', function () {
  expect(lastResponse.data.id).toEqual(currentPetId);
});

Then('the pet should no longer be found by Id', async function () {
  const { headers, params } = petPayloads.getPetById;
  const response = await petStoreClient.get(`/pet/${currentPetId}`, { headers, params });
  expect(response.status).toEqual(404);
});
