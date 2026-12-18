// Laser Bridges 6.2 generates its recipes after KubeJS's recipe scan.
// Update the four native templates before Deimos decodes them at prepare(TAIL).
// No new recipes, output changes, count changes or unstable deimos:index IDs.
ServerEvents.recipes(function (event) {
  if (!Platform.isLoaded('laserbridges') || !Platform.isLoaded('deimos')) return;
  var targets = [
    'laserbridges:laser_source_block',
    'laserbridges:laser_fence_source_block',
    'laserbridges:laser_source_fullblock',
    'laserbridges:laser_fence_source_fullblock'
  ];
  var replacements = {
    'minecraft:iron_ingot': '#c:ingots/iron',
    'minecraft:glass': '#c:glass_blocks/colorless'
  };
  var valid = Object.keys(replacements).every(function (id) {
    return Ingredient.of(replacements[id]).test(Item.of(id));
  });
  if (!valid) {
    console.warn('[ReForging lasers] Native templates retained: required shared iron/clear-glass tags unavailable.');
    return;
  }
  var generator = Java.loadClass('com.mars.deimos.datagen.DeimosRecipeGenerator');
  var templates = generator.RECIPES;
  var nativeCount = 0;
  var changed = 0;
  var shared = 0;
  for (var i = 0; i < templates.size(); i++) {
    var data = templates.get(i);
    if (!data.has('result') || !data.get('result').isJsonObject()) continue;
    var result = data.getAsJsonObject('result');
    if (!result.has('id') || targets.indexOf(String(result.get('id').getAsString())) < 0) continue;
    nativeCount++;
    if (!data.has('type') || String(data.get('type').getAsString()) !== 'minecraft:crafting_shaped' || !data.has('key')) continue;
    var keys = data.getAsJsonObject('key');
    var names = keys.keySet().toArray();
    for (var j = 0; j < names.length; j++) {
      var key = String(names[j]);
      var ingredient = keys.get(key);
      if (!ingredient.isJsonPrimitive() || !ingredient.getAsJsonPrimitive().isString()) continue;
      var value = String(ingredient.getAsString());
      if (replacements[value]) {
        value = replacements[value];
        keys.addProperty(key, value);
        changed++;
      }
      if (value === '#c:ingots/iron' || value === '#c:glass_blocks/colorless') shared++;
    }
  }
  console.info('[ReForging lasers] Native templates=' + nativeCount + ', changed ingredients=' + changed + ', shared ingredients=' + shared + '. No recipes added.');
  if (nativeCount !== 8 || shared !== 6) {
    console.warn('[ReForging lasers] Unexpected template coverage; expected 8 native recipes and 6 shared ingredient fields.');
  }
});
