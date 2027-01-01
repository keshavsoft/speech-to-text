export function populateGroupDropdown(selectEl, groups) {
    selectEl.replaceChildren();

    const allOption = document.createElement("option");
    allOption.value = "";
    allOption.textContent = "All Groups";
    selectEl.append(allOption);

    for (const group of groups) {
        const option = document.createElement("option");
        option.value = group.code;
        option.textContent = `${group.code} — ${group.title}`;
        selectEl.append(option);
    }
}

export function filterRows(rows, { groupCode = "", query = "" } = {}) {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
        if (groupCode && row.groupCode !== groupCode) {
            return false;
        }
        if (!q) {
            return true;
        }
        return Object.values(row).some((v) => String(v).toLowerCase().includes(q));
    });
}
