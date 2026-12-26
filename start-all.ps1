$ErrorActionPreference = "Stop"

function Test-LocalPortInUse {
  param([Parameter(Mandatory)][int]$Port)

  $client = [System.Net.Sockets.TcpClient]::new()
  try {
    $client.Connect([System.Net.IPAddress]::Loopback, $Port)
    return $true
  } catch {
    return $false
  } finally {
    $client.Dispose()
  }
}

function Test-OllamaAvailable {
  $request = [System.Net.HttpWebRequest]::Create("http://127.0.0.1:11434/api/tags")
  $request.Method = "GET"
  $request.Timeout = 1500
  $request.ReadWriteTimeout = 1500
  $response = $null

  try {
    $response = $request.GetResponse()
    return [int]$response.StatusCode -eq 200
  } catch {
    return $false
  } finally {
    if ($null -ne $response) {
      $response.Close()
    }
  }
}

function ConvertTo-PowerShellLiteral {
  param([Parameter(Mandatory)][string]$Value)
  return "'" + $Value.Replace("'", "''") + "'"
}

function Start-ServiceWindow {
  param(
    [Parameter(Mandatory)][string]$Name,
    [Parameter(Mandatory)][string]$Directory,
    [Parameter(Mandatory)][int]$Port,
    [Parameter(Mandatory)][string]$Url,
    [Parameter(Mandatory)][string]$Command
  )

  if (-not (Test-Path -LiteralPath $Directory -PathType Container)) {
    Write-Host "ERROR: $Name directory is missing: $Directory" -ForegroundColor Red
    return
  }

  if (Test-LocalPortInUse -Port $Port) {
    Write-Host "SKIP: $Name port $Port is already in use. Existing service: $Url" -ForegroundColor Yellow
    return
  }

  $childCommand = "Set-Location -LiteralPath $(ConvertTo-PowerShellLiteral $Directory); $Command"
  $encodedCommand = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($childCommand))

  try {
    Start-Process -FilePath "powershell.exe" `
      -WorkingDirectory $Directory `
      -ArgumentList @("-NoExit", "-EncodedCommand", $encodedCommand) | Out-Null
    Write-Host "STARTED: $Name in a new PowerShell window" -ForegroundColor Green
    Write-Host "         $Url"
  } catch {
    Write-Host "ERROR: Could not start $Name. $($_.Exception.Message)" -ForegroundColor Red
  }
}

$backendDirectory = Join-Path $PSScriptRoot "backend"
$agentDirectory = Join-Path $PSScriptRoot "ai-agent"
$frontendDirectory = Join-Path $PSScriptRoot "frontend"
$backendPython = Join-Path $backendDirectory ".venv\Scripts\python.exe"
$agentPython = Join-Path $agentDirectory ".venv\Scripts\python.exe"

Write-Host "Starting Kenya School Finder services from $PSScriptRoot" -ForegroundColor Cyan

if (Test-Path -LiteralPath $backendPython -PathType Leaf) {
  $backendCommand = "& $(ConvertTo-PowerShellLiteral $backendPython) -m uvicorn Main:app --host 127.0.0.1 --port 8000 --reload"
  Start-ServiceWindow -Name "Main Backend" -Directory $backendDirectory -Port 8000 `
    -Url "http://127.0.0.1:8000/docs" -Command $backendCommand
} else {
  Write-Host "ERROR: Backend virtual-environment Python was not found at $backendPython" -ForegroundColor Red
}

if (Test-Path -LiteralPath $agentPython -PathType Leaf) {
  if (-not (Test-OllamaAvailable)) {
    Write-Host "WARNING: Ollama did not respond at http://127.0.0.1:11434/api/tags. The AI agent will still start, but AI requests may fail until Ollama is running." -ForegroundColor Yellow
  } else {
    Write-Host "Ollama is responding on http://127.0.0.1:11434" -ForegroundColor Green
  }

  $agentCommand = "& $(ConvertTo-PowerShellLiteral $agentPython) -m uvicorn main:app --host 0.0.0.0 --port 8001 --reload"
  Start-ServiceWindow -Name "AI Agent" -Directory $agentDirectory -Port 8001 `
    -Url "http://127.0.0.1:8001/docs" -Command $agentCommand
} else {
  Write-Host "ERROR: AI-agent virtual-environment Python was not found at $agentPython" -ForegroundColor Red
}

if (Get-Command "bun" -ErrorAction SilentlyContinue) {
  $frontendCommand = "bun run dev -- --host 0.0.0.0 --port 8080"
  Start-ServiceWindow -Name "Frontend" -Directory $frontendDirectory -Port 8080 `
    -Url "http://localhost:8080" -Command $frontendCommand
} else {
  Write-Host "ERROR: Bun was not found on PATH. Install/setup Bun separately, then run this script again." -ForegroundColor Red
}

Write-Host "Startup checks finished. Review each service window for readiness or startup errors." -ForegroundColor Cyan
