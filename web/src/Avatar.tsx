import { useEffect, useState } from "react";
import { Square, Volume2 } from "lucide-react";

export function Avatar({ text }: { text: string }) {
  const [speaking, setSpeaking] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(
    () => () => {
      window.speechSynthesis?.cancel();
    },
    [],
  );
  useEffect(() => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, [text]);
  function speak() {
    if (!window.speechSynthesis) {
      setMessage("Speech is unavailable in this browser.");
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const voice = window.speechSynthesis
      .getVoices()
      .find((voice) => voice.localService && voice.lang.startsWith("en"));
    if (!voice) {
      setMessage(
        "No local English voice is available. The written conversation remains available.",
      );
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => {
      setSpeaking(false);
      setMessage("Speech stopped. You can continue with text.");
    };
    window.speechSynthesis.speak(utterance);
    setMessage("");
  }
  return (
    <section className="avatar-card">
      <div className={`avatar-scene ${speaking ? "speaking" : ""}`}>
        <svg
          viewBox="0 0 200 180"
          role="img"
          aria-label="Illustrated practice partner"
        >
          <circle cx="100" cy="83" r="70" fill="#e2e8f0" />
          <path d="M32 182q3-52 68-52t68 52" fill="#0077b6" />
          <path d="M80 115v22q20 16 40 0v-22" fill="#c68e6b" />
          <ellipse cx="100" cy="83" rx="41" ry="49" fill="#dfa981" />
          <path
            d="M59 81q-9-58 41-58t41 58l-11-30q-40 18-66 0z"
            fill="#3b4640"
          />
          <circle cx="84" cy="83" r="3" fill="#3b4640" />
          <circle cx="117" cy="83" r="3" fill="#3b4640" />
          <path
            d="M99 88l-3 15h8"
            fill="none"
            stroke="#b37c5e"
            strokeWidth="2"
          />
          <ellipse
            className="mouth"
            cx="100"
            cy="115"
            rx="9"
            ry="2"
            fill="#7c5146"
          />
        </svg>
        <span className="avatar-label">Illustrated partner</span>
      </div>
      <div className="avatar-caption">
        <strong>Text-first practice</strong>
        <p>
          This lightweight illustration represents the media boundary. The
          research avatar model is separate.
        </p>
        <button className="secondary wide" onClick={speak}>
          {speaking ? <Square size={15} /> : <Volume2 size={16} />}
          {speaking ? "Stop speech" : "Read latest reply"}
        </button>
        {message && <p role="status">{message}</p>}
      </div>
    </section>
  );
}
