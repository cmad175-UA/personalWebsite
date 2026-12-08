// A unit card (rules section 2.3 and the "Notes for the Army Builder").
// Built from one object so each field is labelled where the unit is written,
// e.g. new Unit({ name: "...", cost: 90, ... }). Anything left out uses the default below.
class Unit {
    constructor(data) {
        // Identity
        this.id = data.id;                          // permanent id, e.g. "grove-iron-bark-ents" (lists save this)
        this.name = data.name;
        this.faction = data.faction;                // set automatically by registerFaction()
        this.type = data.type;                      // roster section: UnitType.LEADER / TROOPER / OTHER
        this.keywords = data.keywords || [Keyword.INFANTRY];
        this.unique = data.unique || false;
        this.soulmancer = data.soulmancer || 0;     // x in Soulmancer(x): Study points. 0 = not a Soulmancer
        this.cavalry = data.cavalry || 0;           // x in Improve Attacks(x) after charging, for Cavalry

        // Unit size and points
        this.minModels = data.minModels || 1;
        this.maxModels = data.maxModels || this.minModels;
        this.cost = data.cost;                      // cost of the unit at its minimum size
        this.costPerExtraModel = data.costPerExtraModel || 0;

        // Unit stats
        this.move = data.move;
        this.skill = data.skill;
        this.shoot = data.shoot;                    // roll needed to hit with ranged attacks, e.g. 4 means 4+
        this.armour = data.armour;                  // defence roll needed, e.g. 5 means 5+
        this.resolve = data.resolve;
        this.health = data.health;
        this.soul = data.soul || 0;                 // Soulmancers only

        this.weapons = data.weapons || [];
        this.wargear = data.wargear || [];          // [{ name: "Thorn Banner", cost: 10 }]
        this.abilities = data.abilities || [];      // ["Name: effect written with effect keywords"]
    }

    isCharacter() {
        return this.keywords.includes(Keyword.CHARACTER);
    }

    // Keywords as they're printed on the card, including Soulmancer(x) and Unique
    allKeywords() {
        var list = this.keywords.map(function (k) {
            return k;
        });
        if (this.cavalry > 0) {
            var i = list.indexOf(Keyword.CAVALRY);
            if (i !== -1) list[i] = "Cavalry(" + this.cavalry + ")";
        }
        if (this.soulmancer > 0) list.push("Soulmancer(" + this.soulmancer + ")");
        if (this.unique) list.push("Unique");
        return list;
    }
}
