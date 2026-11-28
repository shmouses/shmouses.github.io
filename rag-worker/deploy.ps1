# Deploys the live RAG worker to Cloudflare and points the site at it.
# Run from PowerShell:  & .\rag-worker\deploy.ps1
# You will be asked to log in to Cloudflare (browser) and to paste your Anthropic API key
# (hidden input). The key goes straight to Cloudflare as a secret and is never written to disk.
$ErrorActionPreference = 'Continue'
Set-Location $PSScriptRoot

if (-not (Test-Path node_modules)) { npm install --no-audit --no-fund }

$who = npx wrangler whoami | Out-String
if ($who -match 'not authenticated|You are not logged in') {
  Write-Host "`nLogging in to Cloudflare in your browser..." -ForegroundColor Cyan
  npx wrangler login
}

$toml = Get-Content wrangler.toml -Raw
if ($toml -match 'REPLACE_WITH_KV_NAMESPACE_ID') {
  Write-Host "`nCreating the KV namespace for the daily cap and answer cache..." -ForegroundColor Cyan
  $out = npx wrangler kv namespace create USAGE | Out-String
  $m = [regex]::Match($out, 'id\s*=\s*"([0-9a-f]{32})"')
  if (-not $m.Success) { $m = [regex]::Match($out, '"id"\s*:\s*"([0-9a-f]{32})"') }
  if (-not $m.Success) { Write-Host $out; Write-Host 'Could not read the KV namespace id. Paste it into wrangler.toml and run this again.' -ForegroundColor Red; exit 1 }
  $toml = $toml -replace 'REPLACE_WITH_KV_NAMESPACE_ID', $m.Groups[1].Value
  [IO.File]::WriteAllText((Join-Path $PSScriptRoot 'wrangler.toml'), $toml)
}

Write-Host "`nDeploying the worker..." -ForegroundColor Cyan
npx wrangler deploy
if ($LASTEXITCODE -ne 0) { Write-Host 'Deploy failed; see the message above.' -ForegroundColor Red; exit 1 }

Write-Host "`nPaste your Anthropic API key when asked. Input is hidden." -ForegroundColor Cyan
npx wrangler secret put ANTHROPIC_API_KEY
if ($LASTEXITCODE -ne 0) { Write-Host 'Setting the key failed; run: npx wrangler secret put ANTHROPIC_API_KEY' -ForegroundColor Red; exit 1 }

$url = Read-Host "`nPaste the https://...workers.dev URL that the deploy step printed"
$url = $url.Trim().TrimEnd('/')
if ($url -notmatch '^https://[a-z0-9.-]+\.workers\.dev$') { Write-Host 'That does not look like a workers.dev URL; write it to rag-worker\ENDPOINT yourself.' -ForegroundColor Yellow; exit 1 }
Set-Content -Path (Join-Path $PSScriptRoot 'ENDPOINT') -Value $url -Encoding ascii
$health = try { Invoke-RestMethod "$url/health" } catch { $null }
if ($health -and $health.ok) { Write-Host "`nLive: $url (model $($health.model), $($health.documents) documents)" -ForegroundColor Green } else { Write-Host "`nSaved $url, but /health did not answer yet. It can take a minute." -ForegroundColor Yellow }
Write-Host 'Done. Tell Claude it is deployed, or run: node tools/build.mjs, then commit and push.'
