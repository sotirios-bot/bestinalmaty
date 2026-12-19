# Local preview on Windows, no database needed:  .\preview.ps1
Set-Location $PSScriptRoot
git pull
pnpm install
Start-Job { Start-Sleep -Seconds 15; Start-Process "http://localhost:3000" } | Out-Null
pnpm dev
