# OTP server for Tosca (Windows, no installs needed)

Contains its own Node.js runtime (`node.exe`, official build from nodejs.org). Nothing to install.

## Setup (once)
1. Unzip this folder anywhere on the machine that runs Tosca.
2. Double-click `start.bat`. On first run it creates `.env` and opens it in Notepad.
   Set `SF_TOTP_SECRET` and `OTP_API_KEY`, save, close, then run `start.bat` again.
3. Leave the window open. You should see: `otp-server listening on http://127.0.0.1:3050/otp`

## Option A - Tosca calls the REST endpoint (recommended)
- Method/URL: `GET http://127.0.0.1:3050/otp`
- Header: `X-API-Key: <OTP_API_KEY from .env>`
- Response `200`: `{"code":"123456","secondsRemaining":21}` - read `$.code` into a buffer and type it
  into the OTP field. Request the code right before you need it (valid for 30 s).
- `401` = wrong/missing key, `500` = bad secret in `.env`.

## Option B - Tosca runs a command and reads the output
- Run `get-code.bat`. It prints only the 6-digit code to standard output and exits. The server
  does not need to be running, and no API key is used. Needs only `SF_TOTP_SECRET` in `.env`.

## Security
- Anyone who can run this or call it with the key can obtain MFA codes. Use test/sandbox users only.
- Keep it bound to `127.0.0.1` (default) when Tosca is on the same machine. The service has no TLS,
  so do not expose it across a network without HTTPS in front of it.
- Never commit or share `.env`.
