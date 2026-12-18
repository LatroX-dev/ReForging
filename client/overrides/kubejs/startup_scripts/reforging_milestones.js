// ReForging optional milestones (9 Epic Keystones + Legendary ReForging ApeX) & placeable 3D Trophies (cardinal rotatable).
// Legacy kubejs:reforging_*_matrix, kubejs:reforging_core, and kubejs:reforging_core_trophy IDs are seamlessly migrated
// on world load via native NeoForge Registry.addAlias in Companion (reforging_milestone_aliases).
// Common-side registration: client, LAN and dedicated server.
// No stages, recipe locks, login messages or player progression mutations.
StartupEvents.registry('item', function(event) {
  // All 9 Keystones: Epic tier
  event.create('reforging_power_keystone').displayName('Power Keystone').maxStackSize(64).rarity('epic').texture('kubejs:item/reforging_power_keystone').tooltip('§dEpic Keystone §7· Crafting component for the ReForging ApeX.');
  event.create('reforging_automation_keystone').displayName('Automation Keystone').maxStackSize(64).rarity('epic').texture('kubejs:item/reforging_automation_keystone').tooltip('§dEpic Keystone §7· Crafting component for the ReForging ApeX.');
  event.create('reforging_culinary_keystone').displayName('Culinary Keystone').maxStackSize(64).rarity('epic').texture('kubejs:item/reforging_culinary_keystone').tooltip('§dEpic Keystone §7· Crafting component for the ReForging ApeX.');
  event.create('reforging_life_keystone').displayName('Life Keystone').maxStackSize(64).rarity('epic').texture('kubejs:item/reforging_life_keystone').tooltip('§dEpic Keystone §7· Crafting component for the ReForging ApeX.');
  event.create('reforging_arcane_keystone').displayName('Arcane Keystone').maxStackSize(64).rarity('epic').texture('kubejs:item/reforging_arcane_keystone').tooltip('§dEpic Keystone §7· Crafting component for the ReForging ApeX.');
  event.create('reforging_expedition_keystone').displayName('Expedition Keystone').maxStackSize(64).rarity('epic').texture('kubejs:item/reforging_expedition_keystone').tooltip('§dEpic Keystone §7· Crafting component for the ReForging ApeX.');
  event.create('reforging_combat_keystone').displayName('Combat Keystone').maxStackSize(64).rarity('epic').texture('kubejs:item/reforging_combat_keystone').tooltip('§dEpic Keystone §7· RPG & combat milestone component for the ReForging ApeX.');
  event.create('reforging_cosmos_keystone').displayName('Cosmos Keystone').maxStackSize(64).rarity('epic').texture('kubejs:item/reforging_cosmos_keystone').tooltip('§dEpic Keystone §7· Space & dimensional milestone component for the ReForging ApeX.');
  event.create('reforging_matter_keystone').displayName('Matter Keystone').maxStackSize(64).rarity('epic').texture('kubejs:item/reforging_matter_keystone').tooltip('§dEpic Keystone §7· ReMatter heart of the ReForging ApeX.');
  // ReForging ApeX: Legendary tier (gold tooltip frame & rating via Tooltip Overhaul custom_frames.json)
  event.create('reforging_apex').displayName('§6ReForging ApeX').maxStackSize(64).rarity('epic').texture('kubejs:item/reforging_apex').tooltip('§6Legendary ApeX §7· Unites all nine ReForging Keystones into one crowning relic.');
});

StartupEvents.registry('block', function(event) {
  function registerTrophy(id, name, rarity, light, tip, questTip) {
    event.create(id, 'cardinal')
      .displayName(name)
      .stoneSoundType()
      .hardness(2.0)
      .resistance(1200.0)
      .lightLevel(light)
      .requiresTool(false)
      .notSolid()
      .defaultCutout()
      .box(2, 0, 2, 14, 16, 14)
      .item(function(item) {
        item.rarity(rarity)
          .maxStackSize(16)
          .tooltip(tip)
          .tooltip(questTip);
      });
  }

  // Legendary ReForging ApeX Champion Trophy
  registerTrophy(
    'reforging_apex_trophy',
    '§6ReForging ApeX Trophy',
    'epic',
    0.95,
    '§6Legendary Trophy §7· Placeable 3D champion trophy celebrating completion of the ReForging ApeX.',
    '§aQuest Reward §7· Complete "The ReForging ApeX" in the ReForging ApeX chapter (press J).'
  );

  // All 9 Epic Discipline Keystone Trophies
  registerTrophy('reforging_power_trophy',      'Power Keystone Trophy',      'epic', 0.85, '§dEpic Keystone Trophy §7· Placeable 3D trophy for mastering Power & Tech.',         '§aQuest Reward §7· Complete "Power Keystone" in the Power & Tech chapter (press J).');
  registerTrophy('reforging_automation_trophy', 'Automation Keystone Trophy', 'epic', 0.85, '§dEpic Keystone Trophy §7· Placeable 3D trophy for mastering Automation & Storage.', '§aQuest Reward §7· Complete "Automation Keystone" in the Automation & Storage chapter (press J).');
  registerTrophy('reforging_life_trophy',       'Life Keystone Trophy',       'epic', 0.85, '§dEpic Keystone Trophy §7· Placeable 3D trophy for mastering Life & Farming.',       '§aQuest Reward §7· Complete "Life Keystone" in the Life & Farming chapter (press J).');
  registerTrophy('reforging_culinary_trophy',   'Culinary Keystone Trophy',   'epic', 0.85, '§dEpic Keystone Trophy §7· Placeable 3D trophy for mastering Culinary Arts.',        '§aQuest Reward §7· Complete "Culinary Keystone" in the Culinary chapter (press J).');
  registerTrophy('reforging_arcane_trophy',     'Arcane Keystone Trophy',     'epic', 0.85, '§dEpic Keystone Trophy §7· Placeable 3D trophy for mastering Arcane & Magic.',       '§aQuest Reward §7· Complete "Arcane Keystone" in the Arcane & Magic chapter (press J).');
  registerTrophy('reforging_expedition_trophy', 'Expedition Keystone Trophy', 'epic', 0.85, '§dEpic Keystone Trophy §7· Placeable 3D trophy for mastering Expedition.',           '§aQuest Reward §7· Complete "Expedition Keystone" in the Expedition chapter (press J).');
  registerTrophy('reforging_combat_trophy',     'Combat Keystone Trophy',     'epic', 0.85, '§dEpic Keystone Trophy §7· Placeable 3D trophy for mastering Combat.',               '§aQuest Reward §7· Complete "Combat Keystone" in the Combat chapter (press J).');
  registerTrophy('reforging_cosmos_trophy',     'Cosmos Keystone Trophy',     'epic', 0.85, '§dEpic Keystone Trophy §7· Placeable 3D trophy for mastering Cosmos.',               '§aQuest Reward §7· Complete "Cosmos Keystone" in the Cosmos chapter (press J).');
  registerTrophy('reforging_matter_trophy',     'Matter Keystone Trophy',     'epic', 0.90, '§dEpic Keystone Trophy §7· Placeable 3D trophy for mastering Matter (ReMatter).',    '§aQuest Reward §7· Complete "Matter Keystone" in the Matter (ReMatter) chapter (press J).');
});
