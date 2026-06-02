@echo off
REM ============================================================
REM  Taco - Launch Claude Code in this project folder
REM
REM  Double-click this file to open Claude Code in the Taco
REM  project. The seven UI/UX skills under .claude/skills/
REM  load automatically.
REM ============================================================

cd /d "%~dp0"

REM Verify Claude Code is installed
where claude >nul 2>&1
if errorlevel 1 (
    echo.
    echo ============================================================
    echo  ERROR: 'claude' command not found in PATH.
    echo ============================================================
    echo.
    echo Claude Code does not appear to be installed, or the install
    echo path is not in your system PATH.
    echo.
    echo Install Claude Code via npm:
    echo   npm install -g @anthropic-ai/claude-code
    echo.
    echo Or see the official install guide:
    echo   https://docs.claude.com/en/docs/agents-and-tools/claude-code
    echo.
    echo After installing, you may need to restart your terminal
    echo or sign out and back in for the PATH to update.
    echo.
    pause
    exit /b 1
)

echo.
echo ============================================================
echo  Taco - Starting Claude Code
echo ============================================================
echo.
echo  Project:  %CD%
echo  Skills:   loading from .claude\skills\
echo            (banner-design, brand, design, design-system,
echo             slides, ui-styling, ui-ux-pro-max)
echo  Context:  CLAUDE.md and README.md will load automatically
echo.
echo  To use the flagship skill once Claude starts, try:
echo    Use ui-ux-pro-max to recommend a design system for Taco
echo.
echo  Press Ctrl+C or type /exit when you want to quit.
echo ============================================================
echo.

claude
