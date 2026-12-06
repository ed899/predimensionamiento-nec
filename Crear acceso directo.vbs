' Crea un acceso directo en el Escritorio para Predimensionamiento NEC (doble clic)
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
carpeta = fso.GetParentFolderName(WScript.ScriptFullName)
exe = carpeta & "\Predimensionamiento-NEC.exe"
If Not fso.FileExists(exe) Then
  MsgBox "No se encontro Predimensionamiento-NEC.exe en esta carpeta.", 16, "Predimensionamiento NEC"
  WScript.Quit
End If
ico = carpeta & "\icono.ico"
If Not fso.FileExists(ico) Then ico = exe & ",0"
Set lnk = sh.CreateShortcut(sh.SpecialFolders("Desktop") & "\Predimensionamiento NEC.lnk")
lnk.TargetPath = exe
lnk.WorkingDirectory = carpeta
lnk.IconLocation = ico
lnk.Description = "Predimensionamiento de edificios de hormigon armado (NEC) - v2"
lnk.Save
MsgBox "Listo: el icono 'Predimensionamiento NEC' ya esta en su Escritorio.", 64, "Predimensionamiento NEC"
