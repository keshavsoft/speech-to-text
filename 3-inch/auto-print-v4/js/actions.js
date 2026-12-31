import { startRecognition } from "./actions/startRecognition.js";
import { stopRecognition } from "./actions/stopRecognition.js";
import { printTranscript } from "./actions/printTranscript.js";

const CLICK_HANDLERS = {
    startBtn: startRecognition,
    stopBtn: stopRecognition,
    printBtn: printTranscript
};

function handleClick(event) {
    const btn = event.target.closest("button");
    if (!btn) return;
    const handler = CLICK_HANDLERS[btn.id];
    if (handler) handler(event);
}

export const ACTIONS = {
    handleClick
};

export default ACTIONS;
