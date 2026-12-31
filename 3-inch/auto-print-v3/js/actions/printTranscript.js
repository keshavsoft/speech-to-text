import { elements, state } from "../state.js";

export function printTranscript() {
    const manualInput = document.getElementById("manualInput");
    const isManual = manualInput && !manualInput.classList.contains("hidden");
    const text = isManual ? manualInput.value.trim() : state.lastPrintedText.trim();
    if (!text) return;
    if (isManual) {
        state.lastPrintedText = text;
        if (elements.heardLine) {
            elements.heardLine.textContent = `చివరగా ముద్రించినది: ${text}`;
        }
    }
    if (elements.printArea) {
        elements.printArea.textContent = text;
    }
    window.print();
}
