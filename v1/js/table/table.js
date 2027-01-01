import { Table } from "../../json-to-dom-table.min.js";

export function createTouchGridTable({ data, raka, targetContainerId }) {
    const table = new Table({ data, raka });
    table.render({
        targetContainerId,
        type: "simple"
    });
    return table;
}
