"use client";
import { useState } from "react";

const stages = [
  ["Understand the request", "Find the desired outcome, the affected screen or feature, and the constraints.", ["✔ Outcome: visitors can book a time slot", "✔ Acceptance criteria written down", "? One short question only if guessing is risky"]],
  ["Inspect the project", "Read the structure, README, manifests and existing conventions before editing.", ["✔ Framework confirmed from package.json", "✔ Existing form components found", "✔ Git status checked"]],
  ["Make a small, complete change", "Follow the project's own style and keep the change focused.", ["+ booking form", "+ validation and error states", "~ no unrelated files touched"]],
  ["Verify and explain", "Test it, and only report what was actually observed.", ["✔ build passed", "✔ checked on a narrow screen", "→ summary of what changed and why"]],
] as const;

export default function SkillDemo() {
  const [i, setI] = useState(0);
  return (
    <div className="card dm">
      <p className="dm-label">Example request: “Add a booking form to the site.” Step through how the skill guides an agent.</p>
      <div className="filters">
        {stages.map(([name], n) => <button key={name} className={n === i ? "btn primary" : "btn"} aria-pressed={n === i} onClick={() => setI(n)}>{n + 1}. {name}</button>)}
      </div>
      <p>{stages[i][1]}</p>
      <pre className="dm-term" key={i}>{stages[i][2].map((l, n) => <span key={l} style={{ animationDelay: `${n * 0.35}s` }}>{l}</span>)}</pre>
    </div>
  );
}
