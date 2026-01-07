import { useEffect, useRef } from "react";

export default function CircularVisualizer() {
  const canvasRef = useRef(null);

  useEffect(() => {
    let audioCtx;
    let analyser;
    let dataArray;
    let animationId;

    async function init() {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      await audioCtx.resume();

      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;

      dataArray = new Uint8Array(analyser.frequencyBinCount);

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      draw();
    }

    function draw() {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      animationId = requestAnimationFrame(draw);

      analyser.getByteFrequencyData(dataArray);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const radius = 120;

      dataArray.forEach((v, i) => {
        const angle = (i / dataArray.length) * Math.PI * 2;
        const height = v * 0.7;

        ctx.strokeStyle = `hsl(${200 + i * 2}, 100%, 60%)`;
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.moveTo(
          cx + Math.cos(angle) * radius,
          cy + Math.sin(angle) * radius
        );
        ctx.lineTo(
          cx + Math.cos(angle) * (radius + height),
          cy + Math.sin(angle) * (radius + height)
        );
        ctx.stroke();
      });
    }

    init();

    return () => {
      cancelAnimationFrame(animationId);
      audioCtx?.close();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={500}
      height={500}
      style={{
        borderRadius: "50%",
        background: "#020617",
        marginBottom: "20px",
      }}
    />
  );
}
