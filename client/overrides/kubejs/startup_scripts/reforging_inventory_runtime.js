// A mutable Java counter keeps queued callbacks from older server-script reloads inert.
// The array is not a Number, so Rhino retains its Java methods across script contexts.
// The global reference is assigned only here; server scripts use AtomicLongArray methods.
global.reforgingInventoryMaterialsEpoch = new (Java.loadClass('java.util.concurrent.atomic.AtomicLongArray'))(1);
