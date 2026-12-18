// Croparium optional farmlands remain registered without their source mods.
// Version5.1.5 removes crawling-slate farmland; do not request a nonexistent fallback.
// Generate missing-item fallbacks before loot-table decoding; never suppress a
// registered block's table. Keep the original mod drop whenever it exists.
// Separate pack fix: no original mod JAR or existing Paxi pack is changed.
ServerEvents.generateData('after_mods', function (event) {
  if (!Platform.isLoaded('cp_lib')) return;
  var pairs = [
    ['crawling_slate_farmland', 'arphex:crawling_compost'],
    ['deadrock_farmland', 'twilightforest:cracked_deadrock'],
    ['holystone_farmland', 'aether:holystone']
  ];
  var fixed = [];
  pairs.forEach(function (pair) {
    if (Item.exists(pair[1])) return;
    var ownItem = 'cp_lib:' + pair[0];
    if (pair[0] === 'crawling_slate_farmland' && !Item.exists(ownItem)) return;
    if (!Item.exists(ownItem)) throw new Error('Croparium optional-drop fallback item missing: ' + ownItem);
    event.json('cp_lib:loot_table/blocks/' + pair[0] + '.json', {
      type: 'minecraft:block',
      random_sequence: 'cp_lib:blocks/' + pair[0],
      pools: [{
        rolls: 1.0,
        conditions: [{ condition: 'minecraft:survives_explosion' }],
        entries: [{ type: 'minecraft:item', name: ownItem }]
      }]
    });
    fixed.push(ownItem);
  });
  if (fixed.length) console.info('[ReForging] Croparium optional farmland drops preserved as their block items: ' + fixed.join(', '));
});

// New5.1.5 piece conversions exist only when their target mod/item exists.
// Native conditions are evaluated before recipe decoding; original quantities stay intact.
ServerEvents.generateData('after_mods', function (event) {
  if (!Platform.isLoaded('cp_lib')) return;
  if (Item.exists("cp_lib:deadrock_piece") && !Item.exists("twilightforest:deadrock")) {
    event.json("cp_lib:recipe/deadrock_piece_to_block.json", {
  "neoforge:conditions": [
    {
      "type": "neoforge:mod_loaded",
      "modid": "twilightforest"
    }
  ],
  "type": "minecraft:crafting_shaped",
  "category": "misc",
  "pattern": [
    "aaa",
    "aaa",
    "aaa"
  ],
  "key": {
    "a": "cp_lib:deadrock_piece"
  },
  "result": {
    "id": "twilightforest:deadrock",
    "count": 1
  }
});
  }
  if (Item.exists("cp_lib:holystone_piece") && !Item.exists("aether:holystone")) {
    event.json("cp_lib:recipe/holystone_piece_to_block.json", {
  "neoforge:conditions": [
    {
      "type": "neoforge:mod_loaded",
      "modid": "aether"
    }
  ],
  "type": "minecraft:crafting_shaped",
  "category": "misc",
  "pattern": [
    "aaa",
    "aaa",
    "aaa"
  ],
  "key": {
    "a": "cp_lib:holystone_piece"
  },
  "result": {
    "id": "aether:holystone",
    "count": 1
  }
});
  }
});
