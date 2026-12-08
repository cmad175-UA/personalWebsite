// ===== The Grove Union =====
// Made from _template.js. See that file for what every field means.
// First-pass stats: everything here is up for balancing after playtesting.
//
// Weapon(name, range, attacks, initiative, might, damage, rules)   range 0 = melee

registerFaction({
    id: "grove-union",
    name: "The Grove Union",
    icon: "_WarSoulsAssets/renders/WS_Monogram/WS_Monogram_MossGreenBG_White.png",
    description: "",            // TODO: one or two sentences for the Database page
    rules: [],                  // TODO: faction rules, e.g. how destroyed units come back (rules section 11)
    studies: [],                // TODO: the Grove Union's own Study (3 spells)

    units: [
        // Leader: a skilled fighter with a short-range poison spray
        new Unit({
            id: "grove-bloomed-petal-bound",
            name: "Bloomed Petal Bound",
            type: UnitType.LEADER,
            keywords: [Keyword.INFANTRY, Keyword.CHARACTER],
            minModels: 1, maxModels: 1,
            cost: 60,
            move: 6, skill: 4, shoot: 4, armour: 5, resolve: 4, health: 5,
            weapons: [
                new Weapon("Vyper Thorn Claw", 0, 3, 2, 4, 1),
                new Weapon("Poison Bloom", 6, 4, 3, 3, 1)
            ]
        }),

        // Fast, hard-hitting troopers with light armour
        new Unit({
            id: "grove-petal-bound-claws",
            name: "Petal Bound with Claws",
            type: UnitType.TROOPER,
            keywords: [Keyword.INFANTRY],
            minModels: 5, maxModels: 10,
            cost: 90, costPerExtraModel: 18,
            move: 6, skill: 3, shoot: 6, armour: 5, resolve: 3, health: 1,
            weapons: [
                new Weapon("Paired Beast Tooth Claws", 0, 4, 2, 3, 1)
            ]
        }),

        // Same troopers traded for armour: fewer attacks, slower, but tougher
        new Unit({
            id: "grove-petal-bound-shield-claw",
            name: "Petal Bound with Shield and Claw",
            type: UnitType.TROOPER,
            keywords: [Keyword.INFANTRY],
            minModels: 5, maxModels: 10,
            cost: 90, costPerExtraModel: 18,
            move: 6, skill: 3, shoot: 6, armour: 4, resolve: 3, health: 1,
            weapons: [
                new Weapon("Beast Tooth Claw", 0, 3, 3, 3, 1)
            ]
        }),

        // Slow, heavily armoured living trees that strike first and hit very hard
        new Unit({
            id: "grove-iron-bark-ents",
            name: "Iron Bark Ents",
            type: UnitType.OTHER,
            keywords: [Keyword.MONSTER],
            minModels: 1, maxModels: 3,
            cost: 120, costPerExtraModel: 110,
            move: 4, skill: 3, shoot: 6, armour: 2, resolve: 6, health: 5,
            weapons: [
                new Weapon("Crushing Slams", 0, 2, 4, 6, 3)
            ]
        })
    ]
});
