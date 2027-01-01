import { DEFAULT_LANG, IS_IOS, SpeechRecognition, elements, state } from "../state.js";
import { clearError, showError } from "../ui/error.js";
import { setStatus } from "../ui/status.js";
import { startWave, stopWave } from "../wave/index.js";
import { clearTimers } from "./stopRecognition.js";

export function isSupported() {
    return Boolean(SpeechRecognition) && !IS_IOS;
}

function setDisplay(text, mode) {
    if (!elements.displayText) return;
    elements.displayText.textContent = text;
    elements.displayText.className = "display-text " + mode;
}

function setLiveLabel(text) {
    if (elements.liveLabel) {
        elements.liveLabel.textContent = text;
    }
}

export function scheduleAutoReconnect(delayMs, reasonText) {
    if (state.userStopped) return;
    if (state.retryTimer) return;

    const wait = typeof delayMs === "number" ? delayMs : state.retryDelayMs;
    if (reasonText) {
        showError(reasonText);
    }
    state.retryTimer = setTimeout(() => {
        state.retryTimer = null;
        if (state.userStopped) return;
        startRecognition({ auto: true });
    }, wait);

    if (typeof delayMs !== "number") {
        state.retryDelayMs = Math.min(state.retryDelayMs * 1.5, 5000);
    }
}

export function handleOffline() {
    if (state.userStopped) return;
    state.shouldBeRunning = false;
    state.startInFlight = false;
    clearTimers();
    stopWave();
    if (state.recognition) {
        try {
            state.recognition.stop();
        } catch {
            // ignore
        }
        state.recognition = null;
    }
    elements.startBtn.disabled = false;
    elements.stopBtn.disabled = true;
    setStatus("ఇంటర్నెట్ లేదు", "warning");
    setLiveLabel("ఆన్‌లైన్ రాగానే స్వయంచాలకంగా మొదలవుతుంది…");
    showError("ఇంటర్నెట్ కనెక్షన్ నిలిచిపోయింది. తిరిగి రాగానే ఆటోమేటిక్‌గా మళ్ళీ వింటుంది.");
}

export function handleOnline() {
    if (state.userStopped) return;
    state.retryDelayMs = 1000;
    clearTimers();
    clearError();
    setStatus("మళ్ళీ కలుపుతోంది…", "warning");
    setLiveLabel("అనుసంధానిస్తోంది…");
    scheduleAutoReconnect(600);
}

export function handleDeviceChange() {
    if (state.userStopped) return;
    state.retryDelayMs = 1000;
    if (state.shouldBeRunning && state.recognition) {
        return;
    }
    clearTimers();
    setStatus("మైక్ తనిఖీ చేస్తోంది…", "warning");
    setLiveLabel("కొత్త మైక్ కనుగొనబడింది — ప్రారంభిస్తోంది…");
    scheduleAutoReconnect(1000);
}

async function primeMicrophone() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
}

export async function startRecognition(opts = {}) {
    const isAuto = Boolean(opts && opts.auto);
    if (!isAuto) {
        state.userStopped = false;
        state.retryDelayMs = 1000;
    }
    if (state.userStopped || state.startInFlight || state.shouldBeRunning) return;

    clearTimers();

    if (!navigator.onLine) {
        handleOffline();
        return;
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
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showError("ఈ బ్రౌజర్‌లో మైక్ సదుపాయం లేదు.");
        elements.startBtn.disabled = true;
        return;
    }

    state.startInFlight = true;
    elements.startBtn.disabled = true;
    setStatus("మైక్ తనిఖీ…", "warning");
    setLiveLabel("మైక్ అనుసంధానిస్తోంది…");

    try {
        await primeMicrophone();
    } catch (e) {
        state.startInFlight = false;
        elements.startBtn.disabled = false;
        elements.stopBtn.disabled = true;
        if (e && (e.name === "NotAllowedError" || e.name === "PermissionDeniedError")) {
            showError("మైక్ అనుమతి నిరాకరించబడింది. సైట్ సెట్టింగ్స్‌లో అనుమతించి మళ్ళీ ప్రారంభించండి.");
            setStatus("అనుమతి కావాలి", "error");
            return;
        }
        setStatus("మైక్ లేదు", "warning");
        setLiveLabel("మైక్ కలపగానే స్వయంచాలకంగా మొదలవుతుంది…");
        scheduleAutoReconnect(
            undefined,
            "మైక్ అందుబాటులో లేదు. మైక్ కనెక్ట్ కాగానే స్వయంచాలకంగా మళ్ళీ ప్రారంభమవుతుంది."
        );
        return;
    }

    if (state.userStopped || !navigator.onLine) {
        state.startInFlight = false;
        if (!navigator.onLine) handleOffline();
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = DEFAULT_LANG;
    recognition.interimResults = true;
    recognition.continuous = true;
    state.recognition = recognition;

    recognition.onstart = () => {
        state.shouldBeRunning = true;
        state.startInFlight = false;
        state.retryDelayMs = 1000;
        elements.startBtn.disabled = true;
        elements.stopBtn.disabled = false;
        setStatus("వింటోంది", "listening");
        setLiveLabel("మాట్లాడండి…");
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
                state.lastPrintedText = trimmed;
                elements.printBtn.disabled = false;
                setDisplay(trimmed, "printed");
                setLiveLabel("ముద్రించబడింది ✓");
                elements.heardLine.textContent = "చివరగా ముద్రించినది: " + trimmed;
                if (elements.printArea) {
                    elements.printArea.textContent = trimmed;
                }
                setStatus("ముద్రిస్తోంది…", "printing");
                window.print();
                setTimeout(() => {
                    if (state.shouldBeRunning && !state.userStopped) {
                        setStatus("వింటోంది", "listening");
                        setLiveLabel("తదుపరి మాట చెప్పండి…");
                    }
                }, 450);
            } else {
                interim += text;
            }
        }
        if (interim.trim()) {
            setDisplay(interim.trim(), "interim");
            setLiveLabel("వింటోంది…");
            setStatus("వింటోంది", "listening");
        }
    };

    recognition.onerror = (event) => {
        if (state.userStopped) return;
        switch (event.error) {
            case "not-allowed":
            case "service-not-allowed":
                state.shouldBeRunning = false;
                state.startInFlight = false;
                showError("మైక్ అనుమతి నిలిపివేయబడింది. దయచేసి మైక్ అనుమతి ఇవ్వండి.");
                setStatus("అనుమతి కావాలి", "error");
                elements.startBtn.disabled = false;
                elements.stopBtn.disabled = true;
                break;
            case "audio-capture":
                state.shouldBeRunning = false;
                state.startInFlight = false;
                stopWave();
                state.recognition = null;
                elements.startBtn.disabled = false;
                elements.stopBtn.disabled = true;
                setStatus("మైక్ లేదు", "warning");
                setLiveLabel("మైక్ కలపగానే స్వయంచాలకంగా మొదలవుతుంది…");
                scheduleAutoReconnect(
                    undefined,
                    "మైక్ డిస్‌కనెక్ట్ అయింది. మళ్ళీ కనెక్ట్ కాగానే స్వయంచాలకంగా వింటుంది."
                );
                break;
            case "network":
                state.shouldBeRunning = false;
                state.startInFlight = false;
                stopWave();
                state.recognition = null;
                elements.startBtn.disabled = false;
                elements.stopBtn.disabled = true;
                setStatus("నెట్‌వర్క్ సమస్య", "warning");
                setLiveLabel("ఇంటర్నెట్ తిరిగి రాగానే మొదలవుతుంది…");
                scheduleAutoReconnect(
                    undefined,
                    "ఇంటర్నెట్ సమస్య — ఆటోమేటిక్‌గా మళ్ళీ ప్రయత్నిస్తోంది."
                );
                break;
            case "no-speech":
                setStatus("వింటోంది", "listening");
                break;
            case "aborted":
                break;
            default:
                state.shouldBeRunning = false;
                state.startInFlight = false;
                stopWave();
                state.recognition = null;
                elements.startBtn.disabled = false;
                elements.stopBtn.disabled = true;
                setStatus("మళ్ళీ ప్రయత్నిస్తోంది…", "warning");
                scheduleAutoReconnect(undefined, "మళ్ళీ అనుసంధానిస్తోంది…");
        }
    };

    recognition.onend = () => {
        stopWave();
        state.recognition = null;
        if (state.userStopped) {
            state.shouldBeRunning = false;
            elements.startBtn.disabled = false;
            elements.stopBtn.disabled = true;
            setStatus("సిద్ధం", "idle");
            return;
        }
        if (state.shouldBeRunning && navigator.onLine) {
            state.shouldBeRunning = false;
            state.restartTimer = setTimeout(() => {
                state.restartTimer = null;
                if (!state.userStopped) startRecognition({ auto: true });
            }, 350);
        }
    };

    try {
        recognition.start();
        setStatus("అనుసంధానిస్తోంది…", "warning");
    } catch (e) {
        state.startInFlight = false;
        state.recognition = null;
        if (e && e.name === "InvalidStateError") return;
        scheduleAutoReconnect(undefined, "మళ్ళీ ప్రారంభించేందుకు ప్రయత్నిస్తోంది…");
    }
}
