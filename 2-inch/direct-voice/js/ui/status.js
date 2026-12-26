import { elements } from "../state.js";

export function setStatus(text, type = "idle") {
    elements.stText.textContent = text;
    elements.stText.className = type;
    elements.statusDot.className = "status-dot " + type;
}

export function resetControls() {
    elements.startBtn.disabled = false;
    elements.stopBtn.disabled = true;
}
