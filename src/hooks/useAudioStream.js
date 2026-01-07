import { useRef, useState } from "react";
import { float32ToPCM16 } from "../utils/audioUtils";

export default function useAudioStream() {
  const wsRef = useRef(null);
  const audioCtxRef = useRef(null);
  const startedRef = useRef(false);
  const [listening, setListening] = useState(false);

  const start = async () => {
    if (startedRef.current) return;
    startedRef.current = true;

    const ws = new WebSocket("ws://localhost:8086/transcribe");
    wsRef.current = ws;

    ws.onopen = async () => {
      console.log("✅ WebSocket connected");

      const audioCtx = new AudioContext({ sampleRate: 16000 });
      audioCtxRef.current = audioCtx;

      await audioCtx.resume(); 

      await audioCtx.audioWorklet.addModule(
        `${window.location.origin}/audio/audio-processor.js`
      );

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = audioCtx.createMediaStreamSource(stream);

      const worklet = new AudioWorkletNode(audioCtx, "audio-processor");

      worklet.port.onmessage = (e) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(float32ToPCM16(e.data));
        }
      };

      source.connect(worklet);
      setListening(true);
    };

    ws.onerror = (e) => console.error("WebSocket error", e);
    ws.onclose = () => console.log("❌ WebSocket closed");
  };

  return { start, listening };
}
