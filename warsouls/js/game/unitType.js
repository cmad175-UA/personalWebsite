// Enum of roster sections. Object.freeze stops the values from being changed.
// The order here is the order the headers appear on the page.
const UnitType = Object.freeze({
    LEADER: "Leader",
    TROOPER: "Trooper",
    OTHER: "Other"
});

// Unit keywords from the rules (section 2.4).
// Soulmancer is written as Soulmancer(x) on cards, so it's handled by the
// unit's "soulmancer" number instead of this list.
const Keyword = Object.freeze({
    INFANTRY: "Infantry",
    CAVALRY: "Cavalry",
    MONSTER: "Monster",
    WAR_MACHINE: "War Machine",
    CHARACTER: "Character"
});
