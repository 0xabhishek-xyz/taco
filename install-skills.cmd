@echo off
REM ============================================================
REM  Taco - Install UI/UX Pro Max skills into Cowork
REM  Double-click this file to run the installer.
REM
REM  This wrapper bypasses PowerShell's default execution policy
REM  so the .ps1 script can run without needing manual config.
REM ============================================================

cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-skills.ps1"
