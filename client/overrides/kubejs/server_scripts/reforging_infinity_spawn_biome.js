// Infinity Nexus 7.0.5: correct the stale biome namespace without changing the original mod.
ServerEvents.generateData('last', function(event) {
  if (!Platform.isLoaded('infinity_nexus_mod')) return;
  event.json('infinity_nexus_mod:dimension/spawn', {
  "type": "minecraft:overworld",
  "generator": {
    "type": "minecraft:flat",
    "settings": {
      "biome": "infinity_nexus_mod:spawn",
      "lakes": true,
      "features": true,
      "layers": [],
      "structure_overrides": []
    }
  }
});
});
