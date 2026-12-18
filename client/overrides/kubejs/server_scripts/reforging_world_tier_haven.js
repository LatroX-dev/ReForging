// Automatically activate Apotheosis World Tier: Haven on login when the first-time tutorial
// lock is still active, so Affix items show their real powers immediately instead of "unknown power".
// Never downgrades or touches players who already activated Haven or a higher World Tier.
// Apotheosis's own ClientPlayerNetworkEvent.LoggingIn sends REQUEST_STATS right after join,
// syncing the awarded WORLD_TIERS_ACTIVATED stat to the client in both singleplayer and multiplayer.
// Use var/function syntax for KubeJS 8 Rhino compatibility.
PlayerEvents.loggedIn(function (event) {
  if (!Platform.isLoaded('apotheosis')) return;
  try {
    var player = event.player;
    if (player === null) return;
    var WorldTier = Java.loadClass('dev.shadowsoffire.apotheosis.tiers.WorldTier');
    if (!WorldTier.isTutorialActive(player)) return;
    WorldTier.setTier(player, WorldTier.HAVEN);
    var pname = typeof player.getName === 'function' ? String(player.getName().getString()) : 'player';
    console.info('[ReForging WorldTier] Auto-activated World Tier: Haven for ' + pname);
  } catch (err) {
    console.error('[ReForging WorldTier] Failed to auto-activate World Tier: Haven: ' + err);
  }
});
