Add-Type -AssemblyName System.Drawing

$classes = @("Barbarian", "Bard", "Cleric", "Druid", "Fighter", "Monk", "Paladin", "Ranger", "Rogue", "Sorcerer", "Warlock", "Wizard")
$factions = @("The Couple", "Bridal Party", "Groomsmen", "Family", "In-Laws", "Staff", "Plus-Ones")
$races = @("Human", "Elf", "Half-Elf", "Tiefling", "Halfling", "Dwarf", "Half-Orc", "Gnome")

$basePath = "d:\Web\TCG_Builder\public"

function Create-Image {
    param ($folder, $name, $color)
    $dir = Join-Path $basePath $folder
    if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
    
    $safeName = $name.ToLower() -replace '[^a-z0-9]', '-' -replace '-+', '-'
    $path = Join-Path $dir "$safeName.png"
    
    $bitmap = New-Object System.Drawing.Bitmap(128, 128)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.Clear([System.Drawing.Color]::Transparent)
    
    $brush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml($color))
    # Draw a colored circle so we can see it on a transparent background
    $graphics.FillEllipse($brush, 10, 10, 108, 108)
    
    $bitmap.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
    $graphics.Dispose()
    $bitmap.Dispose()
}

$classes | ForEach-Object { Create-Image "classes" $_ "#ff5555" }
$factions | ForEach-Object { Create-Image "factions" $_ "#55ff55" }
$races | ForEach-Object { Create-Image "races" $_ "#5555ff" }

Write-Output "Images generated successfully!"
