import { syncFinalFromTextarea, updateStats } from "../ui/stats.js";

export function onTranscriptInput() {
    updateStats();
    syncFinalFromTextarea();
}
