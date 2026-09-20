import axios from 'axios';
import logger from '../logger.js';

const BASE_URL = process.env.PETSTORE_BASE_URL || 'https://petstore.swagger.io/v2';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  validateStatus: () => true
});

client.interceptors.request.use((requestConfig) => {
  logger.info(`API ${requestConfig.method?.toUpperCase()} ${requestConfig.url}`);
  return requestConfig;
});

// Every request/response pair is recorded here so the cucumber After hook (step-definitions/hooks.js)
// can attach the full payload to the HTML report regardless of whether the scenario's assertions
// later pass or fail - the call already happened and is logged before any Then step runs.
const callLog = [];

function recordCall(method, path, requestConfig, response) {
  callLog.push({
    method,
    url: `${BASE_URL}${path}`,
    request: {
      headers: requestConfig.headers,
      params: requestConfig.params,
      body: requestConfig.data ?? null
    },
    response: {
      status: response.status,
      headers: response.headers,
      body: response.data
    },
    timestamp: new Date().toISOString()
  });
}

function getCallLog() {
  return callLog;
}

function clearCallLog() {
  callLog.length = 0;
}

/**
 * Thin wrapper around axios for the Petstore API. Every call returns the raw axios response
 * (status/data/headers) rather than throwing on non-2xx - validateStatus above disables axios's
 * default throw-on-error so step definitions can assert on error responses (e.g. 404) the same
 * way as success responses, without try/catch.
 */
async function post(path, payload, { headers = {}, params = {} } = {}) {
  const response = await client.post(path, payload, { headers, params });
  logger.info(`API POST ${path} -> ${response.status}`);
  recordCall('POST', path, { headers, params, data: payload }, response);
  return response;
}

async function put(path, payload, { headers = {}, params = {} } = {}) {
  const response = await client.put(path, payload, { headers, params });
  logger.info(`API PUT ${path} -> ${response.status}`);
  recordCall('PUT', path, { headers, params, data: payload }, response);
  return response;
}

async function get(path, { headers = {}, params = {} } = {}) {
  const response = await client.get(path, { headers, params });
  logger.info(`API GET ${path} -> ${response.status}`);
  recordCall('GET', path, { headers, params }, response);
  return response;
}

async function del(path, { headers = {}, params = {} } = {}) {
  const response = await client.delete(path, { headers, params });
  logger.info(`API DELETE ${path} -> ${response.status}`);
  recordCall('DELETE', path, { headers, params }, response);
  return response;
}

export default { post, put, get, delete: del, getCallLog, clearCallLog };
