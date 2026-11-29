; Windows installer: a "Choose a design" page after the install folder.
; Included by electron-builder (package.json → build.nsis.include) before
; its own scripts, hence the includes here.
;
; The answer goes to %APPDATA%\Lwedflix\installer-theme.txt, which the app
; takes in on its next start (electron/settings.js) and then deletes. Silent
; installs (the app's own updates) never show pages, so an update keeps
; whatever design is in use.

!include nsDialogs.nsh
!include LogicLib.nsh

!ifndef BUILD_UNINSTALLER

Var LwedflixThemeDialog
Var LwedflixThemeClassic
Var LwedflixThemeMetro

!macro customPageAfterChangeDir
  Page custom LwedflixThemePage LwedflixThemePageLeave
!macroend

Function LwedflixThemePage
  nsDialogs::Create 1018
  Pop $LwedflixThemeDialog
  ${If} $LwedflixThemeDialog == error
    Abort
  ${EndIf}

  ${NSD_CreateLabel} 0 0 100% 14u "Choose a design for Lwedflix. You can change it any time in Settings."
  Pop $0

  ${NSD_CreateRadioButton} 0 24u 100% 12u "&Classic"
  Pop $LwedflixThemeClassic
  ${NSD_CreateLabel} 14u 37u 100% 12u "Glass, gradients and rounded cards - the original Lwedflix."
  Pop $0

  ${NSD_CreateRadioButton} 0 58u 100% 12u "&Metro"
  Pop $LwedflixThemeMetro
  ${NSD_CreateLabel} 14u 71u 100% 12u "Flat tiles, dot-matrix type and turnstile motion, in black and white."
  Pop $0

  ${NSD_CreateLabel} 0 98u 100% 24u "Both use the orange accent by default; pick another colour in Settings."
  Pop $0

  ${NSD_Check} $LwedflixThemeClassic
  nsDialogs::Show
FunctionEnd

Function LwedflixThemePageLeave
  StrCpy $1 "classic"
  ${NSD_GetState} $LwedflixThemeMetro $0
  ${If} $0 == ${BST_CHECKED}
    StrCpy $1 "metro"
  ${EndIf}
  ; The user's own %APPDATA%, where Electron keeps the app's data.
  SetShellVarContext current
  CreateDirectory "$APPDATA\${PRODUCT_NAME}"
  ClearErrors
  FileOpen $2 "$APPDATA\${PRODUCT_NAME}\installer-theme.txt" w
  ${IfNot} ${Errors}
    FileWrite $2 $1
    FileClose $2
  ${EndIf}
FunctionEnd

!endif
