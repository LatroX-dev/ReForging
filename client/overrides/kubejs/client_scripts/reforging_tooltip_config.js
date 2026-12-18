// Client-only helper command `/reforgingtooltips` so OmniWheel Settings » Tooltips can open
// Tooltip Overhaul's live configuration screen directly without synthetic keybind mismatch.
var rfTooltipMC = Java.loadClass('net.minecraft.client.Minecraft');
var rfTooltipCommands = Java.loadClass('net.minecraft.commands.Commands');
var rfTooltipCmdEvent = Java.loadClass('net.neoforged.neoforge.client.event.RegisterClientCommandsEvent');
var rfTooltipWarned = false;

NativeEvents.onEvent(rfTooltipCmdEvent, function (event) {
    event.getDispatcher().register(
        rfTooltipCommands.literal('reforgingtooltips').executes(function () {
            try {
                var mc = rfTooltipMC.getInstance();
                if (!mc || !mc.player || !mc.level) return 0;
                var ScreenCls = Java.loadClass('dev.xylonity.tooltipoverhaul.client.screen.config.TooltipOverhaulConfigScreen');
                var ConfigCls = Java.loadClass('dev.xylonity.tooltipoverhaul.config.TooltipsConfig');
                mc.execute(function () {
                    try {
                        mc.setScreen(new ScreenCls(null, ConfigCls));
                    } catch (innerErr) {
                        if (!rfTooltipWarned) {
                            rfTooltipWarned = true;
                            console.warn('[ReForging] Failed to open Tooltip Overhaul config screen: ' + innerErr);
                        }
                    }
                });
                return 1;
            } catch (error) {
                if (!rfTooltipWarned) {
                    rfTooltipWarned = true;
                    console.warn('[ReForging] Tooltip Overhaul config command unavailable: ' + error);
                }
                return 0;
            }
        })
    );
});
