import useAudioStream from "../hooks/useAudioStream";
import CircularVisualizer from "./CircularVisualizer";

export default function AudioView() {
  const { start, listening } = useAudioStream();

  return (
    <div className="app">
      <div style={{ textAlign: "center" }}>
        {!listening ? (
          <button
            onClick={start}
            style={{
              padding: "12px 24px",
              fontSize: "16px",
              background: "#2563eb",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            🎤 Start Listening
          </button>
        ) : (
          <>
            <CircularVisualizer />
            <h2>Listening…</h2>
            <p>Speak into the microphone</p>
          </>
        )}
      </div>
    </div>
  );
}
