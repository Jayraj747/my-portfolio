"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, Eraser, Play, Sparkles } from "lucide-react";
import { callMlApi } from "@/lib/api";
import type { ApiTraceCallback } from "./types";

export function DigitSandbox({ onApiTrace }: ApiTraceCallback) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [architecture, setArchitecture] = useState<"cnn" | "rnn">("cnn");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    predicted_digit: number;
    confidence: number;
    probabilities: number[];
    architecture_used: string;
    architecture_layers: string[];
    data_source: string;
  } | null>(null);

  useEffect(() => {
    clearCanvas();
  }, []);

  const clearCanvas = () => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, 224, 224);
    setResult(null);
    setError(null);
  };

  const getCoords = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    setDrawing(true);
  };

  const moveDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDraw = () => setDrawing(false);

  const extract28x28 = (): number[] => {
    const canvas = canvasRef.current;
    if (!canvas) return new Array(784).fill(0);
    const tmp = document.createElement("canvas");
    tmp.width = 28;
    tmp.height = 28;
    const tctx = tmp.getContext("2d");
    if (!tctx) return new Array(784).fill(0);
    tctx.drawImage(canvas, 0, 0, 28, 28);
    const img = tctx.getImageData(0, 0, 28, 28).data;
    const pixels: number[] = [];
    for (let i = 0; i < img.length; i += 4) {
      pixels.push(Number((img[i] / 255).toFixed(4)));
    }
    return pixels;
  };

  const classifyPixels = async (pixels: number[], arch = architecture) => {
    setLoading(true);
    setError(null);
    const t0 = performance.now();
    try {
      const payload = { pixels, architecture: arch };
      const res = await callMlApi<NonNullable<typeof result>>("/api/ml/digit/predict", "POST", payload);
      setResult(res);
      onApiTrace?.({
        endpoint: "/api/ml/digit/predict",
        method: "POST",
        request: { architecture: arch, pixels: `[784 floats, non-zero=${pixels.filter((v) => v > 0.05).length}]` },
        response: res,
        status: 200,
        latencyMs: Math.round(performance.now() - t0),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? `Backend inference unavailable (${err.message}). Start the FastAPI server on port 8000 or run Docker Compose.`
          : "Unable to reach the FastAPI inference service."
      );
    } finally {
      setLoading(false);
    }
  };

  const loadMnistSample = async (digit: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await callMlApi<{ digit: number; pixels: number[] }>(`/api/ml/digit/sample/${digit}`, "GET");
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (canvas && ctx) {
        const small = document.createElement("canvas");
        small.width = 28;
        small.height = 28;
        const sctx = small.getContext("2d");
        if (sctx) {
          const imgData = sctx.createImageData(28, 28);
          for (let i = 0; i < 784; i++) {
            const val = Math.round((res.pixels[i] || 0) * 255);
            imgData.data[i * 4] = val;
            imgData.data[i * 4 + 1] = val;
            imgData.data[i * 4 + 2] = val;
            imgData.data[i * 4 + 3] = 255;
          }
          sctx.putImageData(imgData, 0, 0);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(small, 0, 0, 224, 224);
        }
      }
      await classifyPixels(res.pixels);
    } catch (err) {
      setLoading(false);
      setError(
        err instanceof Error
          ? `Could not load MNIST sample (${err.message}). Start the FastAPI server on port 8000 or run Docker Compose.`
          : "Unable to reach the FastAPI inference service."
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Architecture:</span>
          {(["cnn", "rnn"] as const).map((arch) => (
            <button
              key={arch}
              type="button"
              onClick={() => setArchitecture(arch)}
              className={`rounded-md px-3 py-1 font-mono text-xs font-semibold uppercase transition ${
                architecture === arch
                  ? "bg-emerald-500 text-slate-950"
                  : "border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {arch === "cnn" ? "CNN (99.09%)" : "RNN (Sequence)"}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Sparkles className="h-3 w-3 text-cyan-500" /> MNIST Sample:
          </span>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
            <button
              key={d}
              type="button"
              disabled={loading}
              onClick={() => void loadMnistSample(d)}
              className="h-6 w-6 rounded border border-slate-300 bg-white font-mono text-xs font-semibold text-slate-700 hover:border-emerald-500 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-[230px_1fr]">
        <div className="flex flex-col items-center gap-2.5">
          <canvas
            ref={canvasRef}
            width={224}
            height={224}
            aria-label="28 by 28 handwritten digit drawing canvas"
            onMouseDown={startDraw}
            onMouseMove={moveDraw}
            onMouseUp={stopDraw}
            onMouseLeave={stopDraw}
            onTouchStart={startDraw}
            onTouchMove={moveDraw}
            onTouchEnd={stopDraw}
            className="h-56 w-56 cursor-crosshair touch-none rounded-xl border-2 border-slate-700 bg-black shadow-inner"
          />
          <div className="flex w-56 gap-2">
            <button
              type="button"
              onClick={clearCanvas}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <Eraser className="h-3.5 w-3.5" /> Clear
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => void classifyPixels(extract28x28())}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" /> {loading ? "..." : "Classify"}
            </button>
          </div>
          <p className="text-center text-[11px] text-slate-500">
            Draw a digit (0–9) or pick an MNIST test digit above
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/80">
          {result ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-500">Predicted Digit</div>
                  <div className="font-mono text-3xl font-bold text-emerald-500">
                    {result.predicted_digit}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500">Confidence</div>
                  <div className="font-mono text-xl font-bold text-cyan-500">
                    {(result.confidence * 100).toFixed(1)}%
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {result.probabilities.map((p, digit) => (
                  <div key={digit} className="rounded-lg border border-slate-200 bg-white p-1.5 text-center dark:border-slate-800 dark:bg-slate-900">
                    <div className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">{digit}</div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full ${digit === result.predicted_digit ? "bg-emerald-500" : "bg-cyan-500/60"}`}
                        style={{ width: `${Math.round(p * 100)}%` }}
                      />
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-slate-500">{Math.round(p * 100)}%</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[160px] flex-col items-center justify-center text-center text-xs text-slate-500">
              Click any digit button (0–9) to load a real MNIST test tensor or draw freely on the 28×28 canvas.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
