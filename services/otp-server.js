import http from 'node:http';
import crypto from 'node:crypto';
import dotenv from 'dotenv';
import { generate, createGuardrails } from 'otplib';

dotenv.config({ quiet: true });

const { SF_TOTP_SECRET, OTP_API_KEY } = process.env;
const HOST = process.env.OTP_HOST || '127.0.0.1';
const PORT = Number(process.env.OTP_PORT || 3050);
const STEP_SECONDS = 30;
const MIN_REMAINING_SECONDS = 3;

const printOnly = process.argv.includes('--code');

if (!SF_TOTP_SECRET || (!printOnly && !OTP_API_KEY)) {
  console.error(
    printOnly ? 'otp-server: SF_TOTP_SECRET must be set' : 'otp-server: SF_TOTP_SECRET and OTP_API_KEY must both be set'
  );
  process.exit(1);
}

const sha256 = (value) => crypto.createHash('sha256').update(value).digest();
const expectedKeyHash = OTP_API_KEY ? sha256(OTP_API_KEY) : null;

function isAuthorized(req) {
  const provided = req.headers['x-api-key'];
  if (typeof provided !== 'string') return false;
  return crypto.timingSafeEqual(sha256(provided), expectedKeyHash);
}

function secondsRemaining() {
  return STEP_SECONDS - Math.floor((Date.now() / 1000) % STEP_SECONDS);
}

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

// A code with <3s left can expire before Salesforce receives it, so wait for the next window.
async function currentCode() {
  let remaining = secondsRemaining();
  if (remaining < MIN_REMAINING_SECONDS) {
    await new Promise((resolve) => setTimeout(resolve, remaining * 1000 + 100));
    remaining = secondsRemaining();
  }
  const code = await generate({
    secret: atob(SF_TOTP_SECRET),
    guardrails: createGuardrails({ MIN_SECRET_BYTES: 10 })
  });
  return { code, secondsRemaining: remaining };
}

if (printOnly) {
  console.log((await currentCode()).code);
  process.exit(0);
}

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');

  if (pathname !== '/otp') return sendJson(res, 404, { error: 'not found' });
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'method not allowed' });
  if (!isAuthorized(req)) return sendJson(res, 401, { error: 'unauthorized' });

  try {
    sendJson(res, 200, await currentCode());
  } catch {
    sendJson(res, 500, { error: 'failed to generate code' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`otp-server listening on http://${HOST}:${PORT}/otp`);
});
