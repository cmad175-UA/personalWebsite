// Generic spell Studies (rules section 8) that every faction can use.
// Each Study has 3 levels with one spell each; points unlock levels in order.
// A faction's own Studies go in its faction file (js/game/factions/).
var STUDIES = [
    {
        name: "Study of Fury",
        faction: null,
        spells: [
            { level: 1, name: "Quickened Stride", phase: "Movement", cast: "2/3+", effect: "A friendly unit within 12\" gets Improve Move(3) until the end of the phase." },
            { level: 2, name: "Battle Fervour", phase: "Combat", cast: "3/4+", effect: "A friendly unit within 12\" gets Improve Attacks(3) until the end of the phase.", overpower: "5: it also gets Deadly(2)." },
            { level: 3, name: "Soulrend", phase: "Combat", cast: "4/4+", effect: "A visible enemy unit within 18\" gets Worsen Resolve(2) and Worsen Armour(1) until the end of the round.", overpower: "6: that unit also takes 3 damage." }
        ]
    },
    {
        name: "Study of Warding",
        faction: null,
        spells: [
            { level: 1, name: "Veil of Mist", phase: "Movement", cast: "2/3+", effect: "A friendly unit within 12\" gets Shielded(2) until the end of the round." },
            { level: 2, name: "Soul Bulwark", phase: "Combat", cast: "3/4+", effect: "A friendly unit within 12\" gets Ward(2) and Tough(1) until the end of the phase.", overpower: "5: it also gets Ignore Damage(2)." },
            { level: 3, name: "Mend the Fallen", phase: "End of Round", cast: "4/4+", effect: "Return D3 destroyed models to a friendly unit within 12\".", overpower: "6: return D6 models instead." }
        ]
    }
];

// Studies a unit from this faction can pick from: the generic ones + its own faction's
function studiesForFaction(factionName) {
    var faction = getFaction(factionName);
    return STUDIES.concat(faction ? faction.studies : []);
}
