# Renders every room picture, then writes them to public/rooms. Run again to carry on where it stopped.
# Usage: powershell -File tools/photo/render-all.ps1 -Work <folder holding "scene"> [-Width 8192] [-Samples 32] [-Threads 9]
param([string]$Work, [int]$Width = 8192, [int]$Samples = 32, [int]$Threads = 9, [int]$MinBattery = 35)
$root = Split-Path (Split-Path $PSScriptRoot)
New-Item -ItemType Directory -Force "$Work\classes", "$Work\light", "$root\public\rooms" | Out-Null
javac -d "$Work\classes" "$PSScriptRoot\Trace.java"; if (-not $?) { exit 1 }
$stopped = $false
foreach ($line in Get-Content "$Work\scene\rooms.txt") {
  $b = Get-CimInstance Win32_Battery | Select-Object -First 1
  if ($b -and $b.BatteryStatus -eq 1 -and $b.EstimatedChargeRemaining -lt $MinBattery) { "Stopped: battery at $($b.EstimatedChargeRemaining)%. Plug in and run again."; $stopped = $true; break }
  java -Xmx2600m -cp "$Work\classes" Trace render "$Work\scene" "$Work\light" $Width $Samples $Threads $line.Split(' ')[0] resume | Select-Object -Last 1
}
java -Xmx2600m -cp "$Work\classes" Trace tone "$Work\light" "$root\public\rooms"
if (-not $stopped) { 'All rooms done' }
