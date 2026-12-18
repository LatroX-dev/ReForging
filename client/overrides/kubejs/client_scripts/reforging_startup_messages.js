// Only suppress these two confirmed informational system notices on login.
// KubeJS 8.0.7 NativeEvents + NeoForge 26.1.2.124 System event are verified in JARs.
// No chat substring filters, no player messages, no action-bar messages, no log changes.
var ReForgingSystemChat = Java.loadClass('net.neoforged.neoforge.client.event.ClientChatReceivedEvent$System');
var reforgingStartupNotices = [
  '[Warning] Ender IO is in alpha - expect bugs and take backups often!',
  '[Mekanism: Version Locked] Warning: This version of Mekanism is made by fans and may contain some bugs or incompatibilities with some mods. Please, if you find a bug, report it to the creators on the mod page, with an explanation of how the bug occurred. You can read more about it here.'
];
NativeEvents.onEvent(ReForgingSystemChat, function (event) {
  if (event.isOverlay()) return;
  var text = String(event.getMessage().getString());
  if (reforgingStartupNotices.indexOf(text) !== -1) event.setCanceled(true);
});
