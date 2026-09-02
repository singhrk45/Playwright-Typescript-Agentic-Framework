param(
    [switch]$DryRun,
    [switch]$IncludeNodeModulesCache
)

$ErrorActionPreference = 'Stop'

# Run from the framework root where this script lives.
$scriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptRoot

Write-Host "Framework cleanup started in: $scriptRoot"

# Safe-to-delete generated artifacts.
$artifactDirs = @(
    'allure-results',
    'allure-report',
    'playwright-report',
    'test-results',
    'blob-report',
    'logs',
    'coverage',
    '.nyc_output',
    '.cache',
    'tmp',
    'temp',
    'playwright/.cache'
)

if ($IncludeNodeModulesCache) {
    $artifactDirs += 'node_modules/.cache'
}

foreach ($dir in $artifactDirs) {
    if (Test-Path $dir) {
        if ($DryRun) {
            Write-Host "[DRY-RUN] Would remove directory: $dir"
        } else {
            Remove-Item $dir -Recurse -Force
            Write-Host "Removed directory: $dir"
        }
    }
}

# Safe temp/log file patterns to clean recursively.
$filePatterns = @('*.log', '*.tmp', '*.temp', '.DS_Store')

foreach ($pattern in $filePatterns) {
    $files = Get-ChildItem -Path $scriptRoot -Recurse -Force -File -Filter $pattern -ErrorAction SilentlyContinue
    foreach ($file in $files) {
        # Never remove lockfiles or core project files.
        if ($file.Name -eq 'package-lock.json') {
            continue
        }

        if ($DryRun) {
            Write-Host "[DRY-RUN] Would remove file: $($file.FullName)"
        } else {
            Remove-Item $file.FullName -Force
            Write-Host "Removed file: $($file.FullName)"
        }
    }
}

Write-Host "Framework cleanup finished."
Write-Host "Tip: use -DryRun first to preview changes."
