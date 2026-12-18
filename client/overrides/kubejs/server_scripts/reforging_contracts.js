// Player-only shortcuts to the native bounty cards.
var ReForgingBounties = Java.loadClass('dev.tysontheember.embersquesting.server.Bounties');

function openReForgingBoard(ctx, board) {
  var player = ctx.source.player;
  if (player === null) return 0;
  ReForgingBounties.open(player, board);
  return 1;
}

ServerEvents.commandRegistry(function(event) {
  var commands = event.commands;
  event.register(commands.literal('reforgingcontracts')
    .executes(function(ctx) {
      return openReForgingBoard(ctx, 'supply_board');
    })
    .then(commands.literal('hunter').executes(function(ctx) {
      return openReForgingBoard(ctx, 'hunter_board');
    })));
});
