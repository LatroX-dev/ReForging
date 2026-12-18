// ReForging Handbook -> native Ember chapter links. Client-side navigation only.
// Patchouli94 syntax: $(c:/reforgingquests power)Open Power quests$(/c)
// The literal routes below never accept arbitrary commands, book IDs or quest IDs.
var rfGuideQuestMC = Java.loadClass('net.minecraft.client.Minecraft');
var rfGuideQuestScreen = Java.loadClass('dev.tysontheember.embersquesting.client.ui.QuestScreen');
var rfGuideQuestBook = Java.loadClass('vazkii.patchouli.client.book.gui.GuiBook');
var rfGuideQuestCommands = Java.loadClass('net.minecraft.commands.Commands');
var rfGuideQuestRegistration = Java.loadClass('net.neoforged.neoforge.client.event.RegisterClientCommandsEvent');
var rfGuideQuestRoutes = {
    "beyond": "main",
    "core": "main",
    "cosmos": "main",
    "food": "main",
    "hunter_board": "bounties",
    "learn_ae2": "main",
    "learn_ae2_powerhouse": "main",
    "learn_agriculture": "main",
    "learn_agritech_at2": "main",
    "learn_agritech_evolved": "main",
    "learn_apothic": "main",
    "learn_arcadia": "main",
    "learn_bakery": "main",
    "learn_bees": "main",
    "learn_botania": "main",
    "learn_colossal_reactors": "main",
    "learn_croparium": "main",
    "learn_culinary": "main",
    "learn_culinary_brewing": "main",
    "learn_drawers": "main",
    "learn_enderio": "main",
    "learn_energized_power": "main",
    "learn_essence_industry": "main",
    "learn_field_bestiary": "main",
    "learn_fishing": "main",
    "learn_flux": "main",
    "learn_forbidden": "main",
    "learn_ftbic": "main",
    "learn_hextale": "main",
    "learn_hnn": "main",
    "learn_infinity_nexus": "main",
    "learn_integrated_xnet": "main",
    "learn_justdirethings": "main",
    "learn_mekanism": "main",
    "learn_mekanism_2": "main",
    "learn_nature_workshop": "main",
    "learn_nautec": "main",
    "learn_occultism": "main",
    "learn_oritech": "main",
    "learn_powah": "main",
    "learn_productive_flora": "main",
    "learn_rematter": "main",
    "learn_rpg": "main",
    "learn_rs": "main",
    "learn_stellaris": "main",
    "learn_sushi": "main",
    "learn_thaumaturge": "main",
    "learn_utility_world": "main",
    "learn_wildlife_expedition": "main",
    "life": "main",
    "magic": "main",
    "power": "main",
    "projects": "main",
    "shop_companions": "rewards",
    "shop_daily": "rewards",
    "shop_exchange": "rewards",
    "shop_explore": "rewards",
    "shop_food": "rewards",
    "shop_gear": "rewards",
    "shop_logistics": "rewards",
    "shop_magic": "rewards",
    "shop_rpg": "rewards",
    "storage": "main",
    "supply_board": "bounties",
    "welcome": "main"
};
var rfGuideQuestWarned = false;

var rfGuideQuestOpen = function (chapter) {
    try {
        if (!Object.prototype.hasOwnProperty.call(rfGuideQuestRoutes, chapter)) return 0;
        var mc = rfGuideQuestMC.getInstance();
        if (!mc.player || !mc.level || !mc.getConnection()) return 0;
        if (!(mc.screen instanceof rfGuideQuestBook) || String(mc.screen.book.id) !== 'patchouli:reforging_tutorial') return 0;
        rfGuideQuestScreen.open(rfGuideQuestRoutes[chapter], chapter);
        return 1;
    } catch (error) {
        if (!rfGuideQuestWarned) {
            rfGuideQuestWarned = true;
            console.warn('[ReForging] Handbook chapter navigation failed: ' + error);
        }
        return 0;
    }
};

NativeEvents.onEvent(rfGuideQuestRegistration, function (event) {
    var command = rfGuideQuestCommands.literal('reforgingquests').executes(function (context) {
        return rfGuideQuestOpen('welcome');
    });
    Object.keys(rfGuideQuestRoutes).forEach(function (chapter) {
        command.then(rfGuideQuestCommands.literal(chapter).executes(function (context) {
            return rfGuideQuestOpen(chapter);
        }));
    });
    event.getDispatcher().register(command);
});
