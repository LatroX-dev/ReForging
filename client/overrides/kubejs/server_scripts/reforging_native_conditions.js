// Derive data from installed originals before pack and user overrides are applied.
ServerEvents.generateData('after_mods', function (event) {
  if (!Platform.isLoaded('reforging_native_conditions')) return;
  var adapter = Java.loadClass('net.latrox.reforging.conditions.NativeConditions');
  var records = JSON.parse(String(adapter.data()));
  Object.keys(records).forEach(function (id) { event.json(id, records[id]); });
});
