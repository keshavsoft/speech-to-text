import { elements, state } from "../state.js";

export function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.remove("hidden");
    if (state.toastTimeout) clearTimeout(state.toastTimeout);
    state.toastTimeout = setTimeout(() => elements.toast.classList.add("hidden"), 2500);
}
