// Register JEI & PF-EMI Information pages for all 10 quest-reward ReForging Trophies.
// KubeJSJEIPlugin posts RecipeViewerEvents.addInformation('item', ...) into JEI's Information
// category, which PF-EMI's JemiPlugin automatically mirrors into EMI's Information tab.
RecipeViewerEvents.addInformation('item', function(event) {
  var trophies = [
    {
      id: 'kubejs:reforging_apex_trophy',
      title: 'ReForging ApeX Trophy',
      chapter: 'ReForging ApeX',
      quest: 'The ReForging ApeX',
      req: 'Craft the ReForging ApeX from all nine Discipline Keystones, then claim the capstone quest reward.'
    },
    {
      id: 'kubejs:reforging_power_trophy',
      title: 'Power Keystone Trophy',
      chapter: 'Power & Tech',
      quest: 'Power Keystone',
      req: 'Craft the Power Keystone (or ReForging ApeX) and claim the Power Keystone quest reward.'
    },
    {
      id: 'kubejs:reforging_automation_trophy',
      title: 'Automation Keystone Trophy',
      chapter: 'Automation & Storage',
      quest: 'Automation Keystone',
      req: 'Craft the Automation Keystone (or ReForging ApeX) and claim the Automation Keystone quest reward.'
    },
    {
      id: 'kubejs:reforging_life_trophy',
      title: 'Life Keystone Trophy',
      chapter: 'Life & Farming',
      quest: 'Life Keystone',
      req: 'Craft the Life Keystone (or ReForging ApeX) and claim the Life Keystone quest reward.'
    },
    {
      id: 'kubejs:reforging_culinary_trophy',
      title: 'Culinary Keystone Trophy',
      chapter: 'Culinary',
      quest: 'Culinary Keystone',
      req: 'Craft the Culinary Keystone (or ReForging ApeX) and claim the Culinary Keystone quest reward.'
    },
    {
      id: 'kubejs:reforging_arcane_trophy',
      title: 'Arcane Keystone Trophy',
      chapter: 'Arcane & Magic',
      quest: 'Arcane Keystone',
      req: 'Craft the Arcane Keystone (or ReForging ApeX) and claim the Arcane Keystone quest reward.'
    },
    {
      id: 'kubejs:reforging_expedition_trophy',
      title: 'Expedition Keystone Trophy',
      chapter: 'Expedition',
      quest: 'Expedition Keystone',
      req: 'Craft the Expedition Keystone (or ReForging ApeX) and claim the Expedition Keystone quest reward.'
    },
    {
      id: 'kubejs:reforging_combat_trophy',
      title: 'Combat Keystone Trophy',
      chapter: 'Combat',
      quest: 'Combat Keystone',
      req: 'Craft the Combat Keystone (or ReForging ApeX) and claim the Combat Keystone quest reward.'
    },
    {
      id: 'kubejs:reforging_cosmos_trophy',
      title: 'Cosmos Keystone Trophy',
      chapter: 'Cosmos',
      quest: 'Cosmos Keystone',
      req: 'Craft the Cosmos Keystone (or ReForging ApeX) and claim the Cosmos Keystone quest reward.'
    },
    {
      id: 'kubejs:reforging_matter_trophy',
      title: 'Matter Keystone Trophy',
      chapter: 'Matter (ReMatter)',
      quest: 'Matter Keystone',
      req: 'Craft the Matter Keystone (or ReForging ApeX) and claim the Matter Keystone quest reward.'
    }
  ];

  for (var i = 0; i < trophies.length; i++) {
    var t = trophies[i];
    event.add(t.id, [
      t.title + ' is not craftable — it is earned as a Quest Reward in LatroX\'s ReForging Journal (press J).',
      'Book: Journal | Chapter: ' + t.chapter + ' | Quest: ' + t.quest,
      t.req,
      'Placeable as a glowing, 4-way rotatable 3D trophy block.'
    ]);
  }
});
