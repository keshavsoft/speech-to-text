import { elements, state } from "../state.js";

export function updateStats() {
    const text = elements.transcriptEl.value.trim();
    elements.wordCount.textContent = text ? text.split(/\s+/).length : 0;
    elements.charCount.textContent = elements.transcriptEl.value.length;
}

export function syncFinalFromTextarea() {
    const text = elements.transcriptEl.value.trim();
    state.finalTranscript = text ? text + " " : "";
}
