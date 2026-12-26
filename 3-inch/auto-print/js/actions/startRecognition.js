import { DEFAULT_LANG, IS_IOS, SpeechRecognition, elements, state } from "../state.js";
import { clearError, showError } from "../ui/error.js";
import { resetControls, setStatus } from "../ui/status.js";
import { updateStats } from "../ui/stats.js";
import { startWave, stopWave } from "../wave/index.js";
import { stopSession } from "./stopRecognition.js";

export function isSupported() {
    return Boolean(SpeechRecognition) && !IS_IOS;
}

function currentLang() {
    return DEFAULT_LANG;
}

async function primeMicrophone() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
}

export async function startRecognition() {
    if (state.startInFlight || state.shouldBeRunning) return;
    clearError();

    if (!window.isSecureContext) {
        showError("Open this page in Chrome over HTTPS. The microphone is blocked on this address.");
        return;
    }
    if (!isSupported()) {
        showError(
            IS_IOS
                ? "Speech recognition is not supported on iPhone/iPad. Use Chrome on Android or Chrome/Edge on a computer."
                : "Speech recognition is not supported in this browser. Use Chrome or Edge."
        );
        return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showError("Microphone access is unavailable in this browser.");
        return;
    }

    state.startInFlight = true;
    elements.startBtn.disabled = true;
    setStatus("Requesting microphone…", "idle");

    try {
        await primeMicrophone();
    } catch (e) {
        state.startInFlight = false;
        elements.startBtn.disabled = false;
        if (e && (e.name === "NotAllowedError" || e.name === "PermissionDeniedError")) {
            showError("Microphone permission denied. Allow the mic in site settings, then try again.");
        } else if (e && e.name === "NotFoundError") {
            showError("No microphone found on this device.");
        } else {
            showError("Could not access the microphone: " + (e?.message || e));
        }
        setStatus("Ready", "idle");
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = currentLang();
    recognition.interimResults = true;
    recognition.continuous = true;
    state.recognition = recognition;

    recognition.onstart = () => {
        state.shouldBeRunning = true;
        state.startInFlight = false;
        elements.startBtn.disabled = true;
        elements.stopBtn.disabled = false;
        setStatus("Listening", "listening");
        startWave();
        clearError();
    };

    recognition.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            const text = res[0].transcript;
            if (res.isFinal) {
                const trimmed = text.trim();
                const key = trimmed.toLowerCase().replace(/\s+/g, " ");
                const now = Date.now();
                if (!key || (key === state.lastFinalKey && now - state.lastFinalTime < 1500)) continue;
                state.lastFinalKey = key;
                state.lastFinalTime = now;
                elements.heardLine.textContent = "Printed: " + trimmed;
                const printArea = document.getElementById("printArea");
                if (printArea) {
                    printArea.textContent = trimmed;
                }
                state.finalTranscript = "";
                elements.transcriptEl.value = "";
                setStatus("Printing…", "listening");
                window.print();
                setTimeout(() => {
                    if (state.shouldBeRunning) setStatus("Listening for next…", "listening");
                }, 400);
            } else {
                interim += text;
            }
        }
        elements.transcriptEl.value = state.finalTranscript + interim;
        elements.transcriptEl.scrollTop = elements.transcriptEl.scrollHeight;
        updateStats();
        if (interim.trim()) setStatus("Listening", "listening");
    };

    recognition.onerror = (event) => {
        console.warn("Speech recognition error:", event.error);
        switch (event.error) {
            case "not-allowed":
            case "service-not-allowed":
                state.shouldBeRunning = false;
                showError("Microphone or speech service was blocked. Allow microphone access in site settings, then start again.");
                stopSession();
                break;
            case "audio-capture":
                state.shouldBeRunning = false;
                showError("No microphone could be captured. Check that a mic is connected and allowed in site settings.");
                stopSession();
                break;
            case "network":
                showError("Speech recognition needs an internet connection — Chrome sends audio to Google's speech service.");
                break;
            case "no-speech":
                setStatus("Listening (no speech)", "listening");
                break;
            case "aborted":
                break;
            case "language-not-supported":
                state.shouldBeRunning = false;
                showError(`Language "${currentLang()}" is not supported by the speech service. Try en-IN or hi-IN.`);
                stopSession();
                break;
            default:
                showError("Speech recognition error: " + event.error);
                state.shouldBeRunning = false;
                stopSession();
        }
    };

    recognition.onend = () => {
        stopWave();
        if (state.shouldBeRunning) {
            state.restartTimer = setTimeout(() => {
                if (!state.shouldBeRunning || !state.recognition) return;
                try {
                    state.recognition.start();
                } catch (e) {
                    if (e && e.name === "InvalidStateError") return;
                    console.error("Recognition restart failed:", e);
                    state.shouldBeRunning = false;
                    stopSession();
                }
            }, 300);
        } else {
            state.recognition = null;
            resetControls();
            setStatus("Ready", "idle");
            elements.heardLine.textContent = "Heard: —";
        }
    };

    try {
        recognition.start();
        setStatus("Connecting…", "idle");
    } catch (e) {
        state.startInFlight = false;
        elements.startBtn.disabled = false;
        if (e && e.name === "InvalidStateError") return;
        showError("Could not start speech recognition: " + (e?.message || e));
        state.shouldBeRunning = false;
        stopSession();
    }
}
