[![LatroX's Xtreme Tech ReForging](client/overrides/config/fancymenu/assets/reforging-curseforge-hero-v2.png)](https://www.curseforge.com/minecraft/modpacks/latroxs-xtreme-tech-reforging)

# LatroX's Xtreme - Tech ReForging

Start with a farm, build an automated workshop or explore magic and distant biomes. The in-game journal offers 544 quests across 65 chapters. The ReForging handbook helps you choose where to begin, and EMI shows the recipes for your next project.

**[Install the client](https://www.curseforge.com/minecraft/modpacks/latroxs-xtreme-tech-reforging/files/10315937)** · **[Download the server pack](https://www.curseforge.com/minecraft/modpacks/latroxs-xtreme-tech-reforging/files/10315991)** · [Server setup](server/README.md) · [Changes](CHANGELOG.md) · [Report a problem](https://github.com/LatroX-dev/ReForging/issues/new/choose)

| Release | Minecraft | NeoForge | Companion | ReMatter |
| --- | --- | --- | --- | --- |
| 0.84.0 | 26.1.2 | 26.1.2.130 | [1.0.31](https://www.curseforge.com/minecraft/mc-mods/latrox-reforging-compatibility/files/10282602) | [0.58.0](https://www.curseforge.com/minecraft/mc-mods/rematter/files/10315489) |

## Play and update

Choose **Install via App** on the client file page. For multiplayer, use the same release on the server and every client. The GitHub source snapshots are for browsing the pack and comparing releases. Use the CurseForge files above to play.

Back up your world before updating. Worlds from versions before 0.80.0 run a one-time ReSource migration on first open. Large worlds may take several minutes. New and already migrated worlds skip this step.

## Explore the pack

| What you want to find | Where to look |
| --- | --- |
| Exact CurseForge project and file IDs | [Client manifest](client/manifest.json) |
| Quest chapters, bounties and rewards | [Embers Questing](client/overrides/config/embersquesting) |
| In-game handbook | [Categories](client/overrides/patchouli_books/reforging_tutorial/en_us/categories) · [Entries](client/overrides/patchouli_books/reforging_tutorial/en_us/entries) |
| Recipes, scripts and tooltips | [KubeJS](client/overrides/kubejs) · [Data packs](client/overrides/config/paxi/datapacks) |
| Mod and world defaults | [Configuration](client/overrides/config) · [World defaults](client/overrides/defaultconfigs) · [Client defaults](client/overrides/configureddefaults) |
| Dedicated server files | [Setup](server/README.md) · [Mod list and hashes](server/server-mods.tsv) · [Shared overrides](server/overrides.txt) |
| Java compatibility fixes | [ReForging Companion](https://github.com/LatroX-dev/LatroX-ReForging-Compatibility) |

## Verify a download

[Release metadata](release.json) records the official file IDs, versions, sizes and SHA-256 values. The [checksums](SHA256SUMS) cover the two official CurseForge ZIPs. GitHub generates separate source snapshots with different hashes.

Use Python 3.11 or newer from the repository root. Replace the sample filenames with your downloads.

```sh
python3 tools/release.py
python3 tools/release.py --client client.zip --server server.zip
python3 tools/release.py --build-client
```

The first command checks the manifest, roster, manual download links and override hashes offline. The second compares the original downloads to this tag, including the three bundled server mods. The final command writes a verified client archive under `build/`. Byte-for-byte ZIP reproduction was tested with CPython 3.14.3 and zlib 1.2.12. Other compression libraries may produce different bytes.

See [credits and permissions](NOTICES.md) for individual component notices.
