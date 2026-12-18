// Read installed original Fruitful Fun recipes and adjust only native codec fields.
// The two shared-food recipes remain owned by reforging-food-unification.
ServerEvents.generateData('last', function(event) {
  if (!Platform.isLoaded('fruitfulfun') || !Platform.isLoaded('farmersdelight')) return;
  var Gate = Java.loadClass('net.latrox.reforging.fruitful.ModuleGatePlugin');
  if (!Gate.configured()) return;
  var Adapter = Java.loadClass('net.latrox.reforging.fruitful.RecipeCodecAdapter');
  var recipes = JSON.parse(String(Adapter.readOriginalJson()));
  Object.keys(recipes).forEach(function(id) { event.json(id, recipes[id]); });
});
