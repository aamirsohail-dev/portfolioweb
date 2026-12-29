"use client";
import { useRef, useState, type DragEvent } from "react";

// loaded from a CDN only when someone presses the button, so the rest of the site stays light
const LIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5";
const MODEL = "Xenova/modnet"; // portrait matting model, Apache-2.0
let loading: Promise<any> | null = null;

function segmenter(onProgress: (s: string) => void) {
  loading ??= import(/* webpackIgnore: true */ /* turbopackIgnore: true */ LIB)
    .then((t) => t.pipeline("background-removal", MODEL, {
      dtype: "fp32",
      progress_callback: (p: any) => { if (p.status === "progress") onProgress(`Downloading the AI model… ${Math.round(p.progress)}%`); },
    }))
    .catch((e) => { loading = null; throw e; });
  return loading;
}

const colors = ["transparent", "#ffffff", "#111827", "#6d5cff", "#db2777", "#0ea5a0"];

export default function BackgroundRemover() {
  const [src, setSrc] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [bg, setBg] = useState("transparent");
  const canvas = useRef<HTMLCanvasElement>(null);

  async function run(url: string) {
    setSrc(url); setDone(false); setBusy(true); setStatus("Loading the AI model…");
    try {
      const seg = await segmenter(setStatus);
      setStatus("Removing the background…");
      await new Promise((r) => setTimeout(r, 50)); // let the message paint before the heavy work
      const out = await seg(url);
      const image = (Array.isArray(out) ? out[0] : out).toCanvas();
      const c = canvas.current!;
      c.width = image.width; c.height = image.height;
      c.getContext("2d")!.drawImage(image, 0, 0);
      setDone(true); setStatus("");
    } catch (e) {
      console.error(e);
      setStatus("That did not work. Check your connection, or try a smaller JPG or PNG.");
    }
    setBusy(false);
  }
  const pick = (file?: File) => { if (file?.type.startsWith("image/")) run(URL.createObjectURL(file)); };
  const drop = (e: DragEvent) => { e.preventDefault(); if (!busy) pick(e.dataTransfer.files[0]); };

  function download() {
    const c = canvas.current!;
    const out = document.createElement("canvas");
    out.width = c.width; out.height = c.height;
    const x = out.getContext("2d")!;
    if (bg !== "transparent") { x.fillStyle = bg; x.fillRect(0, 0, out.width, out.height); }
    x.drawImage(c, 0, 0);
    const a = document.createElement("a");
    a.href = out.toDataURL("image/png"); a.download = "no-background.png"; a.click();
  }

  return (
    <div className="card dm">
      <label className="dm-drop" onDragOver={(e) => e.preventDefault()} onDrop={drop}>
        <input type="file" accept="image/*" disabled={busy} onChange={(e) => pick(e.target.files?.[0])} />
        <b>Drop a photo here, or click to choose</b>
        <small>Works best with people. Your photo stays in your browser. The first run downloads the AI model (about 25 MB).</small>
      </label>
      <div className="actions">
        <button className="btn" disabled={busy} onClick={() => run("/avatar.png")}>Try a sample</button>
        {done && <button className="btn primary" onClick={download}>Download PNG</button>}
      </div>
      {status && <p className="dm-status" role="status">{status}</p>}
      <div className="dm-compare" hidden={!src}>
        <figure><img src={src || undefined} alt="Original" /><figcaption>Before</figcaption></figure>
        <figure>
          <div className="dm-checker" style={bg === "transparent" ? undefined : { background: bg }}><canvas ref={canvas} style={{ opacity: done ? 1 : 0 }} /></div>
          <figcaption>After</figcaption>
        </figure>
      </div>
      {done && (
        <div className="dm-swatches" role="group" aria-label="New background colour">
          {colors.map((c) => <button key={c} aria-label={c} aria-pressed={bg === c} className={c === "transparent" ? "dm-checker" : ""} style={c === "transparent" ? undefined : { background: c }} onClick={() => setBg(c)} />)}
        </div>
      )}
    </div>
  );
}
