# OTP server (standalone)

Returns the current 6-digit TOTP code over HTTP, e.g. for Tosca. Single file, all libraries
(otplib, dotenv) are bundled in - only Node.js 18 or newer is required, no `npm install`.

## Run

1. Copy `.env.example` to `.env`, then set `SF_TOTP_SECRET` (base64) and `OTP_API_KEY`.
2. Start it:
   - Windows: `start.bat`
   - macOS/Linux: `./start.sh`

   Or directly: `node otp-server.mjs`

## Get a code without the server or curl

`node otp-server.mjs --code` prints the current 6-digit code and exits. It only needs
`SF_TOTP_SECRET` in `.env` (no `OTP_API_KEY`, no running server).

## API

`GET http://127.0.0.1:3050/otp` with header `X-API-Key: <OTP_API_KEY>`

```json
{ "code": "455250", "secondsRemaining": 21 }
```

| Status | Meaning |
|---|---|
| 200 | Code returned. Keep `code` as a string (it can start with 0). |
| 401 | `X-API-Key` missing or wrong |
| 404 / 405 | Wrong path / method (only `GET /otp` exists) |
| 500 | Code generation failed (check `SF_TOTP_SECRET`) |

If fewer than 3 seconds are left in the 30-second window, the response waits for the next
window, so a returned code always has at least 3 seconds of validity left.

## Security

- Anyone who can call this and knows the key can obtain your MFA codes. Use test/sandbox users only.
- It binds to `127.0.0.1` by default. If Tosca runs on another machine, set `OTP_HOST` to the
  machine's internal address and put the service behind HTTPS (the service itself has no TLS).
- Keep `.env` private; never commit it.
