// Protect farmland from trampling by players and mobs, regardless of footwear.
// Cancel only the soil-conversion event; normal fall damage still applies.
// Startup script: takes effect after a full game/server restart.
NativeEvents.onEvent(
  Java.loadClass('net.neoforged.bus.api.EventPriority').HIGHEST,
  Java.loadClass('net.neoforged.neoforge.event.level.BlockEvent$FarmlandTrampleEvent'),
  function (event) {
    event.setCanceled(true);
  }
);
