# Lazarus7 web launcher - Copyright (c) 2026 Silverlight DevTech - MIT License
#
# Downloads the latest Lazarus7 release from the Silverlight DevTech site, verifies its SHA256,
# unpacks it to %LOCALAPPDATA%\Lazarus7\<version> and starts it.
#
#   irm https://silverlightdev.pages.dev/Lazarus7/run.ps1 | iex
#
# Dry run (nothing is erased or flashed):
#   & ([scriptblock]::Create((irm https://silverlightdev.pages.dev/Lazarus7/run.ps1))) -DryRun
param([switch]$DryRun, [string]$Version = 'latest')

& {
    param([bool]$DryRun, [string]$Version)
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

    if ($env:OS -ne 'Windows_NT') { throw 'Lazarus7 runs on Windows only.' }

    $base = 'https://silverlightdev.pages.dev/Lazarus7/downloads'
    $metaUrl = if ($Version -eq 'latest') { "$base/latest.json" } else { "$base/$Version/release.json" }

    Write-Host ''
    Write-Host '  LAZARUS7 :: raise your 7-inch HP tablet from the dead' -ForegroundColor DarkYellow
    Write-Host "  Looking up release ($Version)..." -ForegroundColor Gray
    $rel = Invoke-RestMethod -Uri $metaUrl -UseBasicParsing
    if (-not $rel.tag -or -not $rel.zip -or -not $rel.sha256) { throw "Release info at $metaUrl is incomplete." }
    $zipUrl = "$base/$($rel.tag)/$($rel.zip)"

    $home_ = Join-Path $env:LOCALAPPDATA "Lazarus7\$($rel.tag)"
    $entry = Join-Path $home_ 'Lazarus7\Lazarus7.cmd'

    if (Test-Path $entry) {
        Write-Host "  Using cached $($rel.tag) in $home_" -ForegroundColor Gray
    } else {
        $tmp = Join-Path ([IO.Path]::GetTempPath()) ("lazarus7-" + [guid]::NewGuid().ToString('N'))
        New-Item -ItemType Directory -Force $tmp | Out-Null
        try {
            $zip = Join-Path $tmp 'Lazarus7.zip'
            Write-Host "  Downloading $($rel.tag)..." -ForegroundColor Gray
            Invoke-WebRequest -UseBasicParsing -Uri $zipUrl -OutFile $zip
            $expected = $rel.sha256.ToLower()
            $actual = (Get-FileHash -Algorithm SHA256 $zip).Hash
            if ($actual -ine $expected) { throw "SHA256 mismatch (expected $expected, got $actual). Not running it." }
            Write-Host "  SHA256 verified: $($actual.Substring(0, 16))..." -ForegroundColor Green

            $stage = Join-Path $tmp 'x'
            Expand-Archive -Path $zip -DestinationPath $stage -Force
            if (Test-Path $home_) { Remove-Item -Recurse -Force $home_ }   # leftover from an interrupted run
            New-Item -ItemType Directory -Force $home_ | Out-Null
            Move-Item (Join-Path $stage 'Lazarus7') $home_
        } finally {
            Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
        }
    }

    Write-Host '  Starting Lazarus7 in a new window...' -ForegroundColor Cyan
    $launchArgs = if ($DryRun) { @('/c', "`"$entry`" --dry-run") } else { @('/c', "`"$entry`"") }
    Start-Process -FilePath cmd.exe -ArgumentList $launchArgs
    Write-Host "  Installed at: $(Split-Path $entry)" -ForegroundColor DarkGray
    Write-Host ''
} ([bool]$DryRun) $Version
