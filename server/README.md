# LatroX's Xtreme - Tech ReForging 0.84.1 dedicated server

[Download Server Pack 0.84.1](https://www.curseforge.com/minecraft/modpacks/latroxs-xtreme-tech-reforging/files/10326996) · [Download the matching client](https://www.curseforge.com/minecraft/modpacks/latroxs-xtreme-tech-reforging/files/10326919)

This server runs Minecraft 26.1.2 with NeoForge 26.1.2.130. Each player needs the **0.84.1 client modpack** in CurseForge. The host can set up the server in an empty directory on Windows, Linux or macOS.

## About the download

Use the complete CurseForge server ZIP. Its original README mentions 0.81.0 and 392 mods, and the original credits refer to ReMatter 0.53.0. The correct pairing for this download is ReForging 0.84.1, 407 server mods and ReMatter 0.59.1. The linked file list and the instructions here reflect those versions.

The three mods marked BUNDLED in [server-mods.tsv](server-mods.tsv) come with the official download. The GitHub source tree contains the installer, scripts and [list of shared configuration files](overrides.txt). Those files are stored once under [client/overrides](../client/overrides) and include the journal, handbook and server scripts.

## Install

1. Install a 64-bit **Java Development Kit 25**. Run `java -version` in a new terminal and check that it reports 25. Leave room for the default 6 GB Java heap, the operating system and your growing world. [Eclipse Temurin JDK 25](https://adoptium.net/temurin/releases/?version=25)
2. Extract the entire server ZIP into its own writable folder. Keep the scripts, `mods`, `config` and other pack directories together.
3. Download the three files below using **Download** on their CurseForge file pages. Put the original JARs directly into the extracted `mods` folder. If you already have the matching client pack, you can copy these files from its `mods` folder.

   | File | Download |
   | --- | --- |
   | `re-1.1-neoforge-26.1.2.jar` | [RefinedEnergistics 1.1](https://www.curseforge.com/minecraft/mc-mods/refinedenergistics/files/9147222) |
   | `ae_universal_press-3.0.1-neoforge-26.1.2.jar` | [AE2 Universal Press 3.0.1](https://www.curseforge.com/minecraft/mc-mods/ae2-universal-press/files/9147727) |
   | `NeoForge26.1.2FollowPotions1.6.0.jar` | [Potions of Following 1.6.0](https://www.curseforge.com/minecraft/mc-mods/potions-of-following/files/9867014) |

4. Open a terminal in the server folder. On Windows run `start.bat` in Command Prompt or `.\start.bat` in PowerShell. On Linux and macOS run `sh start.sh`. The first run downloads the remaining mods, verifies the SHA-256 of all 407 listed mod files and installs NeoForge and Minecraft. The first Minecraft launch creates `eula.txt` and stops until the operator accepts the EULA.
5. When Minecraft prints `You need to agree to the EULA`, NeoForge can also report `Couldn't find Minecraft server thread` and exit with code 1. Read the [Minecraft EULA](https://www.minecraft.net/eula). If you agree, change `eula=false` to `eula=true` in `eula.txt` and save. To choose a seed for a new world, set `level-seed=YOUR_SEED` in `server.properties` **before the first world is generated**. Create the file if it does not yet exist.
6. Run the same start script again. Wait until the console shows `Done`. In the client choose **Multiplayer → Direct Connection** and enter `localhost` on the host or the server's IP address on another computer. The default game port is TCP 25565. For internet play the host must make that port reachable.

## Operation

- Type `stop` in the server console and wait for the process to exit before copying, moving or backing up the server. Keep regular backups of your world, configuration, permissions and player data.
- Edit `user_jvm_args.txt` to change the heap. For example, `-Xmx8G` allows 8 GB. Restart the server to apply the change.
- The start script checks exact mod hashes on later runs and reuses matching files. After an interrupted download, run it again. If a file is missing or has a different hash, follow the filename and official file-page link printed by setup. Move any different JAR out of `mods` before installing the required version.
- When moving to a newer pack, stop and back up first. Extract the new server distribution into its own directory, follow its setup instructions, then transfer your world and server administration files. Use the same pack release on every client.
- For a hosted service with a custom startup command, complete setup with `java SetupServer.java` and use the final Java command in the start script for that operating system. After the first launch, follow step 5 for the EULA. The first setup needs outbound HTTPS access. No CurseForge account or API key is required by the setup script.

[Client modpack](https://www.curseforge.com/minecraft/modpacks/latroxs-xtreme-tech-reforging) · [NeoForge server installation](https://docs.neoforged.net/user/docs/server/) · [Bundled mod credits](CREDITS.md)
