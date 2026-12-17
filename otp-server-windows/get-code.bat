@echo off
cd /d "%~dp0"
"%~dp0node.exe" "%~dp0otp-server.mjs" --code
