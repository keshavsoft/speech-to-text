export const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export const DEFAULT_LANG = "te-IN";

export const IS_IOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export const elements = {
    startBtn: document.getElementById("startBtn"),
    stopBtn: document.getElementById("stopBtn"),
    printBtn: document.getElementById("printBtn"),
    displayText: document.getElementById("displayText"),
    liveLabel: document.getElementById("liveLabel"),
    stText: document.getElementById("stText"),
    statusDot: document.getElementById("statusDot"),
    heardLine: document.getElementById("heardLine"),
    visualizerCanvas: document.getElementById("visualizer"),
    errorBanner: document.getElementById("errorBanner"),
    errorMessage: document.getElementById("errorMessage"),
    printArea: document.getElementById("printArea")
};

export const state = {
    recognition: null,
    shouldBeRunning: false,
    userStopped: false,
    startInFlight: false,
    restartTimer: null,
    retryTimer: null,
    retryDelayMs: 1000,
    lastPrintedText: "",
    lastFinalKey: "",
    lastFinalTime: 0,
    waveAnim: null,
    wavePhase: 0
};
