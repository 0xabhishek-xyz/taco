@echo off
REM Run the Claude skills discovery script
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0find-claude-skills.ps1"
