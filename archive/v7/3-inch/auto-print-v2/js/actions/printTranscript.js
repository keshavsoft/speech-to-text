import { elements, state } from "../state.js";

export function printTranscript() {
    const text = state.lastPrintedText.trim();
    if (!text) return;
    if (elements.printArea) {
        elements.printArea.textContent = text;
    }
    window.print();
}
