// Honor Forbidden & Arcanus's `blocks.stella_arcanum.explode = false` config cleanly.
// In Forbidden & Arcanus 2.8.0 (MC 26.1.2), StellaArcanumBlock#playerDestroy checks
// STELLA_ARCANUM_BLOCK_DAMAGE and STELLA_ARCANUM_EXPLOSION_RADIUS but never checks
// STELLA_ARCANUM_EXPLODE, causing a non-block-damaging explosion (and player knockback/damage)
// even when `explode = false`. This script cancels only the explosion triggered on the same
// tick at the exact block position of a just-broken Stella Arcanum while explode == false.
// Use var/function syntax for KubeJS 8 Rhino compatibility.
var pendingStellaExplosions = {};

function getCurrentTick(level) {
  var srv = level.getServer();
  return srv !== null ? Number(srv.getTickCount()) : 0;
}

function isStellaExplosionDisabled() {
  try {
    var BlockConfig = Java.loadClass('com.stal111.forbidden_arcanus.core.config.BlockConfig');
    return String(BlockConfig.STELLA_ARCANUM_EXPLODE.get()) === 'false';
  } catch (err) {
    return true;
  }
}

BlockEvents.broken('forbidden_arcanus:stella_arcanum', function (event) {
  if (!Platform.isLoaded('forbidden_arcanus')) return;
  if (!isStellaExplosionDisabled()) return;
  try {
    var block = event.getBlock();
    var level = event.getLevel();
    if (block === null || level === null) return;
    var now = getCurrentTick(level);
    var key = String(block.getDimension()) + '|' + block.getX() + ',' + block.getY() + ',' + block.getZ();
    pendingStellaExplosions[key] = now;
    // Prune stale entries (>20 ticks old)
    for (var k in pendingStellaExplosions) {
      if (Object.prototype.hasOwnProperty.call(pendingStellaExplosions, k) && now - pendingStellaExplosions[k] > 20) {
        delete pendingStellaExplosions[k];
      }
    }
  } catch (err) {
    console.error('[ReForging StellaArcanum] Failed to track broken block: ' + err);
  }
});

LevelEvents.beforeExplosion(function (event) {
  if (!Platform.isLoaded('forbidden_arcanus')) return;
  var shouldCancel = false;
  try {
    if (event.getExploder() !== null) return;
    var block = event.getBlock();
    var level = event.getLevel();
    if (block === null || level === null) return;
    var key = String(block.getDimension()) + '|' + block.getX() + ',' + block.getY() + ',' + block.getZ();
    if (!Object.prototype.hasOwnProperty.call(pendingStellaExplosions, key)) return;
    var recordedTick = pendingStellaExplosions[key];
    delete pendingStellaExplosions[key];
    var now = getCurrentTick(level);
    if (now - recordedTick <= 1 && isStellaExplosionDisabled()) {
      shouldCancel = true;
    }
  } catch (err) {
    console.error('[ReForging StellaArcanum] Failed to evaluate explosion: ' + err);
  }
  if (shouldCancel) {
    // Call outside try/catch because KubeJS 8 event.cancel() throws EventExit as control flow.
    event.cancel();
  }
});
