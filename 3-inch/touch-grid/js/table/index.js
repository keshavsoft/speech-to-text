import { loadTouchGridData, flattenGroupsToRows } from "./data.js";
import { touchGridRaka } from "./schema.js";
import { populateGroupDropdown, filterRows } from "./filter.js";
import { createTouchGridTable } from "./table.js";

const summaryEl = document.getElementById("summary");
const groupSelectEl = document.getElementById("groupSelect");
const searchInputEl = document.getElementById("searchInput");

let allGroups = [];
let allRows = [];
let table = null;

function applyFilters() {
    if (!table) return;
    const groupCode = groupSelectEl.value;
    const query = searchInputEl.value;
    const filtered = filterRows(allRows, { groupCode, query });

    table.repaintBody({ data: filtered });

    if (groupCode) {
        const group = allGroups.find((g) => g.code === groupCode);
        const title = group ? `${group.code} — ${group.title}` : groupCode;
        summaryEl.textContent = `${title} · ${filtered.length} items`;
    } else {
        summaryEl.textContent = `${allGroups.length} groups · ${filtered.length} items (from touch-grid.json)`;
    }
}

async function init() {
    const data = await loadTouchGridData("./touch-grid.json");
    allGroups = data.groups || [];
    allRows = flattenGroupsToRows(data);

    populateGroupDropdown(groupSelectEl, allGroups);

    table = createTouchGridTable({
        data: allRows,
        raka: touchGridRaka,
        targetContainerId: "tableTarget"
    });

    applyFilters();
}

groupSelectEl.addEventListener("change", applyFilters);
searchInputEl.addEventListener("input", applyFilters);

init();
