import { state } from "../state.js";

export function updateStats() {
    // Minimal UI: counters removed.
}

export function syncFinalFromTextarea() {
    const el = document.getElementById("transcript");
    const text = el ? el.value.trim() : "";
    state.finalTranscript = text ? text + "\n" : "";
}
