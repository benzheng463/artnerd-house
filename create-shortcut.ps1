$WshShell = New-Object -ComObject WScript.Shell
$DesktopPath = [Environment]::GetFolderPath("Desktop")
$ProjectPath = Split-Path -Parent $MyInvocation.MyCommand.Path

$Shortcut = $WshShell.CreateShortcut("$DesktopPath\GermanDict.lnk")
$Shortcut.TargetPath = "cmd.exe"
$Shortcut.Arguments = "/c cd /d `"$ProjectPath`" && npm start"
$Shortcut.WorkingDirectory = $ProjectPath
$Shortcut.WindowStyle = 7
$Shortcut.Description = "German Dictionary Launcher"
$Shortcut.Save()

Write-Host "Desktop shortcut created successfully!" -ForegroundColor Green
