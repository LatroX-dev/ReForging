ItemEvents.modification(function (event) {
  if (!Platform.isLoaded('resourceunified') || !Platform.isLoaded('occultism')) return;

  const DataComponents = Java.loadClass('net.minecraft.core.component.DataComponents');
  const Registries = Java.loadClass('net.minecraft.core.registries.Registries');
  const ResourceKey = Java.loadClass('net.minecraft.resources.ResourceKey');
  const Identifier = Java.loadClass('net.minecraft.resources.Identifier');
  const silver = ResourceKey.create(Registries.TRIM_MATERIAL, Identifier.parse('occultism:silver'));

  event.modify('resourceunified:silver_ingot', function (item) {
    item.components()['set(net.minecraft.core.component.DataComponentType,java.lang.Object)'](
      DataComponents.PROVIDES_TRIM_MATERIAL, item.registries().getOrThrow(silver)
    );
  });
});
