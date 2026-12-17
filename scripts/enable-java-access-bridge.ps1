# Enables Java Access Bridge (JAB) so Windows UI Automation - and therefore Appium's Windows
# driver / WinAppDriver - can see inside the tn5250j Swing application's fields and buttons.
# Without this, Appium only ever sees the outer tn5250j window as a single opaque element.
#
# Run this ONCE on the Windows machine that actually runs tn5250j (not on a dev/CI machine that
# merely drives it remotely), then fully restart tn5250j for the change to take effect.
#
# Requires a JDK with jabswitch.exe on PATH (bundled with most Oracle/OpenJDK Windows installs).

Write-Host "Enabling Java Access Bridge..."
jabswitch -enable

Write-Host "Done. Restart tn5250j now, then verify field-level elements are visible via Appium Inspector before running wdio.mainframe.conf.js."
