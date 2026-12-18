// Original Backpack RS Bridge 1.0.0 + pack-owned permission guard.
// KubeJS 8.0.7 / NeoForge 26.1.2: explicit HIGHEST, receiveCanceled=false.
// Install this script instead of reforging_rs_compat; a full restart is required.
var lxReForgingRsDepositGuard = (function () {
  var Hand = Java.loadClass('net.minecraft.world.InteractionHand');
  var Result = Java.loadClass('net.minecraft.world.InteractionResult');
  var ServerPlayer = Java.loadClass('net.minecraft.server.level.ServerPlayer');
  var BackpackItem = Java.loadClass('net.p3pp3rf1y.sophisticatedbackpacks.backpack.BackpackItem');
  var Grid = Java.loadClass('com.refinedmods.refinedstorage.common.api.grid.Grid');
  var NetworkBlock = Java.loadClass('com.refinedmods.refinedstorage.common.api.support.network.AbstractNetworkNodeContainerBlockEntity');
  var SecurityHelper = Java.loadClass('com.refinedmods.refinedstorage.common.api.security.SecurityHelper');
  var Permission = Java.loadClass('com.refinedmods.refinedstorage.common.security.BuiltinPermission');

  function canDeposit(event) {
    if (event.getHand() !== Hand.MAIN_HAND || event.isCanceled()
        || event.getLevel().isClientSide() || !(event.getEntity() instanceof ServerPlayer)) {
      return false;
    }
    var block = event.getLevel().getBlockEntity(event.getPos());
    if (!(block instanceof Grid) || !block.isGridActive() || !(block instanceof NetworkBlock)) {
      return false;
    }
    var containers = block.getContainerProvider().getContainers();
    if (containers.isEmpty()) return false;
    return SecurityHelper.isAllowed(event.getEntity(), Permission.INSERT, containers);
  }

  function cancelDeposit(event) {
    event.setCanceled(true);
    event.setCancellationResult(Result.FAIL);
  }

  function beforeDeposit(event) {
    // Match the original deposit interaction before applying any restriction.
    if (event.isCanceled() || event.getLevel().isClientSide()
        || !(event.getEntity().getMainHandItem().getItem() instanceof BackpackItem)) return;
    var block = event.getLevel().getBlockEntity(event.getPos());
    if (!(block instanceof Grid) || !block.isGridActive()) return;
    try {
      if (!canDeposit(event)) cancelDeposit(event);
    } catch (error) {
      // A scoped permission error must never let the unchecked original transfer run.
      // Preserve the error for diagnostics; do not affect unrelated interactions.
      cancelDeposit(event);
      throw error;
    }
  }
  return { canDeposit: canDeposit, beforeDeposit: beforeDeposit };
})();

NativeEvents.onEvent(
  Java.loadClass('net.neoforged.bus.api.EventPriority').HIGHEST,
  Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerInteractEvent$RightClickBlock'),
  lxReForgingRsDepositGuard.beforeDeposit
);
