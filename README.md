# Speech to Text

A simple, responsive browser-based speech-to-text app. Speak and your words appear as text in real time. Built with vanilla HTML/CSS/JS and the browser's built-in Web Speech API — no frameworks, no backend, no paid APIs.

- **Live App (Telugu UI):** https://keshavsoft.github.io/speech-to-text/
- **Developer Docs & Story (English):** https://keshavsoft.github.io/speech-to-text/docs/ (`./docs/`)

## Requirements

- **HTTPS or localhost.** Microphone access and speech recognition only work in a secure context. `file://` and plain `http://` (except localhost) will not work — the app shows an error explaining this.
- **Chrome or Edge** — desktop or Android.
- **Any language** — all Indian languages are listed (Hindi, Telugu, Tamil, Bengali, Marathi, Gujarati, Kannada, Malayalam, Punjabi, Odia, Assamese, Urdu, Nepali, Kashmiri, Konkani, Maithili, Dogri, Manipuri, Santali, Sindhi, Bodo, Sanskrit, plus English India), along with major world languages. You can also type any valid BCP-47 code (e.g. `fr-FR`, `ja-JP`). The choice applies the next time you press Start. Note: which languages actually work depends on Chrome's speech service — most listed languages are supported, but a few regional ones may fall back or fail.
- **iPhone / iPad are not supported** — Safari and Chrome-on-iOS (WebKit) do not provide a working SpeechRecognition. The app detects this and shows a clear message.
- Speech recognition on Chrome sends audio to Google's speech service, so an internet connection is required.

## How to run

Any static file server works. From this folder:

```bash
# Python 3
python -m http.server 8000

# Node.js (one-off, no install)
npx serve .
```

Then open `http://localhost:8000` on any device on your network, or serve the folder over HTTPS (GitHub Pages, Netlify Drop, or `ngrok http 8000`) and open that URL on a phone.

## How to use

1. Open the page in Chrome or Edge.
2. Allow microphone access when prompted. If it was denied before, allow it in **Site settings → Microphone** (tap the icon next to the address bar).
3. Enter a language code (default `en-IN`).
4. Tap **Start Listening** and speak — text appears live, with interim words shown in italics before they're finalized.
5. Tap **Stop** when done. Use **Copy**, **Save**, or **Clear** as needed.

## Notes

- The app primes microphone permission on the Start tap, then releases that stream so it doesn't conflict with the recognizer — this is what makes it work on Android Chrome.
- If Chrome ends the listening session on its own (common on Android), it restarts automatically after a short pause.
- The waveform is decorative and driven by the listening state; no second microphone stream is opened.

## Browser support

- Google Chrome (desktop & Android) — supported
- Microsoft Edge (desktop) — supported
- Firefox — not supported (no Web Speech API)
- Safari / iOS Chrome — not supported (no usable SpeechRecognition)
# speech-to-text
