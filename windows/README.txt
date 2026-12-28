Relay Workshop • Windows x64
=============================

Extract this entire directory. Leave Kit beside RelayBuilder.exe.

1. Export HTML from Relay Workshop.
2. Open RelayBuilder.exe and select your HTML game.
3. Choose a parent directory. The builder creates a new folder named after the HTML game and refuses to overwrite an existing folder.
4. Optionally select one or more trusted C# sources. For a demo choose FirstDrive.cs. The scripts are compiled into the game and run with the player's Windows permissions. Never compile untrusted scripts.
5. Test Game\Game.exe. Distribute Setup.exe and the complete adjacent Game folder together.

The build machine requires Windows x64 with .NET Framework 4.8 and its C# compiler. Players need Windows x64, .NET Framework 4.8, WebGL and Microsoft Edge WebView2 Runtime. The app uses WebView2 for rendering. No prior Relay executable is used. This is an unsigned local build. Do not bypass security alerts.

Setup shows the destination, asks permission and copies the Game folder into the current user's LocalAppData\Programs\Relay Games. It does not register a system uninstaller. Remove the installed game folder to uninstall it. Keep the installer with its own Game folder.

C# scripting
------------
Copy FirstDrive.cs and change the class name. Derive each class from Relay.Plugin and override Tick(State s, Output output). Use .NET Framework-compatible C# syntax. Public fields in State include time, dt, x, y, z, score, damage and level (zero based). The game sends snapshots at roughly 20 Hz. Output fields include message and item (strings), points (number added to score), next and win (booleans). Use guards for one-time awards. A plugin exception disables the plugin list for the session. Only selected source files are compiled. No plugins are loaded from project JSON.

CLI build
---------
RelayBuilder.exe "D:\My Project\Game.html" "D:\Builds\NewGame" "D:\My Project\MyPlugin.cs"

The source arguments after the destination are optional. Each build requires a new destination. Builder.cs is supplied for review and recompilation. Kit contains the host and installer sources, WebView2 dependencies, license and notices.

Protected export
Choose Protected export in Relay, enter a unique passphrase and give the resulting HTML to RelayBuilder.exe. The player needs the passphrase each time the game starts. Store it separately. There is no password recovery. The encrypted file includes the game page and embedded assets. The loader, native executable, DLLs and optional plug-ins remain readable. A player who unlocks the game can access its contents in memory.
