// Rules page: a sidebar of sections and subsections, showing one section at a time.

function setUpRules() {
    buildSidebar();
    window.addEventListener("hashchange", showFromHash);
    showFromHash();
}

// ---------- Sidebar ----------

function buildSidebar() {
    var list = document.getElementById("sectionList");

    document.querySelectorAll(".ruleSection").forEach(function (section) {
        var li = document.createElement("li");
        li.className = "sectionItem";
        li.dataset.section = section.id;

        // Row: section link + dropdown arrow
        var row = document.createElement("div");
        row.className = "sectionRow";

        var link = document.createElement("a");
        link.className = "sectionLink";
        link.href = "#" + section.id;
        link.textContent = section.querySelector("h2").textContent;
        row.appendChild(link);

        var subheadings = section.querySelectorAll("h3");
        var subList = document.createElement("ul");
        subList.className = "subList";

        if (subheadings.length > 0) {
            var toggle = document.createElement("button");
            toggle.className = "toggle";
            toggle.title = "Show subsections";
            toggle.setAttribute("aria-expanded", "false");
            toggle.textContent = "▸";
            toggle.addEventListener("click", function () {
                setExpanded(li, toggle.getAttribute("aria-expanded") !== "true");
            });
            row.appendChild(toggle);

            subheadings.forEach(function (h3) {
                var subLi = document.createElement("li");
                var subLink = document.createElement("a");
                subLink.className = "subLink";
                subLink.href = "#" + h3.id;
                subLink.textContent = h3.textContent;
                subLi.appendChild(subLink);
                subList.appendChild(subLi);
            });
        }

        li.appendChild(row);
        li.appendChild(subList);
        list.appendChild(li);

        addPrevNext(section);
    });
}

// Open or close a section's subsection dropdown
function setExpanded(li, open) {
    li.classList.toggle("expanded", open);
    var toggle = li.querySelector(".toggle");
    if (toggle) {
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }
}

// "← Previous" / "Next →" buttons at the bottom of each section
function addPrevNext(section) {
    var nav = document.createElement("div");
    nav.className = "prevNext";

    var prev = section.previousElementSibling;
    var next = section.nextElementSibling;

    if (prev && prev.classList.contains("ruleSection")) {
        nav.appendChild(makeLink("← " + prev.querySelector("h2").textContent, "#" + prev.id));
    } else {
        nav.appendChild(document.createElement("span")); // keeps "Next" on the right
    }
    if (next && next.classList.contains("ruleSection")) {
        nav.appendChild(makeLink(next.querySelector("h2").textContent + " →", "#" + next.id));
    }
    section.appendChild(nav);
}

function makeLink(text, href) {
    var a = document.createElement("a");
    a.href = href;
    a.textContent = text;
    return a;
}

// ---------- Showing a section ----------

function showFromHash() {
    var id = window.location.hash.slice(1);
    var target = id ? document.getElementById(id) : null;

    // Nothing picked (or a bad link): start on the Introduction
    if (!target || !target.closest(".ruleSection")) {
        target = document.querySelector(".ruleSection");
    }
    var section = target.closest(".ruleSection");

    // Show only this section
    document.querySelectorAll(".ruleSection").forEach(function (s) {
        s.hidden = s !== section;
    });

    // Highlight it in the sidebar, open its dropdown and close the others
    // (only when moving to a different section, so jumping between subsections
    // doesn't close a dropdown the player just opened)
    var changedSection = !document.querySelector('.sectionItem.current[data-section="' + section.id + '"]');
    document.querySelectorAll(".sectionItem").forEach(function (li) {
        var isCurrent = li.dataset.section === section.id;
        li.classList.toggle("current", isCurrent);
        if (changedSection) {
            setExpanded(li, isCurrent);
        }
    });
    document.querySelectorAll(".subLink").forEach(function (a) {
        a.classList.toggle("current", a.getAttribute("href") === "#" + target.id && target !== section);
    });

    document.title = section.querySelector("h2").textContent + " · WarSouls Rules";

    // Section: go to the top of the page. Subsection: scroll down to it.
    if (target === section) {
        window.scrollTo(0, 0);
    } else {
        target.scrollIntoView();
        target.classList.remove("flash");
        void target.offsetWidth;          // restart the highlight animation
        target.classList.add("flash");
    }
}
