import { elements } from "../state.js";

export function showError(message) {
    elements.errorMessage.textContent = message;
    elements.errorBanner.classList.remove("hidden");
}

export function clearError() {
    elements.errorMessage.textContent = "";
    elements.errorBanner.classList.add("hidden");
}
