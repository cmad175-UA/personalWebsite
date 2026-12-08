// Database page: a grid of factions, then a grid of the chosen faction's unit cards.
// The chosen faction goes in the URL (database.html?faction=The%20Grove%20Union)
// so the browser's back button works and a faction page can be linked to.

function showDatabase() {
    var faction = new URLSearchParams(window.location.search).get("faction");

    if (faction && getFaction(faction)) {
        showFactionUnits(faction);
    } else {
        showFactionGrid();
    }
}

// ---------- Step 1: faction grid ----------

function showFactionGrid() {
    var grid = document.getElementById("factionGrid");
    grid.innerHTML = "";

    FACTIONS.forEach(function (faction) {
        var tile = document.createElement("a");
        tile.className = "factionTile";
        tile.href = "database.html?faction=" + encodeURIComponent(faction.name);

        var icon = document.createElement("img");
        icon.src = faction.icon;
        icon.alt = "";

        var name = document.createElement("h2");
        name.textContent = faction.name;

        var count = document.createElement("p");
        var units = faction.units.length;
        count.textContent = units === 1 ? "1 unit" : units + " units";

        tile.appendChild(icon);
        tile.appendChild(name);
        tile.appendChild(count);

        if (faction.description) {
            var blurb = document.createElement("p");
            blurb.className = "factionBlurb";
            blurb.textContent = faction.description;
            tile.appendChild(blurb);
        }
        grid.appendChild(tile);
    });
}

// ---------- Step 2: one faction's unit cards ----------

function showFactionUnits(factionName) {
    var faction = getFaction(factionName);
    document.getElementById("factionView").hidden = true;
    document.getElementById("unitView").hidden = false;
    document.getElementById("factionTitle").textContent = faction.name;
    document.title = faction.name + " · WarSouls Database";

    var sections = document.getElementById("unitSections");
    sections.innerHTML = "";
    var factionUnits = faction.units;

    // Description, faction rules and faction Studies above the unit cards
    if (faction.description) {
        var intro = document.createElement("p");
        intro.className = "intro";
        intro.textContent = faction.description;
        sections.appendChild(intro);
    }
    if (faction.rules.length > 0 || faction.studies.length > 0) {
        sections.appendChild(buildFactionRules(faction));
    }

    if (factionUnits.length === 0) {
        sections.innerHTML = '<p class="intro">No units for this faction yet.</p>';
        return;
    }

    // One section per unit type (Leader / Trooper / Other), same order as the builder
    Object.values(UnitType).forEach(function (type) {
        var unitsOfType = factionUnits.filter(function (unit) {
            return unit.type === type;
        });
        if (unitsOfType.length === 0) {
            return;
        }

        var header = document.createElement("h2");
        header.className = "typeHeading";
        header.textContent = type;
        sections.appendChild(header);

        var grid = document.createElement("div");
        grid.className = "unitGrid";
        unitsOfType.forEach(function (unit) {
            var card = document.createElement("article");
            card.className = "dbCard";
            // Same card as the builder's stats panel, just not editable (no roster entry)
            card.appendChild(buildUnitDetails(unit, null, null));
            grid.appendChild(card);
        });
        sections.appendChild(grid);
    });
}

// Faction rules and faction Studies, in one parchment box
function buildFactionRules(faction) {
    var box = document.createElement("div");
    box.className = "factionRules";

    if (faction.rules.length > 0) {
        var h = document.createElement("h2");
        h.textContent = "Faction Rules";
        box.appendChild(h);
        var ul = document.createElement("ul");
        faction.rules.forEach(function (rule) {
            var li = document.createElement("li");
            li.textContent = rule;
            ul.appendChild(li);
        });
        box.appendChild(ul);
    }

    faction.studies.forEach(function (study) {
        var h = document.createElement("h2");
        h.textContent = study.name;
        box.appendChild(h);
        study.spells.forEach(function (spell) {
            var p = document.createElement("p");
            p.className = "spell unlocked";
            p.innerHTML = "<b>" + spell.level + ". " + spell.name + "</b> <span class=\"muted\">(" +
                spell.phase + ", " + spell.cast + ")</span> " + spell.effect +
                (spell.overpower ? " <i>Overpower " + spell.overpower + "</i>" : "");
            box.appendChild(p);
        });
    });
    return box;
}
