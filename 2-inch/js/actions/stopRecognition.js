import { elements, state } from "../state.js";
import { stopWave } from "../wave/index.js";
import { resetControls, setStatus } from "../ui/status.js";

export function stopSession() {
    state.shouldBeRunning = false;
    if (state.restartTimer) {
        clearTimeout(state.restartTimer);
        state.restartTimer = null;
    }
    stopWave();
    state.recognition = null;
    resetControls();
    setStatus("Ready", "idle");
    elements.heardLine.textContent = "Heard: —";
}

export function stopRecognition() {
    state.shouldBeRunning = false;
    if (state.restartTimer) {
        clearTimeout(state.restartTimer);
        state.restartTimer = null;
    }
    if (state.recognition) {
        try {
            state.recognition.stop();
        } catch {
            // ignore
        }
    }
    stopSession();
}
