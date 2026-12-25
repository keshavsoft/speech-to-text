import { startRecognition } from "./actions/startRecognition.js";
import { stopRecognition } from "./actions/stopRecognition.js";
import { clearTranscript } from "./actions/clearTranscript.js";
import { copyTranscript } from "./actions/copyTranscript.js";
import { downloadTranscript } from "./actions/downloadTranscript.js";
import { onTranscriptInput } from "./actions/onTranscriptInput.js";

const CLICK_HANDLERS = {
    startBtn: startRecognition,
    stopBtn: stopRecognition,
    clearBtn: clearTranscript,
    copyBtn: copyTranscript,
    downloadBtn: downloadTranscript
};

function handleClick(event) {
    const btn = event.target.closest("button");
    if (!btn) return;
    const handler = CLICK_HANDLERS[btn.id];
    if (handler) handler(event);
}

function handleInput(event) {
    if (event.target?.id === "transcript") {
        onTranscriptInput(event);
    }
}

export const ACTIONS = {
    handleClick,
    handleInput
};

export default ACTIONS;
