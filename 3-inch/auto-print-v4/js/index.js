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
import { stopRecognition } from "./actions/stopRecognition.js";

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

    const modeAutoBtn = document.getElementById("modeAutoBtn");
    const modeManualBtn = document.getElementById("modeManualBtn");
    const manualInput = document.getElementById("manualInput");
    const liveLabel = document.getElementById("liveLabel");
    const displayText = document.getElementById("displayText");
    const visualizerWrap = document.querySelector(".visualizer-wrap");

    function setMode(manual) {
        modeAutoBtn.classList.toggle("active", !manual);
        modeManualBtn.classList.toggle("active", manual);
        manualInput.classList.toggle("hidden", !manual);
        liveLabel.classList.toggle("hidden", manual);
        displayText.classList.toggle("hidden", manual);
        if (visualizerWrap) visualizerWrap.classList.toggle("hidden", manual);
        elements.startBtn.classList.toggle("hidden", manual);
        elements.stopBtn.classList.toggle("hidden", manual);

        if (manual) {
            stopRecognition();
            elements.printBtn.disabled = !manualInput.value.trim();
            manualInput.focus();
        } else {
            elements.printBtn.disabled = !elements.printBtn.dataset.hasPrinted;
            startRecognition();
        }
    }

    modeAutoBtn.addEventListener("click", () => setMode(false));
    modeManualBtn.addEventListener("click", () => setMode(true));
    manualInput.addEventListener("input", () => {
        if (!manualInput.classList.contains("hidden")) {
            elements.printBtn.disabled = !manualInput.value.trim();
        }
    });

    startRecognition();
}

init();
