ServerEvents.tags('item', function (event) {
  if (Platform.isLoaded('resourceunified') && Platform.isLoaded('occultism')) {
    event.add('minecraft:trim_materials', 'resourceunified:silver_ingot');
  }
});
