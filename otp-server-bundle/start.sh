#!/usr/bin/env bash
cd "$(dirname "$0")" || exit 1
if [ ! -f .env ]; then
  echo "Missing .env - copy .env.example to .env and fill in SF_TOTP_SECRET and OTP_API_KEY."
  exit 1
fi
exec node otp-server.mjs
