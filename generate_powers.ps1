Add-Type -AssemblyName System.Drawing
$powers = @("First Dance", "VIP", "Taunt", "Toasty")
$basePath = "d:\Web\TCG_Builder\public"
$dir = Join-Path $basePath "powers"
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
foreach ($name in $powers) {
    $safeName = $name.ToLower() -replace '[^a-z0-9]', '-' -replace '-+', '-'
    $path = Join-Path $dir "$safeName.png"
    $bitmap = New-Object System.Drawing.Bitmap(128, 128)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.Clear([System.Drawing.Color]::Transparent)
    $brush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml("#ffaa00"))
    $graphics.FillEllipse($brush, 10, 10, 108, 108)
    $bitmap.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
    $graphics.Dispose()
    $bitmap.Dispose()
}
Write-Output "Power icons generated!"
