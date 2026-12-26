import { elements, state } from "../state.js";

export function drawFlatLine() {
    const canvas = elements.visualizerCanvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1.5 * window.devicePixelRatio;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
}

function drawWave() {
    if (!state.shouldBeRunning) {
        stopWave();
        return;
    }
    state.waveAnim = requestAnimationFrame(drawWave);
    state.wavePhase += 0.12;
    const canvas = elements.visualizerCanvas;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, "#6366f1");
    grad.addColorStop(0.5, "#a78bfa");
    grad.addColorStop(1, "#10b981");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3 * window.devicePixelRatio;
    ctx.beginPath();
    const bars = 48;
    for (let i = 0; i <= bars; i++) {
        const x = (i / bars) * w;
        const env = Math.sin((i / bars) * Math.PI);
        const amp = (Math.sin(state.wavePhase + i * 0.55) * 0.5 + 0.5) * env * (h * 0.42);
        const y = h / 2 + (i % 2 ? -amp : amp) * 0.6;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
}

export function startWave() {
    stopWave();
    state.waveAnim = requestAnimationFrame(drawWave);
}

export function stopWave() {
    if (state.waveAnim) {
        cancelAnimationFrame(state.waveAnim);
        state.waveAnim = null;
    }
    drawFlatLine();
}

export function resizeCanvas() {
    const canvas = elements.visualizerCanvas;
    canvas.width = canvas.offsetWidth * window.devicePixelRatio;
    canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    if (!state.shouldBeRunning) drawFlatLine();
}
