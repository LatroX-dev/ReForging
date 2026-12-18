// Return only from this pack's guide when it was opened from the normal Ember screen.
// Public Ember 1.1.0 APIs rebuild the screen; never reuse a removed LDLib screen.
// Detached quest windows and books opened independently are deliberately unaffected.
var ReForgingGuideMC = Java.loadClass('net.minecraft.client.Minecraft');
var ReForgingGuideQuestScreen = Java.loadClass('dev.tysontheember.embersquesting.client.ui.QuestScreen');
var ReForgingGuideBookScreen = Java.loadClass('vazkii.patchouli.client.book.gui.GuiBook');
var ReForgingGuideRecipeScreen = Java.loadClass('dev.emi.emi.screen.RecipeScreen');
var ReForgingGuideInventoryScreen = Java.loadClass('net.minecraft.client.gui.screens.inventory.InventoryScreen');
var ReForgingGuideObjects = Java.loadClass('java.util.Objects');
var ReForgingGuideOpening = Java.loadClass('net.neoforged.neoforge.client.event.ScreenEvent$Opening');
var ReForgingGuideClosing = Java.loadClass('net.neoforged.neoforge.client.event.ScreenEvent$Closing');
var ReForgingGuideTick = Java.loadClass('net.neoforged.neoforge.client.event.ClientTickEvent$Post');
var reforgingGuideReturn = null;
var reforgingGuideTicks = 0;
var reforgingGuideReturnDisabled = false;

function reforgingGuideReturnFailed(error) {
  // Optional navigation must never abort Patchouli's packet/screen handling.
  reforgingGuideReturn = null;
  if (reforgingGuideReturnDisabled) return;
  reforgingGuideReturnDisabled = true;
  try {
    console.warn('[ReForging] Optional quest guide return disabled after a UI error: ' + String(error));
  } catch (ignored) {
    // Even a logging failure must not escape back into the opening packet.
  }
}

function reforgingIsTutorial(screen) {
  return screen !== null && screen instanceof ReForgingGuideBookScreen &&
    String(screen.book.id) === 'patchouli:reforging_tutorial';
}

function reforgingIsGuideRecipe(screen) {
  // The pack's existing TutorialEmiCompat explicitly keeps the originating book
  // in SEMI's history. This screen may temporarily sit between two book pages.
  return screen !== null && screen instanceof ReForgingGuideRecipeScreen;
}

function reforgingGuideSameSession(mc, saved) {
  return saved !== null && mc.player !== null && mc.level !== null && mc.getConnection() !== null &&
    ReForgingGuideObjects.equals(saved.connection, mc.getConnection()) &&
    ReForgingGuideObjects.equals(saved.level, mc.level) &&
    ReForgingGuideObjects.equals(saved.player, mc.player);
}

function reforgingHandleGuideOpening(event) {
  if (event.isCanceled()) return;
  var mc = ReForgingGuideMC.getInstance();
  var before = event.getCurrentScreen();
  var after = event.getNewScreen();
  if (before !== null && before instanceof ReForgingGuideQuestScreen && reforgingIsTutorial(after)) {
    if (mc.player === null || mc.level === null || mc.getConnection() === null) return;
    reforgingGuideReturn = {
      connection: mc.getConnection(), level: mc.level, player: mc.player,
      book: String(ReForgingGuideQuestScreen.book()), observed: false, reopenAt: -1,
      inventoryTransit: null, inventoryTransitTick: -1
    };
    return;
  }
  var saved = reforgingGuideReturn;
  if (saved === null) return;
  if (!reforgingGuideSameSession(mc, saved)) {
    reforgingGuideReturn = null;
    return;
  }
  // SEMI1.1.24 setPages synchronously creates an InventoryScreen parent before
  // its RecipeScreen. Keep only that exact same-tick intermediate instance.
  if (reforgingIsTutorial(before) && after !== null &&
      after instanceof ReForgingGuideInventoryScreen) {
    saved.inventoryTransit = after;
    saved.inventoryTransitTick = reforgingGuideTicks;
    saved.reopenAt = -1;
    return;
  }
  if (saved.inventoryTransit !== null) {
    var sameTransit = saved.inventoryTransitTick === reforgingGuideTicks &&
      ReForgingGuideObjects.equals(saved.inventoryTransit, before);
    saved.inventoryTransit = null;
    saved.inventoryTransitTick = -1;
    if (sameTransit && (reforgingIsGuideRecipe(after) || reforgingIsTutorial(after))) return;
    reforgingGuideReturn = null;
    return;
  }
  if (reforgingIsTutorial(before) && after === null && saved.observed) {
    saved.reopenAt = reforgingGuideTicks + 2;
    return;
  }
  if ((reforgingIsTutorial(before) || reforgingIsGuideRecipe(before)) &&
      (reforgingIsTutorial(after) || reforgingIsGuideRecipe(after))) return;
  // Menu, another book, unrelated UI, or closing recipes directly ends our scope.
  reforgingGuideReturn = null;
}

function reforgingHandleGuideTick(event) {
  reforgingGuideTicks++;
  var saved = reforgingGuideReturn;
  if (saved === null) return;
  var mc = ReForgingGuideMC.getInstance();
  if (!reforgingGuideSameSession(mc, saved)) {
    reforgingGuideReturn = null;
    return;
  }
  // A real inventory remaining at the next tick is outside a tutorial lookup.
  if (saved.inventoryTransit !== null) {
    reforgingGuideReturn = null;
    return;
  }
  if (reforgingIsTutorial(mc.screen)) {
    saved.observed = true;
    saved.reopenAt = -1;
    return;
  }
  if (reforgingIsGuideRecipe(mc.screen)) {
    saved.reopenAt = -1;
    return;
  }
  if (saved.reopenAt >= 0) {
    if (mc.screen !== null) {
      reforgingGuideReturn = null;
      return;
    }
    if (reforgingGuideTicks < saved.reopenAt) return;
    reforgingGuideReturn = null;
    // Native chapter/selection preferences apply; no private-field reflection.
    ReForgingGuideQuestScreen.open(saved.book, '');
    return;
  }
  if (!reforgingIsGuideRecipe(mc.screen)) reforgingGuideReturn = null;
}

function reforgingHandleGuideClosing(event) {
  var saved = reforgingGuideReturn;
  if (saved !== null && reforgingIsGuideRecipe(event.getScreen())) {
    saved.reopenAt = -1;
    return;
  }
  if (saved === null || !saved.observed || !reforgingIsTutorial(event.getScreen())) return;
  var mc = ReForgingGuideMC.getInstance();
  if (!reforgingGuideSameSession(mc, saved)) {
    reforgingGuideReturn = null;
    return;
  }
  // MC26.1 emits Opening only for a non-null destination. Escape to gameplay
  // therefore requires Closing; the next ticks distinguish pages/recipes/null.
  saved.reopenAt = reforgingGuideTicks + 2;
}

NativeEvents.onEvent(ReForgingGuideOpening, function (event) {
  if (reforgingGuideReturnDisabled) return;
  try {
    reforgingHandleGuideOpening(event);
  } catch (error) {
    reforgingGuideReturnFailed(error);
  }
});

NativeEvents.onEvent(ReForgingGuideTick, function (event) {
  if (reforgingGuideReturnDisabled) return;
  try {
    reforgingHandleGuideTick(event);
  } catch (error) {
    reforgingGuideReturnFailed(error);
  }
});

NativeEvents.onEvent(ReForgingGuideClosing, function (event) {
  if (reforgingGuideReturnDisabled) return;
  try {
    reforgingHandleGuideClosing(event);
  } catch (error) {
    reforgingGuideReturnFailed(error);
  }
});
