import { elements } from "../state.js";
import { showToast } from "../ui/toast.js";

export function downloadTranscript() {
    const text = elements.transcriptEl.value.trim();
    if (!text) {
        showToast("Transcript is empty!");
        return;
    }

    try {
        const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        const d = new Date();
        const pad = (n) => String(n).padStart(2, "0");
        a.download = `transcript_${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}.txt`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 100);
        showToast("Saved as file!");
    } catch (e) {
        console.error("Save failed:", e);
        showToast("Failed to save file.");
    }
}
