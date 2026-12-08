// Army builder page.
// Unit data lives in js/game/factions/, spells in studies.js, saving in listStorage.js,
// and the unit card in the stats panel is drawn by unitCardView.js.

// ---------- Roster entries ----------
// Each unit in the roster is an "entry": the unit card plus the choices made for it.
//   { unit: Unit, models: 5, wargear: ["Thorn Banner"], studies: { "Study of Fury": 2 } }

var roster = [];
var selectedEntry = null;   // roster entry shown in the stats panel (null = none, or a unit from the left)
var draggedIndex = null;    // roster position of the card being dragged

function newEntry(unit) {
    return { unit: unit, models: unit.minModels, wargear: [], studies: {} };
}

// ---------- Left panel: units you can take ----------

function createTypeHeader(type) {
    var header = document.createElement("h2");
    header.className = "typeHeader";
    header.textContent = type;
    return header;
}

function loadUnits() {
    var unitRepoCol = document.getElementById("unitRepo");
    unitRepoCol.innerHTML = "";
    var factionUnits = unitsForFaction(currentList.faction);

    // One section per unit type, in the order they're listed in UnitType
    Object.values(UnitType).forEach(function (type) {
        var unitsOfType = factionUnits.filter(function (unit) {
            return unit.type === type;
        });
        if (unitsOfType.length === 0) {
            return;
        }
        unitRepoCol.appendChild(createTypeHeader(type));
        unitsOfType.forEach(function (unit) {
            unitRepoCol.appendChild(createUnitCard(unit));
        });
    });
}

function createUnitCard(unit) {
    var card = document.createElement("div");
    card.className = "unitCard";

    var icon = document.createElement('img');
    icon.src = "_WarSoulsAssets/renders/WS_Monogram/WS_Monogram_MossGreenBG_White.png";
    icon.width = 50;
    icon.height = 50;

    var name = document.createElement("h3");
    name.textContent = unit.name;
    var size = document.createElement("small");
    size.textContent = modelRangeText(unit);
    name.appendChild(size);

    var cost = document.createElement("span");
    cost.className = "unitCost";
    cost.textContent = unit.cost + " pts";

    var addImg = document.createElement('img');
    addImg.src = "_KenneyAssets/icons/plus.png";
    addImg.title = "Add to list";

    card.appendChild(icon);
    card.appendChild(name);
    card.appendChild(cost);
    card.appendChild(addImg);

    addImg.addEventListener("click", function (e) {
        e.stopPropagation();
        addToRoster(unit);
    });

    card.addEventListener("click", function () {
        selectedEntry = null;
        renderRoster();          // clears the highlight on roster cards
        showUnitStats(unit, null);
    });

    return card;
}

// ---------- Middle panel: the roster ----------

function createListCard(entry, index) {
    var unit = entry.unit;
    var card = document.createElement("div");
    card.className = "listCard";
    if (entry === selectedEntry) {
        card.classList.add("selected");
    }

    var icon = document.createElement('img');
    icon.src = "_WarSoulsAssets/renders/WS_Monogram/WS_Monogram_MossGreenBG_White.png";
    icon.width = 50;
    icon.height = 50;

    var name = document.createElement("h3");
    name.textContent = unit.name;
    var details = document.createElement("small");
    var extras = [entry.models === 1 ? "1 model" : entry.models + " models"];
    if (entry.wargear.length > 0) extras.push(entry.wargear.join(", "));
    details.textContent = extras.join(" · ");
    name.appendChild(details);

    var cost = document.createElement("span");
    cost.className = "unitCost";
    cost.textContent = entryCost(entry) + " pts";

    var del = document.createElement("img");
    del.src = "_KenneyAssets/icons/trashcan.png";
    del.title = "Remove from list";

    del.addEventListener('click', function (e) {
        e.stopPropagation();
        if (roster[index] === selectedEntry) {
            selectedEntry = null;
            showHint();
        }
        roster.splice(index, 1);
        renderRoster();
    });

    del.addEventListener('mouseenter', function () {
        del.src = "_KenneyAssets/icons/trashcanOpen.png";
    });

    del.addEventListener('mouseleave', function () {
        del.src = "_KenneyAssets/icons/trashcan.png";
    });

    // Clicking a roster card shows its stats and lets you edit its choices
    card.addEventListener('click', function () {
        selectedEntry = entry;
        renderRoster();
        showUnitStats(unit, entry);
    });

    // Drag and drop to reorder within the same unit type.
    // Images are draggable on their own by default, so turn that off
    // so grabbing the icon or trash can drags the whole card.
    card.draggable = true;
    icon.draggable = false;
    del.draggable = false;

    card.addEventListener('dragstart', function (e) {
        draggedIndex = index;
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", index); // Firefox needs data set to start a drag
        card.classList.add("dragging");
    });

    card.addEventListener('dragend', function () {
        draggedIndex = null;
        card.classList.remove("dragging");
    });

    card.addEventListener('dragover', function (e) {
        // Only allow a drop onto a different card of the same type
        if (draggedIndex === null || draggedIndex === index) return;
        if (roster[draggedIndex].unit.type !== unit.type) return;
        e.preventDefault(); // this is what tells the browser a drop is allowed here
        card.classList.add("dragOver");
    });

    card.addEventListener('dragleave', function () {
        card.classList.remove("dragOver");
    });

    card.addEventListener('drop', function (e) {
        e.preventDefault();
        card.classList.remove("dragOver");
        moveRosterUnit(draggedIndex, index);
    });

    card.appendChild(icon);
    card.appendChild(name);
    card.appendChild(cost);
    card.appendChild(del);

    return card;
}

// Move a unit from one spot in the roster to another. Dragging down
// places it after the card you drop on; dragging up places it before.
function moveRosterUnit(from, to) {
    if (from === null || from === to) return;
    var moved = roster.splice(from, 1)[0];
    roster.splice(to, 0, moved);
    renderRoster();
}

function addToRoster(unit) {
    var entry = newEntry(unit);
    roster.push(entry);
    selectedEntry = entry;          // show the new unit so its options can be set straight away
    renderRoster();
    showUnitStats(unit, entry);
}

function renderRoster() {
    var rosterList = document.getElementById("rosterList");
    rosterList.innerHTML = "";
    var total = 0;

    // Group the roster by unit type. A type's header only shows
    // once the roster has at least one unit of that type.
    Object.values(UnitType).forEach(function (type) {
        var hasType = roster.some(function (entry) {
            return entry.unit.type === type;
        });
        if (!hasType) {
            return;
        }

        rosterList.appendChild(createTypeHeader(type));

        // i is the unit's position in the roster array, so the
        // trash can still removes the right unit
        roster.forEach(function (entry, i) {
            if (entry.unit.type === type) {
                rosterList.appendChild(createListCard(entry, i));
                total += entryCost(entry);
            }
        });
    });

    var limit = currentList.pointsLimit;
    var totalEl = document.getElementById("totalPts");
    totalEl.textContent = total + " / " + limit + " pts";
    totalEl.classList.toggle("overLimit", total > limit);

    renderArmyChecks(total);
    saveCurrentList(total);
}

// ---------- Army checks (rules section 3) ----------

function getArmyProblems(total) {
    var checks = [];
    var limit = currentList.pointsLimit;

    checks.push({
        ok: total <= limit,
        text: total <= limit ? "Within the " + limit + " point limit" : "Over the points limit by " + (total - limit) + " pts"
    });

    var characters = roster.filter(function (entry) {
        return entry.unit.isCharacter();
    }).length;
    checks.push({
        ok: characters >= 1,
        text: characters >= 1 ? "Has a Character" : "Needs at least 1 Character"
    });

    // Count copies of each unit by name
    var counts = {};
    roster.forEach(function (entry) {
        counts[entry.unit.name] = (counts[entry.unit.name] || 0) + 1;
    });
    var tooMany = [];
    var uniqueBroken = [];
    Object.keys(counts).forEach(function (name) {
        var unit = findUnit(name);
        if (counts[name] > 3) tooMany.push(name + " (" + counts[name] + ")");
        if (unit.unique && counts[name] > 1) uniqueBroken.push(name);
    });
    checks.push({
        ok: tooMany.length === 0,
        text: tooMany.length === 0 ? "No more than 3 copies of any unit" : "More than 3 copies: " + tooMany.join(", ")
    });
    if (uniqueBroken.length > 0) {
        checks.push({ ok: false, text: "Unique units taken more than once: " + uniqueBroken.join(", ") });
    }

    var wrongFaction = roster.filter(function (entry) {
        return entry.unit.faction !== currentList.faction;
    });
    if (wrongFaction.length > 0) {
        checks.push({ ok: false, text: "Units from another faction: " + wrongFaction.map(function (e) { return e.unit.name; }).join(", ") });
    }

    var badSpells = roster.filter(function (entry) {
        return studyPointsUsed(entry) > entry.unit.soulmancer;
    });
    if (badSpells.length > 0) {
        checks.push({ ok: false, text: "Too many Study points on: " + badSpells.map(function (e) { return e.unit.name; }).join(", ") });
    }

    return checks;
}

function renderArmyChecks(total) {
    var list = document.getElementById("armyChecks");
    list.innerHTML = "";
    getArmyProblems(total).forEach(function (check) {
        var li = document.createElement("li");
        li.className = check.ok ? "ok" : "problem";
        li.textContent = (check.ok ? "✓ " : "✗ ") + check.text;
        list.appendChild(li);
    });
}

// ---------- Right panel: unit stats and options ----------

function showHint() {
    document.getElementById('desc').innerHTML = '<p class="hint">Click a unit to see its stats.</p>';
}

// entry is the roster entry being edited, or null when looking at a unit in the left panel
function showUnitStats(unit, entry) {
    var desc = document.getElementById('desc');
    desc.innerHTML = "";
    desc.appendChild(buildUnitDetails(unit, entry, entryChanged));

    if (!entry) {
        var tip = document.createElement("p");
        tip.className = "hint small";
        tip.textContent = "Add this unit to your list to pick its size, wargear and spells.";
        desc.appendChild(tip);
    }
}

// Re-draw everything after a choice changes in the stats panel
function entryChanged(entry) {
    renderRoster();
    showUnitStats(entry.unit, entry);
}

// ---------- Saving to My Lists (see listStorage.js) ----------

var currentList = null; // the saved list this page is editing

// Called on page load. Reads ?list=<id> from the URL, then rebuilds the
// roster from the entries saved in that list.
function loadCurrentList() {
    var id = new URLSearchParams(window.location.search).get("list");
    currentList = id ? getList(id) : null;

    // No list picked (or it was deleted): go back to My Lists
    if (!currentList) {
        window.location.href = "lists.html";
        return;
    }

    // Lists made before the points limit existed get the standard 1,000
    if (!currentList.pointsLimit) {
        currentList.pointsLimit = 1000;
    }

    document.getElementById("listName").textContent = currentList.name;
    document.getElementById("listFaction").textContent = currentList.faction;
    document.title = currentList.name + " · WarSouls Builder";

    var limitInput = document.getElementById("pointsLimit");
    limitInput.value = currentList.pointsLimit;
    limitInput.addEventListener("change", function () {
        var value = parseInt(limitInput.value);
        if (value > 0) {
            currentList.pointsLimit = value;
        }
        limitInput.value = currentList.pointsLimit;
        renderRoster();
    });

    loadUnits();

    // Turn the saved entries back into roster entries.
    // Older lists saved just the unit name, so handle plain strings too.
    roster = [];
    currentList.units.forEach(function (saved) {
        if (typeof saved === "string") {
            saved = { name: saved };
        }
        // Look up by id; lists saved before ids existed only have the name
        var unit = findUnit(saved.id || saved.name);
        if (!unit) {
            return; // unit was removed from the game
        }
        var entry = newEntry(unit);
        entry.models = Math.min(Math.max(saved.models || unit.minModels, unit.minModels), unit.maxModels);
        entry.wargear = saved.wargear || [];
        entry.studies = saved.studies || {};
        roster.push(entry);
    });
    renderRoster();
}

// Called every time the roster changes (add, delete, reorder, size, wargear, spells)
function saveCurrentList(total) {
    if (!currentList) {
        return;
    }
    var entries = roster.map(function (entry) {
        return { id: entry.unit.id, name: entry.unit.name, models: entry.models, wargear: entry.wargear, studies: entry.studies };
    });
    // Compare with what's in storage. Nothing changed (e.g. the page just loaded),
    // so don't touch the "edited" date
    var stored = getList(currentList.id);
    var changed = JSON.stringify(entries) !== JSON.stringify(stored.units) ||
        total !== stored.points ||
        currentList.pointsLimit !== stored.pointsLimit;
    if (!changed) {
        return;
    }
    currentList.units = entries;
    currentList.points = total;
    currentList.updated = Date.now();

    saveList(currentList);
}
