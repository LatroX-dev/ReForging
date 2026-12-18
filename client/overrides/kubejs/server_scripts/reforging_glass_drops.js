// Allow mining glass blocks, panes, doors, trapdoors and stairs without Silk Touch
// across vanilla Minecraft and glass mods (Connected Glass, Glassential Renewed,
// Forbidden & Arcanus, Hextale, Regions Unexplored, and any future glass block
// loot tables that gate self-drops behind Silk Touch).
// Strips only Silk Touch / enchantment-gated MatchTool conditions without an item filter
// (preserving tool-specific gates, other conditions and functions) and adds
// survives_explosion so explosions still shatter glass normally.
// Use var/function syntax for KubeJS 8 Rhino compatibility.
var MatchTool80 = Java.loadClass('net.minecraft.world.level.storage.loot.predicates.MatchTool');
var ExplosionCond80 = Java.loadClass('net.minecraft.world.level.storage.loot.predicates.ExplosionCondition');
var EnchPred80 = Java.loadClass('net.minecraft.core.component.predicates.EnchantmentsPredicate');

LootJS.lootTables(function (event) {
  function isSilkTouchCondition(condition) {
    if (!(condition instanceof MatchTool80)) return false;
    var predOpt = condition.predicate();
    if (!predOpt.isPresent()) return false;
    var pred = predOpt.get();
    if (pred.items().isPresent()) return false;
    var partial = pred.components().partial();
    if (partial.isEmpty()) return false;
    var vals = partial.values().iterator();
    while (vals.hasNext()) {
      if (vals.next() instanceof EnchPred80) return true;
    }
    return false;
  }

  function isExplosionCondition(condition) {
    return condition instanceof ExplosionCond80;
  }

  function stripSilkTouch(conditions) {
    if (!conditions) return false;
    var removed = false;
    var it = conditions.iterator();
    while (it.hasNext()) {
      if (isSilkTouchCondition(it.next())) {
        it.remove();
        removed = true;
      }
    }
    return removed;
  }

  function hasExplosionCondition(conditions) {
    if (!conditions) return false;
    var it = conditions.iterator();
    while (it.hasNext()) {
      if (isExplosionCondition(it.next())) return true;
    }
    return false;
  }

  function stripEntryTree(entry) {
    if (!entry) return false;
    var changed = stripSilkTouch(entry.getConditions());
    if (typeof entry.getEntries === 'function') {
      var children = entry.getEntries();
      for (var i = 0; i < children.size(); i++) {
        if (stripEntryTree(children.get(i))) changed = true;
      }
    }
    return changed;
  }

  var modified = 0;
  event.forEachTable(function (table) {
    var location = table.getLocation();
    if (!location) return;
    var path = String(location.getPath());
    if (path.indexOf('blocks/') !== 0 || path.indexOf('glass') === -1) return;

    var pools = table.getPools();
    var tableChanged = false;
    for (var p = 0; p < pools.size(); p++) {
      var pool = pools.get(p);
      var poolConditions = pool.getConditions();
      var poolChanged = stripSilkTouch(poolConditions);

      var entries = pool.getEntries();
      for (var e = 0; e < entries.size(); e++) {
        if (stripEntryTree(entries.get(e))) poolChanged = true;
      }

      if (poolChanged) {
        if (!hasExplosionCondition(poolConditions)) {
          poolConditions.survivesExplosion();
        }
        tableChanged = true;
      }
    }

    if (tableChanged) modified++;
  });

  if (modified > 0) {
    console.info('[ReForging] Enabled no-Silk-Touch drops for ' + modified + ' glass block loot tables.');
  }
});
