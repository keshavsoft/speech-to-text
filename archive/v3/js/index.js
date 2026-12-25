import bindings from "./bindings.json" with { type: "json" };
import ACTIONS from "./actions.js";
import { IS_IOS, elements } from "./state.js";
import { showError } from "./ui/error.js";
import { updateStats } from "./ui/stats.js";
import { resizeCanvas } from "./wave/index.js";
import { isSupported } from "./actions/startRecognition.js";

function init() {
    window.ks.domPrimitive.bindings.bindEvents("app-card", bindings, ACTIONS);

    updateStats();
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    setTimeout(resizeCanvas, 100);

    if (!window.isSecureContext) {
        showError("Open this page in Chrome over HTTPS. The microphone is blocked on this address.");
        elements.startBtn.disabled = true;
        return;
    }
    if (!isSupported()) {
        showError(
            IS_IOS
                ? "Speech recognition is not supported on iPhone/iPad. Use Chrome on Android or Chrome/Edge on a computer."
                : "Speech recognition is not supported in this browser. Use Chrome or Edge."
        );
        elements.startBtn.disabled = true;
    }
}

init();
