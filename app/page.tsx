"use client";

import { useEffect, useRef, useState } from "react";

/* ===== พูดภาษาไทย (Web Speech API) ===== */
function speakTH(text: string) {
    if (!("speechSynthesis" in window)) return;

    // กันเสียงซ้อน
    window.speechSynthesis.cancel();

    const u = new SpeechSynthesisUtterance(text);
    u.lang = "th-TH";
    // ปรับเสียงให้เหมาะแต่ละภาษา
    if (u.lang === "th-TH") {
        u.rate = 0.88;
        u.pitch = 1.15;
    } else if (u.lang === "en-US") {
        u.rate = 0.95;
        u.pitch = 1.0;
    } else if (u.lang === "ja-JP") {
        u.rate = 0.9;
        u.pitch = 1.05;
    }

    const speakNow = () => {
        const voices = window.speechSynthesis.getVoices();
        const th = voices.find((v) => (v.lang || "").toLowerCase().startsWith("th"));
        if (th) u.voice = th;
        window.speechSynthesis.speak(u);
    };

    // บางเครื่อง voices ยังไม่พร้อม
    const voices = window.speechSynthesis.getVoices();
    if (voices.length) speakNow();
    else window.speechSynthesis.onvoiceschanged = () => speakNow();
}

export default function Home() {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const [status, setStatus] = useState("พร้อม");
    const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
    const [isScanning, setIsScanning] = useState(false);
    const [result, setResult] = useState<any>(null);

    useEffect(() => {
        // เปิดกล้อง
        (async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: "environment" },
                    audio: false,
                });
                if (videoRef.current) videoRef.current.srcObject = stream;
                setStatus("เปิดกล้องแล้ว");
            } catch (e: any) {
                setStatus("เปิดกล้องไม่ได้: " + e.message);
            }
        })();

        // ขอ GPS
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
            },
            (err) => {
                // ไม่ต้องพัง แค่แจ้ง
                setStatus("ขอพิกัดไม่ได้: " + err.message);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    }, []);

    function captureBase64() {
        const v = videoRef.current;
        const c = canvasRef.current;
        if (!v || !c) return null;

        // Safari บางที videoWidth/Height = 0 ถ้ายังไม่ ready
        if (!v.videoWidth || !v.videoHeight) return null;

        c.width = v.videoWidth;
        c.height = v.videoHeight;

        const ctx = c.getContext("2d");
        if (!ctx) return null;

        ctx.drawImage(v, 0, 0, c.width, c.height);

        // ลดคุณภาพหน่อยเพื่อให้ request ไม่ใหญ่เกิน
        return c.toDataURL("image/jpeg", 0.6);
    }

    async function scan() {
        setIsScanning(true);
        setStatus("กำลังสแกน...");
        setResult(null);

        // สำคัญบน iPhone: ให้เริ่มเสียงจากการกดปุ่ม
        speakTH("กำลังวิเคราะห์ภาพครับ");

        try {
            const img = captureBase64();
            if (!img) {
                setStatus("แคปภาพไม่ได้ (ลองรอสัก 1 วิ แล้วกดใหม่)");
                speakTH("แคปภาพไม่ได้ครับ ลองรอสักครู่แล้วกดใหม่");
                return;
            }

            const res = await fetch("/api/identify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ imageDataUrl: img, coords }),
            });

            const data = await res.json();
            setResult(data);

            // พูดจาก user_message เป็นหลัก
            const speech = data?.user_message || "ขอโทษครับ ยังสรุปผลไม่ได้";
            speakTH(speech);

            // สถานะ
            if (data?.confidence === 0 && data?.error) setStatus("มีข้อผิดพลาด (ดู error ด้านล่าง)");
            else setStatus("เสร็จแล้ว");
        } catch (e: any) {
            setStatus("พัง: " + e.message);
            speakTH("ขอโทษครับ เกิดข้อผิดพลาด");
        } finally {
            setIsScanning(false);
        }
    }

    return (
        <main className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 text-zinc-50">
            {/* Background glow */}
            <div className="pointer-events-none fixed inset-0 opacity-40">
                <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-fuchsia-500 blur-3xl" />
                <div className="absolute top-40 left-10 h-60 w-60 rounded-full bg-cyan-500 blur-3xl" />
                <div className="absolute bottom-0 right-10 h-72 w-72 rounded-full bg-emerald-500 blur-3xl" />
            </div>

            <div className="relative mx-auto max-w-3xl px-4 py-6 sm:py-10">
                {/* Header */}
                <div className="mb-6 flex items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                            📷 Camera → 🤖 AI → 🔊 Voice
                        </h1>
                        <p className="mt-1 text-sm text-zinc-300">
                            หันกล้องไปที่สถานที่ แล้วกดสแกน ระบบจะพูดออกเสียงทันที
                        </p>
                        <p className="mt-1 text-xs text-zinc-400">
                            พิกัด: {coords ? `${coords.lat.toFixed(6)}, ${coords.lon.toFixed(6)}` : "ยังไม่ได้พิกัด"}
                        </p>
                    </div>

                    {/* Badge */}
                    <div
                        className={[
                            "shrink-0 rounded-full border px-3 py-1 text-xs",
                            isScanning
                                ? "border-cyan-400/30 bg-cyan-400/10 text-cyan-200 animate-pulse"
                                : "border-zinc-700/60 bg-zinc-900/40 text-zinc-200",
                        ].join(" ")}
                    >
                        {isScanning ? "กำลังวิเคราะห์..." : "พร้อมใช้งาน"}
                    </div>
                </div>

                {/* Camera Card */}
                <div className="rounded-3xl border border-white/10 bg-white/5 shadow-2xl backdrop-blur-xl overflow-hidden">
                    {/* Top bar */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                        <div className="flex items-center gap-2 text-sm text-zinc-200">
                            <span
                                className={[
                                    "inline-block h-2.5 w-2.5 rounded-full",
                                    isScanning ? "bg-cyan-400 animate-pulse" : "bg-emerald-400",
                                ].join(" ")}
                            />
                            <span className="font-medium">Live Camera</span>
                            <span className="text-zinc-400">•</span>
                            <span className="text-zinc-400">{status}</span>
                        </div>

                        <button
                            type="button"
                            onClick={() => window.speechSynthesis?.cancel()}
                            className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/10 transition"
                        >
                            หยุดพูด
                        </button>
                    </div>

                    {/* Video + overlay */}
                    <div className="relative">
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            className={[
                                "block w-full aspect-[3/4] sm:aspect-video object-cover",
                                isScanning ? "scale-[1.01] transition-transform duration-500" : "transition-transform duration-500",
                            ].join(" ")}
                        />

                        <div className="pointer-events-none absolute inset-0">
                            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/20" />

                            {/* scan frame */}
                            <div className="absolute left-1/2 top-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-white/20 shadow-[0_0_0_1px_rgba(255,255,255,0.05)]" />

                            {/* scan line */}
                            <div
                                className={[
                                    "absolute left-1/2 top-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-3xl",
                                    isScanning
                                        ? "after:content-[''] after:absolute after:left-0 after:right-0 after:h-[2px] after:bg-cyan-300/80 after:shadow-[0_0_20px_rgba(34,211,238,0.8)] after:animate-scanline"
                                        : "",
                                ].join(" ")}
                            />

                            <div className="absolute bottom-3 left-3 rounded-full bg-black/35 px-3 py-1 text-xs text-zinc-200 backdrop-blur">
                                Tip: เล็งให้เห็นป้าย/สัญลักษณ์ จะยิ่งแม่น
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-3 px-4 py-4 border-t border-white/10">
                        <button
                            onClick={scan}
                            disabled={isScanning}
                            className={[
                                "group relative inline-flex items-center justify-center rounded-2xl px-4 py-3 font-medium",
                                "bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-white shadow-lg",
                                "hover:brightness-110 active:scale-[0.99] transition",
                                "disabled:opacity-60 disabled:cursor-not-allowed",
                            ].join(" ")}
                        >
                            <span className="mr-2">{isScanning ? "กำลังสแกน" : "สแกนสถานที่"}</span>
                            <span
                                className={[
                                    "inline-block h-2 w-2 rounded-full bg-white/90",
                                    isScanning ? "animate-bounce" : "group-hover:animate-pulse",
                                ].join(" ")}
                            />
                            <span className="pointer-events-none absolute -inset-1 rounded-2xl bg-gradient-to-r from-cyan-400/30 to-fuchsia-400/30 blur opacity-0 group-hover:opacity-100 transition" />
                        </button>

                        <div className="flex-1 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-zinc-200">
                            <div className="text-zinc-400 text-xs">ผลลัพธ์ล่าสุด</div>
                            <div className="mt-0.5">
                                {result?.place_name
                                    ? `📍 ${result.place_name} (มั่นใจ ~${Math.round((result.confidence ?? 0) * 100)}%)`
                                    : isScanning
                                        ? "กำลังวิเคราะห์ภาพและเตรียมพูด..."
                                        : "ยังไม่มีผลลัพธ์"}
                            </div>
                            {result?.model_used && (
                                <div className="mt-1 text-xs text-zinc-400">Model: {result.model_used}</div>
                            )}
                        </div>
                    </div>
                </div>

                <canvas ref={canvasRef} className="hidden" />

                {/* Debug error (ถ้ามี) */}
                {result?.error && (
                    <div className="mt-4 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">
                        <div className="font-medium">Server error</div>
                        <div className="mt-1 break-words text-xs text-red-100/90">{String(result.error)}</div>
                    </div>
                )}

                {/* Debug JSON */}
                {result && (
                    <pre className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-3 text-xs text-zinc-200 overflow-auto">
                        {JSON.stringify(result, null, 2)}
                    </pre>
                )}

                {/* Global animation */}
                <style jsx global>{`
          @keyframes scanline {
            0% { transform: translateY(10px); opacity: .2; }
            15% { opacity: .9; }
            50% { transform: translateY(120px); opacity: 1; }
            85% { opacity: .9; }
            100% { transform: translateY(220px); opacity: .2; }
          }
          .after\\:animate-scanline::after {
            animation: scanline 1.2s ease-in-out infinite;
          }
        `}</style>
            </div>
        </main>
    );
}
