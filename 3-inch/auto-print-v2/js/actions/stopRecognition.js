import { elements, state } from "../state.js";
import { stopWave } from "../wave/index.js";
import { resetControls, setStatus } from "../ui/status.js";

export function clearTimers() {
    if (state.restartTimer) {
        clearTimeout(state.restartTimer);
        state.restartTimer = null;
    }
    if (state.retryTimer) {
        clearTimeout(state.retryTimer);
        state.retryTimer = null;
    }
}

export function stopSession() {
    state.shouldBeRunning = false;
    state.startInFlight = false;
    clearTimers();
    stopWave();
    state.recognition = null;
    resetControls();
    setStatus("సిద్ధం", "idle");
    if (elements.liveLabel) {
        elements.liveLabel.textContent = "ప్రారంభించు నొక్కి మాట్లాడండి";
    }
}

export function stopRecognition() {
    state.userStopped = true;
    state.shouldBeRunning = false;
    clearTimers();
    if (state.recognition) {
        try {
            state.recognition.stop();
        } catch {
            // ignore
        }
    }
    stopSession();
}
