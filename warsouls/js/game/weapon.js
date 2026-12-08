// A weapon on a unit card (rules section 2.3).
//   range:      inches, or 0 for a melee weapon
//   attacks:    dice each model adds to the attack pool
//   initiative: the combat step the weapon strikes in
//   might:      compared with the target's Resolve to wound
//   damage:     damage each wound deals
//   rules:      special rules / effect keywords, e.g. ["Pierce(1)"]
class Weapon {
    constructor(name, range, attacks, initiative, might, damage, rules) {
        this.name = name;
        this.range = range;
        this.attacks = attacks;
        this.initiative = initiative;
        this.might = might;
        this.damage = damage;
        this.rules = rules || [];
    }

    isMelee() {
        return this.range === 0;
    }

    rangeText() {
        return this.isMelee() ? "Melee" : this.range + '"';
    }
}
