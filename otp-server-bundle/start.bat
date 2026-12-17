@echo off
cd /d "%~dp0"
if not exist ".env" (
  echo Missing .env - copy .env.example to .env and fill in SF_TOTP_SECRET and OTP_API_KEY.
  exit /b 1
)
node otp-server.mjs
