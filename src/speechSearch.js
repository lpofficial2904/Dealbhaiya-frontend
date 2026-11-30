const messages = {
  "not-allowed":
    "Microphone access was denied. Allow it in your browser or type your request.",
  "service-not-allowed":
    "Your browser's speech service is unavailable. You can type your request.",
  "no-speech": "No speech was detected. Try again or type your request.",
  network:
    "The speech service could not connect. Check your connection or type your request.",
  "audio-capture": "No microphone is available. Please type your request.",
  "language-not-supported":
    "This speech language is unavailable. Choose another language or type your request.",
};

export function createSpeechSearch(
  Recognition,
  { language = "hi-IN", onText, onStatus, onError },
) {
  if (!Recognition)
    throw new Error(
      "Voice search is not supported in this browser. Please type in Hindi, English or Hinglish.",
    );
  const recognition = new Recognition();
  recognition.lang = language;
  recognition.interimResults = false;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => onStatus("listening");
  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript;
    if (typeof transcript === "string" && transcript.trim())
      onText(transcript.trim().slice(0, 1000));
  };
  recognition.onerror = (event) => {
    if (event.error !== "aborted")
      onError(
        messages[event.error] ||
          "Voice search could not finish. Please try typing.",
      );
    onStatus("idle");
  };
  recognition.onend = () => onStatus("idle");
  return {
    start() {
      onStatus("starting");
      try {
        recognition.start();
      } catch (error) {
        onStatus("idle");
        throw error;
      }
    },
    stop() {
      try {
        recognition.stop();
      } catch {
        onStatus("idle");
      }
    },
    dispose() {
      recognition.onstart = null;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.abort();
      } catch {
        /* Recognition may already be stopped. */
      }
    },
  };
}
