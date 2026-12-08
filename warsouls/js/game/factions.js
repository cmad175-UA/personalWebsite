// The faction registry.
//
// Each faction lives in its own file in js/game/factions/ and adds itself here
// with registerFaction({...}). To add a faction:
//   1. Copy js/game/factions/_template.js and rename it (e.g. scrapKingdom.js)
//   2. Fill it in
//   3. Add its file name to FACTION_FILES below
// Every page that needs faction data loads this file, so that's the only list to update.

var FACTION_FILES = [
    "groveUnion"
];

var FACTIONS = [];   // filled in by registerFaction(), in the order of FACTION_FILES
var unitRepo = [];   // every unit from every faction

// Load each faction file. async = false keeps them in order, and the page's
// onload waits until they've all finished, so the data is ready by then.
FACTION_FILES.forEach(function (file) {
    var script = document.createElement("script");
    script.src = "js/game/factions/" + file + ".js?v=7";
    script.async = false;
    document.head.appendChild(script);
});

// Called once at the bottom of each faction file
function registerFaction(faction) {
    faction.icon = faction.icon || "_WarSoulsAssets/renders/WS_Monogram/WS_Monogram_MossGreenBG_White.png";
    faction.description = faction.description || "";
    faction.rules = faction.rules || [];
    faction.studies = faction.studies || [];
    faction.units = faction.units || [];

    faction.studies.forEach(function (study) {
        study.faction = faction.name;
    });

    faction.units.forEach(function (unit) {
        unit.faction = faction.name;
        // Catch copy-paste mistakes early: ids must be unique across every faction
        if (!unit.id) {
            console.warn(faction.name + ': "' + unit.name + '" has no id');
        } else if (findUnit(unit.id)) {
            console.warn('Two units share the id "' + unit.id + '"');
        }
        unitRepo.push(unit);
    });

    FACTIONS.push(faction);
}

// Look up a faction by its name (lists save the faction's name)
function getFaction(name) {
    return FACTIONS.find(function (faction) {
        return faction.name === name;
    });
}

function unitsForFaction(factionName) {
    return unitRepo.filter(function (unit) {
        return unit.faction === factionName;
    });
}

// Find a unit by its id. Lists saved before units had ids used the unit's
// name instead, so fall back to the name for those.
function findUnit(idOrName) {
    return unitRepo.find(function (unit) {
        return unit.id === idOrName;
    }) || unitRepo.find(function (unit) {
        return unit.name === idOrName;
    });
}
