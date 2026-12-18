// JEED 2.5 uses client provider resources, not a crafting-recipe serializer.
ServerEvents.generateData('last', function(event) {
  if (!Platform.isLoaded('fruitfulfun')) return;
  event.json('fruitfulfun:recipe/jeed/mutagen_effect.json', {
    type: 'jeed:effect_provider',
    'neoforge:conditions': [{type: 'neoforge:never'}]
  });
});
