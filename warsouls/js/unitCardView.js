// Drawing unit cards. Shared by the builder (stats panel) and the database page.
// Needs unit.js, weapon.js, unitType.js and studies.js loaded first.

// ---------- Roster entry maths ----------
// A roster entry is a unit plus the choices made for it in a list:
//   { unit: Unit, models: 5, wargear: ["Thorn Banner"], studies: { "Study of Fury": 2 } }

function entryCost(entry) {
    var unit = entry.unit;
    var cost = unit.cost + (entry.models - unit.minModels) * unit.costPerExtraModel;
    unit.wargear.forEach(function (gear) {
        if (entry.wargear.includes(gear.name)) {
            cost += gear.cost;
        }
    });
    return cost;
}

// Study points this entry has spent (a Study at level 2 costs 2 points)
function studyPointsUsed(entry) {
    var used = 0;
    Object.values(entry.studies).forEach(function (level) {
        used += level;
    });
    return used;
}

function modelRangeText(unit) {
    if (unit.minModels === unit.maxModels) {
        return unit.minModels === 1 ? "1 model" : unit.minModels + " models";
    }
    return unit.minModels + "–" + unit.maxModels + " models";
}

// ---------- The unit card ----------

// Builds a full unit card: name, keywords, points, unit size, stats, weapons,
// abilities, wargear and spells.
//   entry:    a roster entry to show and edit, or null to just show the unit card
//   onChange: called with the entry after the player changes one of its choices
function buildUnitDetails(unit, entry, onChange) {
    var desc = document.createElement("div");
    desc.className = "unitDetails";

    var title = document.createElement("h2");
    title.textContent = unit.name;
    desc.appendChild(title);

    // Keyword tags: Infantry, Character, Soulmancer(2), Unique...
    var tags = document.createElement("div");
    tags.className = "keywordTags";
    unit.allKeywords().forEach(function (k) {
        var tag = document.createElement("span");
        tag.textContent = k;
        tags.appendChild(tag);
    });
    desc.appendChild(tags);

    var cost = document.createElement("p");
    cost.className = "unitCost";
    cost.textContent = (entry ? entryCost(entry) : unit.cost) + " pts";
    desc.appendChild(cost);

    desc.appendChild(buildUnitSize(unit, entry, onChange));

    // Unit stats
    var headers = ["Move", "Skill", "Shoot", "Armour", "Resolve", "Health"];
    var values = [unit.move + '"', unit.skill, unit.shoot + "+", unit.armour + "+", unit.resolve, unit.health];
    if (unit.soulmancer > 0) {
        headers.push("Soul");
        values.push(unit.soul);
    }
    desc.appendChild(buildTable(headers, [values]));

    // Weapons
    addHeading(desc, "Weapons");
    var rows = unit.weapons.map(function (w) {
        return [w.name, w.rangeText(), w.attacks, w.initiative, w.might, w.damage, w.rules.join(", ") || "–"];
    });
    desc.appendChild(buildTable(["Weapon", "Range", "A", "Init", "Might", "Dmg", "Rules"], rows));

    if (unit.abilities.length > 0) {
        addHeading(desc, "Abilities");
        var ul = document.createElement("ul");
        ul.className = "abilityList";
        unit.abilities.forEach(function (ability) {
            var li = document.createElement("li");
            li.textContent = ability;
            ul.appendChild(li);
        });
        desc.appendChild(ul);
    }

    addHeading(desc, "Wargear");
    desc.appendChild(buildWargear(unit, entry, onChange));

    if (unit.soulmancer > 0) {
        addHeading(desc, "Spells");
        desc.appendChild(buildSpells(unit, entry, onChange));
    }

    return desc;
}

function addHeading(parent, text) {
    var h = document.createElement("h3");
    h.textContent = text;
    parent.appendChild(h);
}

function buildUnitSize(unit, entry, onChange) {
    var row = document.createElement("div");
    row.className = "unitSize";

    var label = document.createElement("span");
    label.textContent = "Unit size: ";
    row.appendChild(label);

    // Fixed size, or just viewing: plain text
    if (!entry || unit.minModels === unit.maxModels) {
        var text = document.createElement("b");
        text.textContent = entry ? modelRangeText(unit) : modelRangeText(unit);
        row.appendChild(text);
        if (unit.costPerExtraModel > 0 && unit.minModels !== unit.maxModels) {
            var extra = document.createElement("span");
            extra.className = "muted";
            extra.textContent = " (+" + unit.costPerExtraModel + " pts per extra model)";
            row.appendChild(extra);
        }
        return row;
    }

    // In the roster: - [count] + stepper, kept between min and max
    var minus = document.createElement("button");
    minus.textContent = "−";
    minus.disabled = entry.models <= unit.minModels;
    minus.addEventListener("click", function () {
        entry.models--;
        onChange(entry);
    });

    var count = document.createElement("b");
    count.className = "modelCount";
    count.textContent = entry.models;

    var plus = document.createElement("button");
    plus.textContent = "+";
    plus.disabled = entry.models >= unit.maxModels;
    plus.addEventListener("click", function () {
        entry.models++;
        onChange(entry);
    });

    var range = document.createElement("span");
    range.className = "muted";
    range.textContent = " models (" + unit.minModels + "–" + unit.maxModels + ", +" + unit.costPerExtraModel + " pts each extra)";

    row.appendChild(minus);
    row.appendChild(count);
    row.appendChild(plus);
    row.appendChild(range);
    return row;
}

function buildWargear(unit, entry, onChange) {
    var box = document.createElement("div");
    box.className = "wargearList";

    if (unit.wargear.length === 0) {
        box.innerHTML = '<p class="muted">No wargear options.</p>';
        return box;
    }

    // Just viewing the card: list the options and their costs
    if (!entry) {
        var ul = document.createElement("ul");
        unit.wargear.forEach(function (gear) {
            var li = document.createElement("li");
            li.textContent = gear.name + " (+" + gear.cost + " pts)";
            ul.appendChild(li);
        });
        box.appendChild(ul);
        return box;
    }

    unit.wargear.forEach(function (gear) {
        var label = document.createElement("label");
        var check = document.createElement("input");
        check.type = "checkbox";
        check.checked = entry.wargear.includes(gear.name);
        check.addEventListener("change", function () {
            if (check.checked) {
                entry.wargear.push(gear.name);
            } else {
                entry.wargear = entry.wargear.filter(function (n) {
                    return n !== gear.name;
                });
            }
            onChange(entry);
        });
        label.appendChild(check);
        label.appendChild(document.createTextNode(" " + gear.name + " (+" + gear.cost + " pts)"));
        box.appendChild(label);
    });
    return box;
}

// Soulmancer(x): spend x points across Studies; each point unlocks the next level
function buildSpells(unit, entry, onChange) {
    var box = document.createElement("div");
    box.className = "spellList";

    var used = entry ? studyPointsUsed(entry) : 0;
    var points = document.createElement("p");
    points.className = "studyPoints";
    points.textContent = entry
        ? "Study points: " + used + " / " + unit.soulmancer
        : "Soulmancer(" + unit.soulmancer + "): " + unit.soulmancer + " Study points to spend";
    box.appendChild(points);

    studiesForFaction(unit.faction).forEach(function (study) {
        var level = entry ? (entry.studies[study.name] || 0) : 0;

        var studyBox = document.createElement("div");
        studyBox.className = "study";

        var head = document.createElement("div");
        head.className = "studyHead";
        var name = document.createElement("b");
        name.textContent = study.name;
        head.appendChild(name);

        if (entry) {
            // Level picker: only levels the remaining points can afford are enabled
            var select = document.createElement("select");
            for (var lv = 0; lv <= study.spells.length; lv++) {
                var option = document.createElement("option");
                option.value = lv;
                option.textContent = lv === 0 ? "Not taken" : "Level " + lv;
                option.disabled = used - level + lv > unit.soulmancer;
                option.selected = lv === level;
                select.appendChild(option);
            }
            select.addEventListener("change", function () {
                var newLevel = parseInt(select.value);
                if (newLevel === 0) {
                    delete entry.studies[study.name];
                } else {
                    entry.studies[study.name] = newLevel;
                }
                onChange(entry);
            });
            head.appendChild(select);
        }
        studyBox.appendChild(head);

        study.spells.forEach(function (spell) {
            var p = document.createElement("p");
            var unlocked = spell.level <= level;
            p.className = "spell" + (unlocked ? " unlocked" : "");
            p.innerHTML = "<b>" + spell.level + ". " + spell.name + "</b> <span class=\"muted\">(" +
                spell.phase + ", " + spell.cast + ")</span> " + spell.effect +
                (spell.overpower ? " <i>Overpower " + spell.overpower + "</i>" : "");
            studyBox.appendChild(p);
        });
        box.appendChild(studyBox);
    });
    return box;
}

function buildTable(headers, rows) {
    var table = document.createElement("table");
    table.className = "statTable";

    var headRow = document.createElement("tr");
    headers.forEach(function (h) {
        var th = document.createElement("th");
        th.textContent = h;
        headRow.appendChild(th);
    });
    table.appendChild(headRow);

    rows.forEach(function (row) {
        var tr = document.createElement("tr");
        row.forEach(function (value) {
            var td = document.createElement("td");
            td.textContent = (value === null || value === undefined) ? "—" : value;
            tr.appendChild(td);
        });
        table.appendChild(tr);
    });

    return table;
}
