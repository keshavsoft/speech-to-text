export function printTranscript() {
    const transcript = document.getElementById("transcript");
    const printArea = document.getElementById("printArea");
    if (printArea && transcript) {
        printArea.textContent = transcript.value;
    }
    window.print();
}
