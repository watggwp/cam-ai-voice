"use client";

import { useEffect, useRef, useState } from "react";

/* ===== พูดภาษาไทย ===== */
function speakTH(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();

  const u = new SpeechSynthesisUtterance(text);
  u.lang = "th-TH";
  u.rate = 1;
  u.pitch = 1;

  const speak = () => {
    const voices = window.speechSynthesis.getVoices();
    const th = voices.find(v => v.lang.startsWith("th"));
    if (th) u.voice = th;
    window.speechSynthesis.speak(u);
  };

  if (window.speechSynthesis.getVoices().length) speak();
  else window.speechSynthesis.onvoiceschanged = speak;
}

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [status, setStatus] = useState("พร้อม");
  const [coords, setCoords] = useState<any>(null);

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then(stream => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      });

    navigator.geolocation.getCurrentPosition(pos => {
      setCoords({
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
      });
    });
  }, []);

  function capture() {
    const v = videoRef.current;
    const c = canvasRef.current;
    if (!v || !c) return null;

    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    return c.toDataURL("image/jpeg", 0.6);
  }

  async function scan() {
    speakTH("กำลังวิเคราะห์ภาพครับ");
    setStatus("กำลังสแกน...");

    const img = capture();
    if (!img) return;

    const res = await fetch("/api/identify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageDataUrl: img, coords }),
    });

    const data = await res.json();
    setStatus("เสร็จแล้ว");

    speakTH(data.user_message || "ไม่สามารถสรุปข้อมูลได้");
  }

  return (
    <main style={{ padding: 16, maxWidth: 720, margin: "auto" }}>
      <h2>📷 Camera → 🤖 AI → 🔊 Voice</h2>
      <p>{status}</p>

      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{ width: "100%", borderRadius: 12 }}
      />

      <button
        onClick={scan}
        style={{ marginTop: 12, padding: 12, borderRadius: 10 }}
      >
        สแกนสถานที่
      </button>

      <canvas ref={canvasRef} style={{ display: "none" }} />
    </main>
  );
}
