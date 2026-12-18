// Register Mutagen information using the current JEED client resource format.
ClientEvents.generateAssets('last', function(event) {
  if (!Platform.isLoaded('fruitfulfun') || !Platform.isLoaded('jeed')) return;
  var Kiwi = Java.loadClass('snownee.kiwi.Kiwi');
  var Identifier = Java.loadClass('net.minecraft.resources.Identifier');
  if (!Kiwi.isLoaded(Identifier.parse('fruitfulfun:bee'))) return;
  event.json('fruitfulfun:jeed_providers/mutagen_effect.json', {
    type: 'jeed:effect_provider',
    effect: 'fruitfulfun:mutagen_effect',
    providers: [{item: 'fruitfulfun:mutagen'}]
  });
});
