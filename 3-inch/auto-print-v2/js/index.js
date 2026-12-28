import bindings from "./bindings.json" with { type: "json" };
import ACTIONS from "./actions.js";
import { IS_IOS, elements } from "./state.js";
import { showError } from "./ui/error.js";
import { resizeCanvas } from "./wave/index.js";
import {
    handleDeviceChange,
    handleOffline,
    handleOnline,
    isSupported,
    startRecognition
} from "./actions/startRecognition.js";

function init() {
    window.ks.domPrimitive.bindings.bindEvents("app-card", bindings, ACTIONS);

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    setTimeout(resizeCanvas, 100);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
        navigator.mediaDevices.addEventListener("devicechange", handleDeviceChange);
    }

    if (!window.isSecureContext) {
        showError("ఈ పేజీని సురక్షిత చిరునామాలో తెరవండి. మైక్ అనుమతి నిలిపివేయబడింది.");
        elements.startBtn.disabled = true;
        return;
    }
    if (!isSupported()) {
        showError(
            IS_IOS
                ? "ఈ పరికరంలో మాటల గుర్తింపు అందుబాటులో లేదు."
                : "ఈ బ్రౌజర్‌లో మాటల గుర్తింపు అందుబాటులో లేదు."
        );
        elements.startBtn.disabled = true;
        return;
    }

    startRecognition();
}

init();
