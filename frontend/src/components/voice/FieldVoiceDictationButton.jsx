import { useEffect, useRef, useState } from "react";
import { Mic, StopCircle } from "lucide-react";

export default function FieldVoiceDictationButton({ onTranscript }) {
  const recognitionRef = useRef(null);
  const finalTextRef = useRef("");

  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let finalText = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0]?.transcript?.trim() || "";

        if (result.isFinal) {
          finalText += text + " ";
        }
      }

      if (finalText.trim()) {
        finalTextRef.current += finalText;
      }
    };

    recognition.onend = () => {
      setIsListening(false);

      const text = finalTextRef.current.trim();
      if (text) {
        onTranscript?.(text);
      }

      finalTextRef.current = "";
    };

    recognitionRef.current = recognition;
  }, [onTranscript]);

  const toggle = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      finalTextRef.current = "";
      recognitionRef.current.start();
    }

    setIsListening((v) => !v);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className={`ml-2 rounded-lg p-2 transition ${
        isListening
          ? "bg-rose-100 text-rose-600"
          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
      }`}
    >
      {isListening ? (
        <StopCircle className="h-4 w-4" />
      ) : (
        <Mic className="h-4 w-4" />
      )}
    </button>
  );
}