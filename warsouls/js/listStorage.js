// Saving and loading army lists with localStorage.
// Used by both lists.html (My Lists page) and builder.html.
//
// Everything lives under one key as a JSON array of list objects:
// { id, name, faction, pointsLimit, points, updated,
//   units: [{ name, models, wargear: [names], studies: { studyName: level } }] }

var LISTS_KEY = "warsoulsLists";

function getLists() {
    var saved = localStorage.getItem(LISTS_KEY);
    if (saved === null) {
        return [];
    }
    return JSON.parse(saved);
}

function saveLists(lists) {
    localStorage.setItem(LISTS_KEY, JSON.stringify(lists));
}

function getList(id) {
    return getLists().find(function (list) {
        return list.id === id;
    });
}

// Replace the saved copy of a list with this one (matched by id)
function saveList(updatedList) {
    var lists = getLists();
    var i = lists.findIndex(function (list) {
        return list.id === updatedList.id;
    });
    if (i === -1) {
        lists.push(updatedList);
    } else {
        lists[i] = updatedList;
    }
    saveLists(lists);
}

function createList(name, faction, pointsLimit) {
    var list = {
        id: Date.now().toString(),   // the current time works as a simple unique id
        name: name,
        faction: faction,
        pointsLimit: pointsLimit || 1000,
        units: [],
        points: 0,
        updated: Date.now()
    };
    saveList(list);
    return list;
}

function deleteList(id) {
    var lists = getLists().filter(function (list) {
        return list.id !== id;
    });
    saveLists(lists);
}
