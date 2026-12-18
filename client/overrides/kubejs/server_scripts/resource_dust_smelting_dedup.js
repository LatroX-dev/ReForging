ServerEvents.recipes(function (event) {
  if (!Platform.isLoaded('resourceunified')) {
    return;
  }
  if (Platform.isLoaded('rematter')) {
    [
      'rematter:copper_ingot_from_rematter_dust_smelting',
      'rematter:copper_ingot_from_rematter_dust_blasting',
      'rematter:iron_ingot_from_rematter_dust_smelting',
      'rematter:iron_ingot_from_rematter_dust_blasting',
      'rematter:gold_ingot_from_rematter_dust_smelting',
      'rematter:gold_ingot_from_rematter_dust_blasting'
    ].forEach(function (id) {
      event.remove({ id: id });
    });
  }
  if (Platform.isLoaded('ftbic')) {
    [
      'ftbic:smelting/copper_dust_to_copper_ingot',
      'ftbic:blasting/copper_dust_to_copper_ingot',
      'ftbic:smelting/iron_dust_to_iron_ingot',
      'ftbic:blasting/iron_dust_to_iron_ingot',
      'ftbic:smelting/gold_dust_to_gold_ingot',
      'ftbic:blasting/gold_dust_to_gold_ingot'
    ].forEach(function (id) {
      event.remove({ id: id });
    });
  }
});
