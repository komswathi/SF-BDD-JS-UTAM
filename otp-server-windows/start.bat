@echo off
cd /d "%~dp0"
if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo Created .env from the template. Fill in SF_TOTP_SECRET and OTP_API_KEY, save, then run start.bat again.
  notepad ".env"
  exit /b 1
)
echo Starting OTP server - keep this window open. Press Ctrl+C to stop.
"%~dp0node.exe" "%~dp0otp-server.mjs"
