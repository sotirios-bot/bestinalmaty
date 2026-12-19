# One-command local preview on Windows (needs Docker Desktop running, Node 22+, pnpm).
#   .\preview.ps1
# Starts Postgres+PostGIS in Docker, sets up the database with fictional demo
# content, and opens the site at http://localhost:3000.
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

Write-Host "1/5 Updating code..." -ForegroundColor Yellow
git pull --ff-only

Write-Host "2/5 Starting the database..." -ForegroundColor Yellow
$exists = docker ps -a --filter "name=^bia-db$" --format "{{.Names}}"
if ($exists -eq "bia-db") { docker start bia-db | Out-Null }
else { docker run -d --name bia-db -e POSTGRES_USER=bia -e POSTGRES_PASSWORD=bia -e POSTGRES_DB=bia -p 5432:5432 postgis/postgis:16-3.4 | Out-Null }

Write-Host "3/5 Installing packages..." -ForegroundColor Yellow
pnpm install

if (-not (Test-Path .env.local)) {
  Copy-Item .env.example .env.local
  $r = { -join ((48..57) + (97..102) | Get-Random -Count 32 | ForEach-Object { [char]$_ }) }
  Add-Content .env.local "`n# Local preview settings`nSESSION_SECRET=$(& $r)`nIP_HASH_SALT=$(& $r)`nTOTP_ENCRYPTION_KEY=$(& $r)`nCRON_SECRET=$(& $r)`nADMIN_EMAILS=admin@example.com"
}

Write-Host "4/5 Setting up the database..." -ForegroundColor Yellow
$env:DATABASE_URL = "postgres://bia:bia@localhost:5432/bia"
$ok = $false
for ($i = 1; $i -le 20; $i++) {
  pnpm -s db:setup
  if ($LASTEXITCODE -eq 0) { $ok = $true; break }
  Write-Host "  waiting for the database..."; Start-Sleep -Seconds 3
}
if (-not $ok) { throw "Database didn't start. Is Docker Desktop running?" }
pnpm -s seed:demo

Write-Host "5/5 Starting the site: http://localhost:3000 (Ctrl+C to stop)" -ForegroundColor Green
Start-Job { Start-Sleep -Seconds 12; Start-Process "http://localhost:3000" } | Out-Null
pnpm dev
