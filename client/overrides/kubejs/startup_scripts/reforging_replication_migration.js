// ReForging: Seamless existing-world migration from removed Replication / AE2 Bridge to ReMatter.
// Uses NeoForge 26.1.2 native BuiltInRegistries#addAlias during RegisterEvent (before registry freeze)
// so aliases are included in NeoForge's frozen registry snapshot and survive world switches & reconnects.
// Only registers aliases when Replication is absent and ReMatter is loaded; never overrides native IDs.
(function () {
  if (Platform.isLoaded('replication') || !Platform.isLoaded('rematter')) return;

  var Registries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
  var Identifier = Java.loadClass('net.minecraft.resources.Identifier');

  var blockAliases = [
    // Stateless worldgen ore & structural blocks (exact "" blockstate match, zero BlockEntities)
    ['replication:deepslate_replica_ore', 'rematter:deepslate_primal_ore'],
    ['replication:raw_replica_block', 'rematter:deepslate_primal_ore'],
    ['replication:replica_block', 'rematter:reactor_casing'],
    ['rep_ae2_bridge:fluixing_replica_alloy_block', 'rematter:reactor_casing'],
    ['rep_ae2_bridge:chamber_frame', 'rematter:reactor_casing']
  ];

  var itemAliases = [
    // Ores, raw matter, ingots, alloys & structural blocks
    ['replication:deepslate_replica_ore', 'rematter:deepslate_primal_ore'],
    ['replication:raw_replica', 'rematter:primal_shard'],
    ['replication:raw_replica_block', 'rematter:deepslate_primal_ore'],
    ['replication:replica_ingot', 'rematter:primal_crystal'],
    ['replication:replica_block', 'rematter:reactor_casing'],
    ['rep_ae2_bridge:fluixing_replica_alloy', 'rematter:lumivex_ingot'],
    ['rep_ae2_bridge:fluixing_replica_alloy_block', 'rematter:reactor_casing'],
    ['rep_ae2_bridge:chamber_frame', 'rematter:reactor_casing'],
    ['rep_ae2_bridge:matter_infused_crystal', 'rematter:matrix_crystal'],
    // Core machine components & cabling
    ['replication:replicator_enclosure', 'rematter:machine_frame'],
    ['replication:replicator_motor', 'rematter:control_circuit'],
    ['replication:matter_network_pipe', 'rematter:matter_cable'],
    ['replication:matter_blueprint', 'rematter:automation_pattern'],
    ['replication:memory_chip', 'rematter:cell_housing'],
    ['rep_ae2_bridge:replica_processor', 'rematter:optical_circuit'],
    ['rep_ae2_bridge:matter_cell_housing', 'rematter:cell_housing'],
    ['rep_ae2_bridge:mega_matter_cell_housing', 'rematter:cell_housing'],
    // Inventory / stored machine & cell items -> ReMatter equivalents (Item-only; placed BEs stay clean)
    ['replication:disintegrator', 'rematter:decomposer'],
    ['replication:replicator', 'rematter:material_synthesizer'],
    ['replication:identification_chamber', 'rematter:analyzer'],
    ['replication:replication_terminal', 'rematter:matter_terminal'],
    ['replication:matter_tank', 'rematter:matter_drive'],
    ['replication:chip_storage', 'rematter:matter_cell_4m'],
    ['rep_ae2_bridge:rep_ae2_bridge', 'rematter:network_interface'],
    ['rep_ae2_bridge:cable_rep_ae2_bridge', 'rematter:network_interface'],
    ['rep_ae2_bridge:matter_storage_cell_1k', 'rematter:matter_cell_4m'],
    ['rep_ae2_bridge:matter_storage_cell_4k', 'rematter:matter_cell_4m'],
    ['rep_ae2_bridge:matter_storage_cell_16k', 'rematter:matter_cell_4m'],
    ['rep_ae2_bridge:matter_storage_cell_64k', 'rematter:matter_cell_4m'],
    ['rep_ae2_bridge:matter_storage_cell_256k', 'rematter:matter_cell_16m'],
    ['rep_ae2_bridge:matter_assembler', 'rematter:industrial_synthesizer_controller'],
    ['rep_ae2_bridge:matter_foundry', 'rematter:industrial_decomposer_controller'],
    ['rep_ae2_bridge:replication_unit', 'rematter:reaction_chamber']
  ];

  StartupEvents.registry('block', function () {
    var appliedBlocks = 0;
    blockAliases.forEach(function (pair) {
      var oldId = Identifier.parse(pair[0]);
      var newId = Identifier.parse(pair[1]);
      if (!Registries.BLOCK.containsKey(oldId)) {
        Registries.BLOCK.addAlias(oldId, newId);
        appliedBlocks++;
      }
    });
    console.info('[ReForging] Registered Replication -> ReMatter block migration aliases (frozen): ' + appliedBlocks);
  });

  StartupEvents.registry('item', function () {
    var appliedItems = 0;
    itemAliases.forEach(function (pair) {
      var oldId = Identifier.parse(pair[0]);
      var newId = Identifier.parse(pair[1]);
      if (!Registries.ITEM.containsKey(oldId)) {
        Registries.ITEM.addAlias(oldId, newId);
        appliedItems++;
      }
    });
    console.info('[ReForging] Registered Replication -> ReMatter item migration aliases (frozen): ' + appliedItems);
  });
})();
