export async function loadTouchGridData(url = "./touch-grid.json") {
    const res = await fetch(url);
    if (!res.ok) {
        throw new Error(`Failed to load ${url}: ${res.status}`);
    }
    return res.json();
}

export function flattenGroupsToRows(data) {
    const rows = [];
    for (const group of data.groups || []) {
        const combined = [...(group.items || []), ...(group.extras || [])];
        for (const item of combined) {
            rows.push({
                id: item.id,
                groupCode: group.code,
                groupTitle: group.title,
                tab: group.tab,
                label: item.label,
                sub: item.sub,
                kind: item.kind
            });
        }
    }
    return rows;
}
