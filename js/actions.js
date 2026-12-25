import { startRecognition } from "./actions/startRecognition.js";
import { stopRecognition } from "./actions/stopRecognition.js";
import { clearTranscript } from "./actions/clearTranscript.js";
import { copyTranscript } from "./actions/copyTranscript.js";
import { downloadTranscript } from "./actions/downloadTranscript.js";
import { onTranscriptInput } from "./actions/onTranscriptInput.js";

export const ACTIONS = {
    startRecognition,
    stopRecognition,
    clearTranscript,
    copyTranscript,
    downloadTranscript,
    onTranscriptInput
};
