import { elements, state } from "../state.js";
import { updateStats } from "../ui/stats.js";
import { showToast } from "../ui/toast.js";

export function clearTranscript() {
    elements.transcriptEl.value = "";
    state.finalTranscript = "";
    state.lastFinalKey = "";
    state.lastFinalTime = 0;
    updateStats();
    showToast("Cleared.");
}
