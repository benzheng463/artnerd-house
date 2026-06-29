Set WshShell = CreateObject("WScript.Shell")
Set objShell = CreateObject("Shell.Application")
Set objFolder = objShell.Namespace(&H10) ' Desktop folder
strDesktop = objFolder.Self.Path

' 创建快捷方式
Set oShortcut = WshShell.CreateShortcut(strDesktop & "\德语词典.lnk")
oShortcut.TargetPath = WshShell.ExpandEnvironmentStrings("%COMSPEC%")
oShortcut.Arguments = "/c cd /d """ & CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName) & """ && npm start"
oShortcut.WorkingDirectory = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
oShortcut.WindowStyle = 7 ' Minimized
oShortcut.Description = "德语词典桌面启动器"
oShortcut.Save

WScript.Echo "桌面快捷方式已创建！"
