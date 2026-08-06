[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$imgDir = Join-Path $PSScriptRoot "..\public\images"
if (!(Test-Path $imgDir)) {
    New-Item -ItemType Directory -Path $imgDir -Force
}

$photos = @{
    "ELEC-001" = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Sony_WH-1000XM3_headphones.jpg/600px-Sony_WH-1000XM3_headphones.jpg"
    "ELEC-002" = "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Powerbank_1.jpg/600px-Powerbank_1.jpg"
    "ELEC-003" = "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Computer_monitor_1.jpg/600px-Computer_monitor_1.jpg"
    "ELEC-004" = "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Mechanical_keyboard_close-up.jpg/600px-Mechanical_keyboard_close-up.jpg"
    "ELEC-005" = "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Smartwatch.jpg/600px-Smartwatch.jpg"
    "ELEC-006" = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/JBL_Flip_4_Speaker.jpg/600px-JBL_Flip_4_Speaker.jpg"
    "ELEC-007" = "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/GoPro_Hero_5_Black.jpg/600px-GoPro_Hero_5_Black.jpg"
    "ELEC-008" = "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/3-Button-Optical-Mouse.jpg/600px-3-Button-Optical-Mouse.jpg"
    "ELEC-009" = "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Samsung_Portable_SSD_T5.jpg/600px-Samsung_Portable_SSD_T5.jpg"
    "ELEC-010" = "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Wacom_Tablet.jpg/600px-Wacom_Tablet.jpg"
    "ELEC-011" = "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Webcam_HD.jpg/600px-Webcam_HD.jpg"
    "ELEC-012" = "https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Desk_lamp.jpg/600px-Desk_lamp.jpg"
    "ELEC-013" = "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Air_purifier.jpg/600px-Air_purifier.jpg"
    "ELEC-014" = "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Xbox-One-Controller-FL.jpg/600px-Xbox-One-Controller-FL.jpg"
    "ELEC-015" = "https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Smart_plug.jpg/600px-Smart_plug.jpg"
    "ELEC-016" = "https://upload.wikimedia.org/wikipedia/commons/thumb/d/db/AirPods_Pro.jpg/600px-AirPods_Pro.jpg"
    "ELEC-017" = "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/USB_hub.jpg/600px-USB_hub.jpg"
    "ELEC-018" = "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Laptop_cooler.jpg/600px-Laptop_cooler.jpg"
}

$downloaded = 0
foreach ($key in $photos.Keys) {
    $outFile = Join-Path $imgDir "$key.jpg"
    $url = $photos[$key]
    try {
        Invoke-WebRequest -Uri $url -OutFile $outFile -UserAgent "Mozilla/5.0" -TimeoutSec 10 -ErrorAction Stop
        Write-Host "Downloaded photo for $key"
        $downloaded = $downloaded + 1
    } catch {
        Write-Host "Failed for $key"
    }
}

Write-Host "Total downloaded: $downloaded"
