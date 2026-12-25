import { elements } from "../state.js";
import { showToast } from "../ui/toast.js";

export function copyTranscript() {
    const text = elements.transcriptEl.value.trim();
    if (!text) {
        showToast("Nothing to copy!");
        return;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
            .writeText(text)
            .then(() => showToast("Copied to clipboard!"))
            .catch(() => showToast("Copy failed — select the text manually."));
    } else {
        elements.transcriptEl.select();
        try {
            document.execCommand("copy");
            showToast("Copied to clipboard!");
        } catch {
            showToast("Unable to copy.");
        }
    }
}
