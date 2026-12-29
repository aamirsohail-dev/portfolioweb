"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export type Mode = "story" | "prompt" | "shorts";
const samples: Record<Mode, string> = {
  story: "A small robot wakes up in a quiet workshop. It finds an old map of the city. It walks out into the morning light to explore.",
  prompt: "a lighthouse in a storm",
  shorts: "Welcome back to the show. Most people quit right before the result arrives. We spent an hour on tools and settings. The one habit that changed everything was shipping every week. Thanks for listening and see you soon.",
};
const labels: Record<Mode, [string, string, string[]]> = {
  story: ["Your story", "Generate video", ["Splitting into scenes", "Recording voiceover", "Creating clips", "Adding subtitles"]],
  prompt: ["Your idea", "Make video", ["Refining the prompt", "Planning shots", "Rendering frames", "Joining the video"]],
  shorts: ["Transcript of a long video", "Find Shorts", ["Transcribing", "Picking the best moments", "Cropping to 9:16", "Writing captions"]],
};

/** A simplified, in-browser stand-in for the real pipeline. */
function plan(mode: Mode, text: string): string[] {
  const sentences = text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  if (mode === "prompt") {
    const idea = text.trim().replace(/[.!?]+$/, "");
    return [`Wide shot: ${idea}, cinematic lighting.`, `Closer view of ${idea}, slow camera move.`, `Final frame: ${idea}, warm colours.`];
  }
  if (mode === "shorts") return [...sentences].sort((a, b) => b.length - a.length).slice(0, 3);
  return sentences.slice(0, 6);
}

export default function VideoDemo({ mode }: { mode: Mode }) {
  const [label, button, steps] = labels[mode];
  const [text, setText] = useState(samples[mode]);
  const [step, setStep] = useState(-1);
  const [scenes, setScenes] = useState<string[]>([]);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voice, setVoice] = useState(false);
  const timers = useRef<number[]>([]);
  const clear = () => { timers.current.forEach(window.clearTimeout); timers.current = []; };
  useEffect(() => () => { clear(); window.speechSynthesis?.cancel(); }, []);

  function start() {
    clear(); window.speechSynthesis?.cancel(); setScenes([]); setPlaying(false); setAt(0); setStep(0);
    steps.forEach((_, i) => timers.current.push(window.setTimeout(() => {
      setStep(i + 1);
      if (i === steps.length - 1) { setScenes(plan(mode, text)); setPlaying(true); }
    }, (i + 1) * 800)));
  }

  useEffect(() => {
    if (!playing || !scenes.length) return;
    if (voice && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(scenes[at]));
    }
    const t = window.setTimeout(() => setAt((n) => (n + 1) % scenes.length), Math.max(2600, scenes[at].split(" ").length * 380));
    return () => window.clearTimeout(t);
  }, [playing, at, scenes, voice]);

  const words = scenes[at]?.split(" ") ?? [];
  return (
    <div className="card dm">
      <label className="dm-label">{label}<textarea rows={mode === "prompt" ? 2 : 4} value={text} onChange={(e) => setText(e.target.value)} /></label>
      <div className="actions">
        <button className="btn primary" disabled={!text.trim() || (step >= 0 && step < steps.length)} onClick={start}>{button}</button>
        {scenes.length > 0 && <button className="btn" onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>}
        {scenes.length > 0 && <button className="btn" aria-pressed={voice} onClick={() => { window.speechSynthesis?.cancel(); setVoice((v) => !v); }}>Voice: {voice ? "on" : "off"}</button>}
      </div>
      {step >= 0 && (
        <ol className="dm-steps">
          {steps.map((s, i) => <li key={s} className={step > i ? "done" : step === i ? "now" : ""}>{s}</li>)}
        </ol>
      )}
      {scenes.length > 0 && (
        <>
          <div className={mode === "shorts" ? "dm-screen tall" : "dm-screen"}>
            <AnimatePresence mode="popLayout">
              <motion.div key={at} className={`dm-art a${at % 3}`} initial={{ opacity: 0, scale: 1.25 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
                <i /><i /><i />
              </motion.div>
            </AnimatePresence>
            <p className="dm-caption" key={`c${at}`}>{words.map((w, i) => <span key={i} style={{ animationDelay: `${i * 0.22}s` }}>{w} </span>)}</p>
          </div>
          <ol className="dm-scenes">
            {scenes.map((s, i) => <li key={i}><button className={i === at ? "on" : ""} onClick={() => setAt(i)}><b>{mode === "shorts" ? "Short" : "Scene"} {i + 1}</b>{s}</button></li>)}
          </ol>
        </>
      )}
    </div>
  );
}
