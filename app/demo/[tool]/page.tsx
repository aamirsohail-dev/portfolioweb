import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BackgroundRemover from "@/components/demos/BackgroundRemover";
import SkillDemo from "@/components/demos/SkillDemo";
import VideoDemo from "@/components/demos/VideoDemo";
import { lab } from "@/lib/data";

const demos = {
  "background-studio": { note: "This runs a real AI model inside your browser. The full app uses its own server.", view: <BackgroundRemover /> },
  "localai-video-studio": { note: "Interactive demo: the steps and video are simulated. The real tool runs AI models on a local PC.", view: <VideoDemo mode="story" /> },
  "shorts-studio": { note: "Interactive demo: the clip picking is simplified and no video is processed. The real tool uses Whisper on a local PC.", view: <VideoDemo mode="shorts" /> },
  "prompt-to-video": { note: "Interactive demo: the refining and video are simulated. The real tool runs a language model on a local PC.", view: <VideoDemo mode="prompt" /> },
  "ai-vibe-coding-assistant": { note: "A walkthrough of the skill's workflow with an example request.", view: <SkillDemo /> },
};
// why the real tools are not hosted online
const local: Record<string, [string, string][]> = {
  "localai-video-studio": [
    ["Heavy GPU work", "Making video clips with AI needs a graphics card for minutes at a time. It is tuned for a 4 GB card, at about 3 to 8 minutes per clip."],
    ["No per-video fees", "The language and video models run on your own machine, so there are no paid APIs or credits."],
    ["Your ideas stay with you", "Stories and finished videos are kept on your PC, with no telemetry. Only the voiceover uses an online voice service."],
  ],
  "shorts-studio": [
    ["Large video files", "Long recordings are processed where they already are, without uploading gigabytes to a server first."],
    ["No per-minute fees", "Whisper transcribes on your own computer, so long videos cost nothing extra."],
    ["Private until you publish", "Footage stays on your PC, and only the Shorts you choose are sent to your own YouTube channel."],
  ],
  "prompt-to-video": [
    ["Needs real computing power", "Running a language model and making video is too heavy for free web hosting."],
    ["No usage fees", "The language model runs locally through Ollama, so you can try as many prompts as you like."],
    ["Private prompts", "Your ideas are refined on your own machine and are not sent to a chat service."],
  ],
};

const slugOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

type Props = { params: Promise<{ tool: string }> };
export const generateStaticParams = () => Object.keys(demos).map((tool) => ({ tool }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool } = await params;
  return { title: `${lab.find((l) => slugOf(l.name) === tool)?.name} demo` };
}

export default async function Demo({ params }: Props) {
  const { tool } = await params;
  const demo = demos[tool as keyof typeof demos];
  const item = lab.find((l) => slugOf(l.name) === tool);
  if (!demo || !item) notFound();
  return (
    <section className="wrap dm-page">
      <p className="kicker">{item.kind}</p>
      <h1>{item.name}</h1>
      <p className="lead">{item.text}</p>
      <p className="dm-note">{demo.note}</p>
      {demo.view}
      {local[tool] && (
        <>
          <h2 className="dm-why">Why it runs on your own PC</h2>
          <div className="grid">
            {local[tool].map(([title, text]) => <div key={title} className="card dm-reason"><h3>{title}</h3><p>{text}</p></div>)}
          </div>
        </>
      )}
      <div className="actions">
        <Link className="btn" href="/lab">← All tools</Link>
        {item.code && <a className="btn" href={item.code} target="_blank" rel="noreferrer">View code on GitHub ↗</a>}
      </div>
    </section>
  );
}
