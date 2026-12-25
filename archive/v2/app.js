// Speech to Text — browser Web Speech API.
// Vanilla JS. No frameworks, no backend.

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// Elements
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const clearBtn = document.getElementById('clearBtn');
const downloadBtn = document.getElementById('downloadBtn');
const copyBtn = document.getElementById('copyBtn');
const langInput = document.getElementById('langInput');
const transcriptEl = document.getElementById('transcript');
const stText = document.getElementById('stText');
const statusDot = document.getElementById('statusDot');
const heardLine = document.getElementById('heardLine');
const visualizerCanvas = document.getElementById('visualizer');
const errorBanner = document.getElementById('errorBanner');
const errorMessage = document.getElementById('errorMessage');

// State
let recognition = null;
let shouldBeRunning = false;
let startInFlight = false;
let restartTimer = null;
let finalTranscript = '';
let lastFinalKey = '';
let lastFinalTime = 0;
let toastTimeout = null;
let waveAnim = null;
let wavePhase = 0;

// ---------- Toast / Error / Status ----------
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.remove('hidden');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.add('hidden'), 2500);
}

function showError(message) {
    errorMessage.textContent = message;
    errorBanner.classList.remove('hidden');
}
function clearError() {
    errorMessage.textContent = '';
    errorBanner.classList.add('hidden');
}

function setStatus(text, type = 'idle') {
    stText.textContent = text;
    stText.className = type;
    statusDot.className = 'status-dot ' + type;
}

// ---------- Stats ----------
function updateStats() {
    const text = transcriptEl.value.trim();
    document.getElementById('wordCount').textContent = text ? text.split(/\s+/).length : 0;
    document.getElementById('charCount').textContent = transcriptEl.value.length;
}
transcriptEl.addEventListener('input', updateStats);

function syncFinalFromTextarea() {
    const text = transcriptEl.value.trim();
    finalTranscript = text ? text + ' ' : '';
}

// ---------- Speech recognition ----------
function isSupported() {
    return !!SpeechRecognition && !IS_IOS;
}

function currentLang() {
    // Accept codes like "en-IN", "hi-in", "en in" — normalize whitespace/case.
    const v = langInput.value.trim().replace(/\s+/g, '').replace(/-([a-z]{2,})$/i, (m, r) => '-' + r.toUpperCase());
    return v || 'en-US';
}

// Ask for mic permission inside the user gesture, then release the stream so
// it does not compete with SpeechRecognition's own capture on mobile.
async function primeMicrophone() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach(t => t.stop());
}

async function startRecognition() {
    if (startInFlight || shouldBeRunning) return; // no double-start
    clearError();

    if (!window.isSecureContext) {
        showError('Open this page in Chrome over HTTPS. The microphone is blocked on this address.');
        return;
    }
    if (!isSupported()) {
        if (IS_IOS) {
            showError('Speech recognition is not supported on iPhone/iPad. Use Chrome on Android or Chrome/Edge on a computer.');
        } else {
            showError('Speech recognition is not supported in this browser. Use Chrome or Edge.');
        }
        return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showError('Microphone access is unavailable in this browser.');
        return;
    }

    startInFlight = true;
    startBtn.disabled = true;
    setStatus('Requesting microphone…', 'idle');

    try {
        await primeMicrophone();
    } catch (e) {
        startInFlight = false;
        startBtn.disabled = false;
        if (e && (e.name === 'NotAllowedError' || e.name === 'PermissionDeniedError')) {
            showError('Microphone permission denied. Allow the mic in site settings (tap the icon next to the address bar → Site settings → Microphone → Allow), then try again.');
        } else if (e && e.name === 'NotFoundError') {
            showError('No microphone found on this device.');
        } else {
            showError('Could not access the microphone: ' + (e && e.message ? e.message : e));
        }
        setStatus('Ready', 'idle');
        return;
    }

    // Fresh recognizer on every start.
    recognition = new SpeechRecognition();
    recognition.lang = currentLang();
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onstart = () => {
        shouldBeRunning = true;
        startInFlight = false;
        startBtn.disabled = true;
        stopBtn.disabled = false;
        setStatus('Listening', 'listening');
        startWave();
        clearError();
    };

    recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            const text = res[0].transcript;
            if (res.isFinal) {
                // Chrome sometimes re-emits the last phrase after an auto-restart.
                // Skip an identical final that arrives within ~1.5s.
                const key = text.trim().toLowerCase().replace(/\s+/g, ' ');
                const now = Date.now();
                if (key && key === lastFinalKey && now - lastFinalTime < 1500) continue;
                lastFinalKey = key;
                lastFinalTime = now;
                finalTranscript += text + ' ';
                heardLine.textContent = 'Heard: ' + text.trim();
            } else {
                interim += text;
            }
        }
        transcriptEl.value = finalTranscript + interim;
        transcriptEl.scrollTop = transcriptEl.scrollHeight;
        updateStats();
        if (interim.trim()) setStatus('Listening', 'listening');
    };

    recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        switch (event.error) {
            case 'not-allowed':
            case 'service-not-allowed':
                shouldBeRunning = false;
                showError('Microphone or speech service was blocked. Allow microphone access in site settings (tap the icon next to the address bar → Site settings → Microphone → Allow), then start again.');
                stopSession();
                break;
            case 'audio-capture':
                shouldBeRunning = false;
                showError('No microphone could be captured. Check that a mic is connected and allowed in site settings, then start again.');
                stopSession();
                break;
            case 'network':
                showError('Speech recognition needs an internet connection — Chrome sends audio to Google\'s speech service.');
                break;
            case 'no-speech':
                setStatus('Listening (no speech)', 'listening');
                break;
            case 'aborted':
                break;
            case 'language-not-supported':
                shouldBeRunning = false;
                showError(`Language "${currentLang()}" is not supported by the speech service. Try another code like en-IN or hi-IN.`);
                stopSession();
                break;
            default:
                showError('Speech recognition error: ' + event.error);
                shouldBeRunning = false;
                stopSession();
        }
    };

    recognition.onend = () => {
        stopWave();
        if (shouldBeRunning) {
            // Chrome on Android ends sessions on its own — restart gently.
            restartTimer = setTimeout(() => {
                if (!shouldBeRunning || !recognition) return;
                try {
                    recognition.start();
                } catch (e) {
                    if (e && e.name === 'InvalidStateError') return; // already starting
                    console.error('Recognition restart failed:', e);
                    shouldBeRunning = false;
                    stopSession();
                }
            }, 300);
        } else {
            recognition = null;
            resetControls();
            setStatus('Ready', 'idle');
            heardLine.textContent = 'Heard: —';
        }
    };

    try {
        recognition.start();
        setStatus('Connecting…', 'idle');
    } catch (e) {
        startInFlight = false;
        startBtn.disabled = false;
        if (e && e.name === 'InvalidStateError') {
            startInFlight = false;
            return; // already running
        }
        showError('Could not start speech recognition: ' + (e && e.message ? e.message : e));
        shouldBeRunning = false;
        stopSession();
    }
}

function stopRecognition() {
    shouldBeRunning = false;
    if (restartTimer) { clearTimeout(restartTimer); restartTimer = null; }
    if (recognition) {
        try { recognition.stop(); } catch (e) { /* ignore */ }
    }
    stopSession();
}

function stopSession() {
    shouldBeRunning = false;
    if (restartTimer) { clearTimeout(restartTimer); restartTimer = null; }
    stopWave();
    recognition = null;
    resetControls();
    setStatus('Ready', 'idle');
    heardLine.textContent = 'Heard: —';
}

function resetControls() {
    startBtn.disabled = false;
    stopBtn.disabled = true;
}

// ---------- Waveform (driven by recognition state, no second mic) ----------
function startWave() {
    stopWave();
    waveAnim = requestAnimationFrame(drawWave);
}

function drawWave() {
    if (!shouldBeRunning) { stopWave(); return; }
    waveAnim = requestAnimationFrame(drawWave);
    wavePhase += 0.12;
    const canvas = visualizerCanvas;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#6366f1');
    grad.addColorStop(0.5, '#a78bfa');
    grad.addColorStop(1, '#10b981');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3 * window.devicePixelRatio;
    ctx.beginPath();
    const bars = 48;
    for (let i = 0; i <= bars; i++) {
        const x = (i / bars) * w;
        const env = Math.sin((i / bars) * Math.PI);
        const amp = (Math.sin(wavePhase + i * 0.55) * 0.5 + 0.5) * env * (h * 0.42);
        const y = h / 2 + (i % 2 ? -amp : amp) * 0.6;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
}

function drawFlatLine() {
    const canvas = visualizerCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1.5 * window.devicePixelRatio;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
}

function stopWave() {
    if (waveAnim) { cancelAnimationFrame(waveAnim); waveAnim = null; }
    drawFlatLine();
}

function resizeCanvas() {
    visualizerCanvas.width = visualizerCanvas.offsetWidth * window.devicePixelRatio;
    visualizerCanvas.height = visualizerCanvas.offsetHeight * window.devicePixelRatio;
    if (!shouldBeRunning) drawFlatLine();
}
window.addEventListener('resize', resizeCanvas);
setTimeout(resizeCanvas, 100);

// ---------- Buttons ----------
startBtn.addEventListener('click', startRecognition);
stopBtn.addEventListener('click', stopRecognition);

clearBtn.addEventListener('click', () => {
    transcriptEl.value = '';
    finalTranscript = '';
    lastFinalKey = '';
    lastFinalTime = 0;
    updateStats();
    showToast('Cleared.');
});

copyBtn.addEventListener('click', () => {
    const text = transcriptEl.value.trim();
    if (!text) { showToast('Nothing to copy!'); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text)
            .then(() => showToast('Copied to clipboard!'))
            .catch(() => showToast('Copy failed — select the text manually.'));
    } else {
        transcriptEl.select();
        try { document.execCommand('copy'); showToast('Copied to clipboard!'); }
        catch (err) { showToast('Unable to copy.'); }
    }
});

downloadBtn.addEventListener('click', () => {
    const text = transcriptEl.value.trim();
    if (!text) { showToast('Transcript is empty!'); return; }
    try {
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const d = new Date();
        const pad = n => String(n).padStart(2, '0');
        a.download = `transcript_${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}.txt`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 100);
        showToast('Saved as file!');
    } catch (e) {
        console.error('Save failed:', e);
        showToast('Failed to save file.');
    }
});

// Keep manual edits reflected in the accumulated transcript.
transcriptEl.addEventListener('input', syncFinalFromTextarea);

// ---------- Init ----------
(function init() {
    updateStats();
    resizeCanvas();

    if (!window.isSecureContext) {
        showError('Open this page in Chrome over HTTPS. The microphone is blocked on this address.');
        startBtn.disabled = true;
        return;
    }
    if (!isSupported()) {
        if (IS_IOS) {
            showError('Speech recognition is not supported on iPhone/iPad. Use Chrome on Android or Chrome/Edge on a computer.');
        } else {
            showError('Speech recognition is not supported in this browser. Use Chrome or Edge.');
        }
        startBtn.disabled = true;
    }
})();
