// My Lists page: shows saved lists and makes new ones.

function showLists() {
    var grid = document.getElementById("listGrid");
    var empty = document.getElementById("emptyMessage");
    grid.innerHTML = "";

    // Most recently edited first
    var lists = getLists().sort(function (a, b) {
        return b.updated - a.updated;
    });

    empty.style.display = lists.length === 0 ? "block" : "none";

    lists.forEach(function (list) {
        grid.appendChild(createSavedListCard(list));
    });

    fillFactionSelect();
}

function createSavedListCard(list) {
    var card = document.createElement("div");
    card.className = "savedList";

    var icon = document.createElement("img");
    icon.className = "factionIcon";
    var faction = getFaction(list.faction);
    icon.src = faction ? faction.icon : "_WarSoulsAssets/renders/WS_Monogram/WS_Monogram_MossGreenBG_White.png";
    icon.alt = "";

    var info = document.createElement("div");
    info.className = "listInfo";

    var name = document.createElement("h2");
    name.textContent = list.name;

    var faction = document.createElement("p");
    faction.className = "listFaction";
    faction.textContent = list.faction;

    var details = document.createElement("p");
    details.className = "listDetails";
    var unitWord = list.units.length === 1 ? " unit" : " units";
    details.textContent = list.units.length + unitWord + " · edited " + new Date(list.updated).toLocaleDateString();

    info.appendChild(name);
    info.appendChild(faction);
    info.appendChild(details);

    var points = document.createElement("span");
    points.className = "listPoints";
    var limit = list.pointsLimit || 1000;
    points.textContent = list.points + " / " + limit + " pts";
    if (list.points > limit) {
        points.classList.add("overLimit");
    }

    var del = document.createElement("img");
    del.className = "deleteList";
    del.src = "_KenneyAssets/icons/trashcan.png";
    del.alt = "Delete list";
    del.title = "Delete list";

    del.addEventListener("mouseenter", function () {
        del.src = "_KenneyAssets/icons/trashcanOpen.png";
    });
    del.addEventListener("mouseleave", function () {
        del.src = "_KenneyAssets/icons/trashcan.png";
    });
    del.addEventListener("click", function (e) {
        e.stopPropagation(); // don't also open the list
        if (confirm('Delete "' + list.name + '"? This can\'t be undone.')) {
            deleteList(list.id);
            showLists();
        }
    });

    // Clicking anywhere else on the card opens it in the builder
    card.addEventListener("click", function () {
        openInBuilder(list.id);
    });

    card.appendChild(icon);
    card.appendChild(info);
    card.appendChild(points);
    card.appendChild(del);
    return card;
}

function fillFactionSelect() {
    var select = document.getElementById("factionSelect");
    select.innerHTML = "";
    FACTIONS.forEach(function (faction) {
        var option = document.createElement("option");
        option.value = faction.name;
        option.textContent = faction.name;
        select.appendChild(option);
    });
}

function openNewListForm() {
    document.getElementById("newListForm").reset();
    document.getElementById("newListDialog").showModal();
    document.getElementById("listNameInput").focus();
}

function closeNewListForm() {
    document.getElementById("newListDialog").close();
}

function submitNewList(e) {
    e.preventDefault(); // stop the form reloading the page

    var name = document.getElementById("listNameInput").value.trim();
    var faction = document.getElementById("factionSelect").value;
    var limit = parseInt(document.getElementById("limitInput").value) || 1000;

    if (name === "") {
        document.getElementById("listNameInput").focus();
        return;
    }

    var list = createList(name, faction, limit);
    openInBuilder(list.id);
}

// The builder reads the list id from the end of the URL: builder.html?list=123
function openInBuilder(id) {
    window.location.href = "builder.html?list=" + id;
}
