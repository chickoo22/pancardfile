"use client";
import { useEffect, useRef, useState } from "react";

export default function SignaturePad({ onComplete, busy = false }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const [hasInk, setHasInk] = useState(false);
  const [inkColor, setInkColor] = useState("#111827");
  const [lineWidth, setLineWidth] = useState(3.5);

  const resetCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasInk(false);
  };

  useEffect(() => {
    resetCanvas();
  }, []);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const onPointerDown = (e) => {
    if (busy) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getPoint(e);
    lastPointRef.current = pt;

    const ctx = canvasRef.current.getContext("2d");
    ctx.fillStyle = inkColor;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    setHasInk(true);
  };

  const onPointerMove = (e) => {
    if (!drawingRef.current || busy) return;
    const pt = getPoint(e);
    const prev = lastPointRef.current || pt;
    const ctx = canvasRef.current.getContext("2d");
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPointRef.current = pt;
    setHasInk(true);
  };

  const onPointerUp = () => {
    drawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleUseSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasInk || busy) return;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], "drawn-signature.png", { type: "image/png" });
        onComplete(file);
      },
      "image/png"
    );
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-gray-800">Sign inside the box below</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInkColor("#111827")}
            className={`px-2.5 py-1 rounded border font-medium ${
              inkColor === "#111827"
                ? "border-gray-900 bg-gray-900 text-white"
                : "border-gray-200 text-gray-700"
            }`}
          >
            Black Ink
          </button>
          <button
            type="button"
            onClick={() => setInkColor("#1d4ed8")}
            className={`px-2.5 py-1 rounded border font-medium ${
              inkColor === "#1d4ed8"
                ? "border-blue-700 bg-blue-700 text-white"
                : "border-gray-200 text-gray-700"
            }`}
          >
            Blue Ink
          </button>
          <button
            type="button"
            onClick={() => setLineWidth((w) => (w === 3.5 ? 5 : 3.5))}
            className="px-2.5 py-1 rounded border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium"
          >
            {lineWidth === 3.5 ? "Thin" : "Bold"}
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={600}
        height={240}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="w-full h-40 sm:h-48 border-2 border-dashed border-gray-300 rounded-lg bg-white touch-none cursor-crosshair"
        aria-label="Signature drawing pad"
      />

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={resetCanvas}
          disabled={busy || !hasInk}
          className="px-4 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={handleUseSignature}
          disabled={busy || !hasInk}
          className="px-5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-40 text-white text-xs sm:text-sm font-semibold transition-colors"
        >
          {busy ? "Processing…" : "Use Drawn Signature →"}
        </button>
      </div>
    </div>
  );
}
