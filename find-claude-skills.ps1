# Taco - Discovery script
# Searches your machine for any Claude-related skills folders.
# Reports what it finds so we can figure out the right install path.

$ErrorActionPreference = "Continue"

Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host " Taco - Claude Skills Folder Discovery" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Resolving environment variables:" -ForegroundColor Gray
Write-Host "  USERPROFILE:    $env:USERPROFILE"
Write-Host "  APPDATA:        $env:APPDATA"
Write-Host "  LOCALAPPDATA:   $env:LOCALAPPDATA"
Write-Host "  PROGRAMFILES:   $env:ProgramFiles"
Write-Host ""

# All the places Claude/Anthropic might store data
$searchRoots = @(
    "$env:APPDATA\Claude",
    "$env:LOCALAPPDATA\Claude",
    "$env:APPDATA\anthropic",
    "$env:APPDATA\Anthropic",
    "$env:LOCALAPPDATA\anthropic",
    "$env:LOCALAPPDATA\Anthropic",
    "$env:LOCALAPPDATA\Programs\Claude",
    "$env:USERPROFILE\.claude",
    "$env:USERPROFILE\.anthropic",
    "$env:USERPROFILE\AppData\Roaming\Claude",
    "$env:USERPROFILE\AppData\Local\Claude"
)

Write-Host "Looking for Claude data roots..." -ForegroundColor Cyan
Write-Host ""

$foundRoots = @()
foreach ($root in $searchRoots) {
    if (Test-Path $root) {
        Write-Host "[FOUND]    $root" -ForegroundColor Green
        $foundRoots += $root
    } else {
        Write-Host "[missing]  $root" -ForegroundColor DarkGray
    }
}

Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host ""

if ($foundRoots.Count -eq 0) {
    Write-Host "No Claude folders found in any expected location." -ForegroundColor Red
    Write-Host "Is the Claude desktop app installed and has it been run at least once?"
    Read-Host "Press Enter to exit"
    exit 1
}

# For each found root, show its top-level structure and search for 'skills' folders
foreach ($root in $foundRoots) {
    Write-Host ""
    Write-Host "===== $root =====" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Top-level contents:" -ForegroundColor Gray
    try {
        $topLevel = Get-ChildItem -Path $root -Directory -ErrorAction Stop | Select-Object -First 25
        if ($topLevel.Count -eq 0) {
            Write-Host "  (empty or no subdirectories)"
        } else {
            $topLevel | ForEach-Object { Write-Host "  - $($_.Name)" }
        }
    } catch {
        Write-Host "  (couldn't list: $($_.Exception.Message))" -ForegroundColor Red
    }
    Write-Host ""

    Write-Host "Searching recursively for any 'skills' folder under here..." -ForegroundColor Gray
    try {
        $skillsFolders = Get-ChildItem -Path $root -Recurse -Directory -Filter "skills" -ErrorAction SilentlyContinue
        if ($skillsFolders.Count -eq 0) {
            Write-Host "  (none found)"
        } else {
            foreach ($sf in $skillsFolders) {
                # What's inside this 'skills' folder?
                $children = @()
                try {
                    $children = Get-ChildItem -Path $sf.FullName -Directory -ErrorAction SilentlyContinue | Select-Object -First 15
                } catch {}

                # Does it look like a real skills folder? (contains SKILL.md somewhere)
                $hasSkillMd = $false
                try {
                    $skillMds = Get-ChildItem -Path $sf.FullName -Recurse -Filter "SKILL.md" -ErrorAction SilentlyContinue -Depth 2
                    $hasSkillMd = $skillMds.Count -gt 0
                } catch {}

                $tag = if ($hasSkillMd) { "[CONTAINS SKILL.md]" } else { "[empty?]" }
                Write-Host "  $tag  $($sf.FullName)" -ForegroundColor Yellow
                if ($children.Count -gt 0) {
                    Write-Host "    contains folders: $(($children.Name) -join ', ')"
                }
            }
        }
    } catch {
        Write-Host "  (search failed: $($_.Exception.Message))" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "Done. Copy this entire output and paste it back to the project lead." -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host ""
Read-Host "Press Enter to exit"
