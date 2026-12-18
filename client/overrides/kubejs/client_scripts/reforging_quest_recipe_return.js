// Return to the selected quest after a normal quest-book EMI lookup.
// SEMI creates an InventoryScreen parent synchronously before RecipeScreen.
// Rebuild Ember through its public API; never reuse a removed LDLib screen.
var ReForgingQuestRecipeMC = Java.loadClass('net.minecraft.client.Minecraft');
var ReForgingQuestRecipeOpening = Java.loadClass('net.neoforged.neoforge.client.event.ScreenEvent$Opening');
var ReForgingQuestRecipeTick = Java.loadClass('net.neoforged.neoforge.client.event.ClientTickEvent$Post');
var reforgingQuestRecipeApi = null;
var reforgingQuestRecipeReturn = null;
var reforgingQuestRecipeTicks = 0;
var reforgingQuestRecipeDisabled = false;

function reforgingQuestRecipeClasses(mc) {
  // Client scripts load during Minecraft construction. Resolve integrations
  // only after a real player, level and connection are available.
  if (mc === null || mc.player === null || mc.level === null || mc.getConnection() === null) return null;
  if (reforgingQuestRecipeApi === null) {
    reforgingQuestRecipeApi = {
      Quest: Java.loadClass('dev.tysontheember.embersquesting.client.ui.QuestScreen'),
      Recipe: Java.loadClass('dev.emi.emi.screen.RecipeScreen'),
      Inventory: Java.loadClass('net.minecraft.client.gui.screens.inventory.InventoryScreen'),
      Creative: Java.loadClass('net.minecraft.client.gui.screens.inventory.CreativeModeInventoryScreen'),
      Editor: Java.loadClass('dev.tysontheember.embersquesting.client.editor.ClientEditor'),
      Objects: Java.loadClass('java.util.Objects')
    };
  }
  return reforgingQuestRecipeApi;
}
function reforgingQuestRecipeSameSession(mc, saved, a) {
  return mc.player !== null && mc.level !== null && mc.getConnection() !== null &&
    a.Objects.equals(saved.player, mc.player) && a.Objects.equals(saved.level, mc.level) &&
    a.Objects.equals(saved.connection, mc.getConnection());
}
function reforgingQuestRecipeFail(error) {
  reforgingQuestRecipeReturn = null;
  if (reforgingQuestRecipeDisabled) return;
  reforgingQuestRecipeDisabled = true;
  try { console.warn('[ReForging] Optional quest recipe return disabled after a UI error: ' + String(error)); }
  catch (ignored) {}
}
function reforgingQuestRecipeOnOpening(event) {
  if (event.isCanceled()) return;
  var mc = ReForgingQuestRecipeMC.getInstance(), a = reforgingQuestRecipeClasses(mc);
  if (a === null) { reforgingQuestRecipeReturn = null; return; }
  var before = event.getCurrentScreen(), after = event.getNewScreen();
  if (before instanceof a.Quest && after instanceof a.Inventory &&
      a.Objects.equals(before, mc.screen) && a.Objects.equals(before, a.Quest.current())) {
    // Never capture editor drafts, dialogs, pickers, or detached quest windows.
    var layers = a.Quest.layers();
    if (a.Editor.active() || before.picking() || (layers !== null && !layers.empty())) {
      reforgingQuestRecipeReturn = null;
      return;
    }
    var selected = before.selection().primary();
    reforgingQuestRecipeReturn = {
      player: mc.player, level: mc.level, connection: mc.getConnection(),
      book: String(before.bookId()), chapter: before.chapter() === null ? '' : String(before.chapter()),
      quest: selected === null ? null : String(selected),
      inventory: after, parent: after, transitTick: reforgingQuestRecipeTicks,
      recipe: null, phase: 'transit', observed: false, reopenAt: -1,
      returnScreen: null, returnTick: -1
    };
    return;
  }
  var saved = reforgingQuestRecipeReturn;
  if (saved === null) return;
  if (!reforgingQuestRecipeSameSession(mc, saved, a)) { reforgingQuestRecipeReturn = null; return; }
  if (saved.phase === 'transit') {
    // InventoryScreen.init redirects creative players synchronously. SEMI then
    // reads that resulting container and uses it as RecipeScreen.old.
    if (saved.transitTick === reforgingQuestRecipeTicks && a.Objects.equals(before, mc.screen) &&
        a.Objects.equals(before, saved.inventory) && a.Objects.equals(saved.parent, saved.inventory) &&
        after instanceof a.Creative && mc.player.hasInfiniteMaterials()) {
      saved.parent = after;
      return;
    }
    if (saved.transitTick === reforgingQuestRecipeTicks && a.Objects.equals(before, mc.screen) &&
        a.Objects.equals(before, saved.parent) && after instanceof a.Recipe && a.Objects.equals(after.old, saved.parent)) {
      saved.recipe = after;
      saved.phase = 'viewer';
      return;
    }
    reforgingQuestRecipeReturn = null;
    return;
  }
  if (saved.phase === 'viewer' && a.Objects.equals(before, saved.recipe)) {
    if (after instanceof a.Recipe && a.Objects.equals(after.old, saved.parent)) {
      saved.recipe = after;
      saved.reopenAt = -1;
      return;
    }
    if (saved.observed && a.Objects.equals(after, saved.parent)) {
      saved.phase = 'return';
      saved.returnScreen = after;
      saved.returnTick = reforgingQuestRecipeTicks;
      saved.reopenAt = reforgingQuestRecipeTicks + 1;
      return;
    }
  }
  // A survival inventory parent can also redirect on close after a mode change.
  // Accept only its immediate native creative redirect, never a later inventory.
  if (saved.phase === 'return' && saved.returnTick === reforgingQuestRecipeTicks &&
      a.Objects.equals(before, mc.screen) && a.Objects.equals(before, saved.inventory) &&
      a.Objects.equals(saved.parent, saved.inventory) && a.Objects.equals(saved.returnScreen, saved.inventory) &&
      after instanceof a.Creative && mc.player.hasInfiniteMaterials()) {
    saved.returnScreen = after;
    return;
  }
  // Other menus, inventories, books and independent recipe browsing end scope.
  reforgingQuestRecipeReturn = null;
}
function reforgingQuestRecipeOnTick(event) {
  reforgingQuestRecipeTicks++;
  var saved = reforgingQuestRecipeReturn;
  if (saved === null) return;
  var mc = ReForgingQuestRecipeMC.getInstance(), a = reforgingQuestRecipeClasses(mc);
  if (a === null || !reforgingQuestRecipeSameSession(mc, saved, a)) { reforgingQuestRecipeReturn = null; return; }
  if (saved.phase === 'transit') { reforgingQuestRecipeReturn = null; return; }
  if (saved.phase === 'viewer') {
    if (a.Objects.equals(mc.screen, saved.recipe)) { saved.observed = true; return; }
    reforgingQuestRecipeReturn = null;
    return;
  }
  if (saved.phase === 'return') {
    if (!a.Objects.equals(mc.screen, saved.returnScreen)) { reforgingQuestRecipeReturn = null; return; }
    if (reforgingQuestRecipeTicks < saved.reopenAt) return;
    reforgingQuestRecipeReturn = null;
    // A detached quest window opened during browsing owns its own context.
    if (a.Quest.current() !== null) return;
    a.Quest.open(saved.book, saved.chapter);
    var fresh = a.Quest.current();
    if (fresh !== null && String(fresh.bookId()) === saved.book && saved.quest !== null) {
      a.Quest.select(saved.quest);
    }
  }
}
NativeEvents.onEvent(ReForgingQuestRecipeOpening, function (event) {
  if (reforgingQuestRecipeDisabled) return;
  try { reforgingQuestRecipeOnOpening(event); }
  catch (error) { reforgingQuestRecipeFail(error); }
});
NativeEvents.onEvent(ReForgingQuestRecipeTick, function (event) {
  if (reforgingQuestRecipeDisabled) return;
  try { reforgingQuestRecipeOnTick(event); }
  catch (error) { reforgingQuestRecipeFail(error); }
});
