export const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export const IS_IOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export const elements = {
    startBtn: document.getElementById("startBtn"),
    stopBtn: document.getElementById("stopBtn"),
    clearBtn: document.getElementById("clearBtn"),
    downloadBtn: document.getElementById("downloadBtn"),
    copyBtn: document.getElementById("copyBtn"),
    langInput: document.getElementById("langInput"),
    transcriptEl: document.getElementById("transcript"),
    stText: document.getElementById("stText"),
    statusDot: document.getElementById("statusDot"),
    heardLine: document.getElementById("heardLine"),
    visualizerCanvas: document.getElementById("visualizer"),
    errorBanner: document.getElementById("errorBanner"),
    errorMessage: document.getElementById("errorMessage"),
    wordCount: document.getElementById("wordCount"),
    charCount: document.getElementById("charCount"),
    toast: document.getElementById("toast")
};

export const state = {
    recognition: null,
    shouldBeRunning: false,
    startInFlight: false,
    restartTimer: null,
    finalTranscript: "",
    lastFinalKey: "",
    lastFinalTime: 0,
    toastTimeout: null,
    waveAnim: null,
    wavePhase: 0
};
