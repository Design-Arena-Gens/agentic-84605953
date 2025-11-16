"use client";

import { useCallback, useMemo, useState } from "react";
import { extractTextFromPDF } from "../utils/pdf";
import { summarizeTextToBullets } from "../utils/summarize";

export default function Page() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rawText, setRawText] = useState<string>("");
  const [bullets, setBullets] = useState<string[]>([]);
  const [bulletCount, setBulletCount] = useState<number>(12);
  const [durationMs, setDurationMs] = useState<number>(0);

  const canProcess = useMemo(() => !!file && !isProcessing, [file, isProcessing]);

  const onFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
    setError(null);
    setRawText("");
    setBullets([]);
  }, []);

  const onProcess = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setBullets([]);
    setRawText("");
    const started = performance.now();
    try {
      const text = await extractTextFromPDF(file);
      setRawText(text);
      const notes = summarizeTextToBullets(text, bulletCount);
      setBullets(notes);
    } catch (err: any) {
      setError(err?.message || "Failed to process PDF.");
    } finally {
      setIsProcessing(false);
      setDurationMs(Math.max(0, Math.round(performance.now() - started)));
    }
  }, [file, bulletCount]);

  const onCopy = useCallback(async () => {
    const md = bullets.map((b) => `- ${b}`).join("\n");
    await navigator.clipboard.writeText(md);
  }, [bullets]);

  const onDownload = useCallback(() => {
    const md = bullets.map((b) => `- ${b}`).join("\n");
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = (file?.name?.replace(/\.pdf$/i, "") || "notes") + "-bullets.md";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [bullets, file]);

  return (
    <div className="panel">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <input
          className="input"
          type="file"
          accept="application/pdf"
          onChange={onFileChange}
        />
        <button className="button" disabled={!canProcess} onClick={onProcess}>
          Convert to Notes
        </button>
      </div>
      <p className="help">Upload a PDF and generate concise study-ready bullet points.</p>

      <div className="section">
        <label className="label">Desired number of bullets: {bulletCount}</label>
        <input
          className="slider"
          type="range"
          min={4}
          max={40}
          step={1}
          value={bulletCount}
          onChange={(e) => setBulletCount(parseInt(e.target.value))}
        />
      </div>

      {isProcessing && (
        <div className="section">
          <div className="result">Processing PDF?<span className="progress">This may take a moment.</span></div>
        </div>
      )}

      {error && (
        <div className="section">
          <div className="result" style={{ borderColor: "rgba(255,107,107,0.3)", color: "#ffdede" }}>
            {error}
          </div>
        </div>
      )}

      {!!rawText && (
        <div className="section">
          <span className="badge">Extracted text: {rawText.length.toLocaleString()} chars</span>
          <span className="badge">{(durationMs / 1000).toFixed(1)}s</span>
        </div>
      )}

      {bullets.length > 0 && (
        <div className="section">
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button className="button ghost" onClick={onCopy}>Copy Markdown</button>
            <button className="button" onClick={onDownload}>Download .md</button>
          </div>
          <div className="result">
            <ul className="notes">
              {bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
