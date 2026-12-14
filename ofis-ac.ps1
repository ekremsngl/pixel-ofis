# Opens the Pixel Ofis in the default browser.
# If the server is not running yet, starts it first in a minimized window
# (close that window to stop the server).

$port = 8765
try {
    $config = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'config.json') -Raw -ErrorAction Stop | ConvertFrom-Json
    if (($config.port -is [int] -or $config.port -is [long]) -and $config.port -ge 1 -and $config.port -le 65535) {
        $port = $config.port
    }
} catch { }
$url = "http://127.0.0.1:$port"

function Test-Ofis {
    try {
        Invoke-WebRequest -Uri "$url/api/state" -UseBasicParsing -TimeoutSec 1 | Out-Null
        return $true
    } catch {
        return $false
    }
}

if (-not (Test-Ofis)) {
    Start-Process -FilePath 'C:\windows\py.exe' `
        -ArgumentList '-3', "`"$PSScriptRoot\server.py`"", '--port', "$port" `
        -WorkingDirectory $PSScriptRoot -WindowStyle Minimized
    # Wait up to ~5 seconds for the server to answer.
    for ($i = 0; $i -lt 20 -and -not (Test-Ofis); $i++) {
        Start-Sleep -Milliseconds 250
    }
}

Start-Process $url
