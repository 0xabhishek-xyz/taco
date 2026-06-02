# Taco - Install ui-ux-pro-max skills into Cowork
# This script finds your Cowork skills folder automatically and copies
# the seven UI/UX skills from .claude/skills into it.
#
# Run via the install-skills.cmd launcher (double-click that file).
# Or from PowerShell directly:
#   powershell -ExecutionPolicy Bypass -File "D:\claude projects\Taco\install-skills.ps1"

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "===========================================" -ForegroundColor Cyan
Write-Host " Taco - UI/UX Pro Max Skills Installer" -ForegroundColor Cyan
Write-Host "===========================================" -ForegroundColor Cyan
Write-Host ""

# --------------------------------------------------------------
# Step 1: Find Cowork's skills folder
# --------------------------------------------------------------
$baseDir = Join-Path $env:APPDATA "Claude\local-agent-mode-sessions\skills-plugin"
Write-Host "Searching for Cowork skills folder in:" -ForegroundColor Gray
Write-Host "  $baseDir"
Write-Host ""

if (-not (Test-Path $baseDir)) {
    Write-Host "ERROR: Couldn't find $baseDir" -ForegroundColor Red
    Write-Host "Cowork may not be installed, or the path has changed in a newer version."
    Read-Host "Press Enter to exit"
    exit 1
}

# Find all 'skills' subfolders under skills-plugin
$allSkillsFolders = Get-ChildItem -Path $baseDir -Recurse -Directory -Filter "skills" -ErrorAction SilentlyContinue

# A valid Cowork skills folder will contain known built-in skills like docx, pptx
$validFolders = @()
foreach ($folder in $allSkillsFolders) {
    $hasBuiltin = (Test-Path (Join-Path $folder.FullName "docx")) -or
                  (Test-Path (Join-Path $folder.FullName "pptx")) -or
                  (Test-Path (Join-Path $folder.FullName "xlsx"))
    if ($hasBuiltin) {
        $validFolders += $folder
    }
}

if ($validFolders.Count -eq 0) {
    Write-Host "ERROR: Couldn't find Cowork's skills folder." -ForegroundColor Red
    Write-Host "(Looked for a 'skills' folder containing docx/pptx/xlsx.)"
    Write-Host ""
    Write-Host "All 'skills' folders found under skills-plugin:" -ForegroundColor Yellow
    if ($allSkillsFolders.Count -eq 0) {
        Write-Host "  (none)"
    } else {
        $allSkillsFolders | ForEach-Object { Write-Host "  $($_.FullName)" }
    }
    Read-Host "Press Enter to exit"
    exit 1
}

if ($validFolders.Count -gt 1) {
    Write-Host "Multiple Cowork skills folders found. Using the most recently modified:" -ForegroundColor Yellow
    $validFolders | ForEach-Object {
        Write-Host "  $($_.FullName)  (modified $($_.LastWriteTime))"
    }
    $target = ($validFolders | Sort-Object LastWriteTime -Descending)[0]
} else {
    $target = $validFolders[0]
}

Write-Host "Found Cowork skills folder:" -ForegroundColor Green
Write-Host "  $($target.FullName)"
Write-Host ""

# --------------------------------------------------------------
# Step 2: Locate the source skills
# --------------------------------------------------------------
$source = Join-Path $PSScriptRoot ".claude\skills"
if (-not (Test-Path $source)) {
    Write-Host "ERROR: Couldn't find source skills at:" -ForegroundColor Red
    Write-Host "  $source"
    Write-Host "Make sure this script lives at the Taco project root, next to the .claude folder."
    Read-Host "Press Enter to exit"
    exit 1
}

$skillsToInstall = @(
    "banner-design",
    "brand",
    "design",
    "design-system",
    "slides",
    "ui-styling",
    "ui-ux-pro-max"
)

Write-Host "Will install these $($skillsToInstall.Count) skills:" -ForegroundColor Green
$skillsToInstall | ForEach-Object { Write-Host "  - $_" }
Write-Host ""

# --------------------------------------------------------------
# Step 3: Confirm
# --------------------------------------------------------------
$confirmation = Read-Host "Proceed? Existing folders with the same name will be overwritten. [Y/N]"
if ($confirmation -notmatch '^[Yy]') {
    Write-Host "Cancelled." -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 0
}

# --------------------------------------------------------------
# Step 4: Copy
# --------------------------------------------------------------
Write-Host ""
Write-Host "Installing..." -ForegroundColor Cyan
$installed = 0
$failed = @()
foreach ($skill in $skillsToInstall) {
    $sourcePath = Join-Path $source $skill
    $destPath = Join-Path $target.FullName $skill
    if (-not (Test-Path $sourcePath)) {
        Write-Host "  [SKIP] $skill (not found in source)" -ForegroundColor Yellow
        continue
    }
    try {
        if (Test-Path $destPath) {
            Remove-Item -Path $destPath -Recurse -Force
        }
        Copy-Item -Path $sourcePath -Destination $destPath -Recurse -Force
        Write-Host "  [OK]   $skill" -ForegroundColor Green
        $installed++
    } catch {
        Write-Host "  [FAIL] $skill - $($_.Exception.Message)" -ForegroundColor Red
        $failed += $skill
    }
}

# --------------------------------------------------------------
# Step 5: Report and next steps
# --------------------------------------------------------------
Write-Host ""
Write-Host "===========================================" -ForegroundColor Cyan
Write-Host " Installed: $installed of $($skillsToInstall.Count)"
if ($failed.Count -gt 0) {
    Write-Host " Failed: $($failed -join ', ')" -ForegroundColor Red
}
Write-Host "===========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. FULLY quit Claude desktop (right-click tray icon -> Quit)"
Write-Host "  2. Reopen Claude"
Write-Host "  3. Start a NEW conversation (the existing one won't pick up the new skills)"
Write-Host "  4. Ask: 'What skills do I have?' to verify"
Write-Host "  5. Try: 'Use ui-ux-pro-max to recommend a design system for Taco'"
Write-Host ""
Write-Host "To uninstall later: delete these folders from" -ForegroundColor Gray
Write-Host "  $($target.FullName)"
Write-Host ""
Read-Host "Press Enter to exit"
