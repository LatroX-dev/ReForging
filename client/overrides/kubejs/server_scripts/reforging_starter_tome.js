// Replaces every previous starter-Tome delivery. No inventory cleanup or confiscation.
// KubeJS 8 ItemWrapper JS-map branch requires item (vanilla recipe JSON still uses id).
// Native Patchouli external book: patchouli_books/reforging_tutorial/book.json.
// Use var/function syntax because the installed Rhino rejected const in the old callback.
PlayerEvents.loggedIn(function(reforgingTutorialEvent) {
  var reforgingTutorialPlayer = reforgingTutorialEvent.player;
  var reforgingTutorialMarker = 'reforging_tutorial_v1_delivered';
  if (reforgingTutorialPlayer.persistentData.contains(reforgingTutorialMarker)) return;
  try {
    var reforgingTutorialStack = Item.of({item:'patchouli:guide_book',count:1,
      components:{'patchouli:book':'patchouli:reforging_tutorial'}});
    if (reforgingTutorialStack.isEmpty()) throw new Error('Pack tutorial decoded to an empty stack');
    reforgingTutorialPlayer.give(reforgingTutorialStack);
    reforgingTutorialPlayer.persistentData.putBoolean(reforgingTutorialMarker,true);
    console.info('[ReForging tutorial] Delivered one standalone pack tutorial.');
  } catch (reforgingTutorialError) {
    console.error('[ReForging tutorial] Delivery failed; marker not saved: '+reforgingTutorialError);
  }
});
