"use client";
import type { ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";

/** One floating piece: flies in from its own direction, then keeps gently hovering. */
function Bit({ build, from, z, className, order, children }: { build: MotionValue<number>; from: [number, number]; z: number; className: string; order: number; children?: ReactNode }) {
  const range = [order * 0.09, Math.min(1, order * 0.09 + 0.55)];
  const x = useTransform(build, range, [from[0], 0]);
  const y = useTransform(build, range, [from[1], 0]);
  const rotate = useTransform(build, range, [from[0] > 0 ? 25 : -25, 0]);
  const opacity = useTransform(build, range, [0, 1]);
  return (
    <motion.div className={`bit ${className}`} style={{ x, y, z, rotate, opacity }}>
      <div className="hover" style={{ animationDelay: `${-order * 0.7}s` }}>{children}</div>
    </motion.div>
  );
}

function WebApps({ build }: { build: MotionValue<number> }) {
  return (
    <>
      <Bit build={build} from={[-260, 80]} z={0} order={0} className="glass w-main">
        <small>Monthly overview</small>
        <div className="bars">{[38, 55, 46, 70, 62, 86, 74, 96].map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${i * 0.12}s` }} />)}</div>
      </Bit>
      <Bit build={build} from={[220, -160]} z={90} order={1} className="glass w-pay"><small>Payment</small><b>Received ✓</b></Bit>
      <Bit build={build} from={[260, 140]} z={60} order={2} className="glass w-users">
        <small>Team online</small>
        <div className="faces"><i /><i /><i /><i /><em>+8</em></div>
      </Bit>
      <Bit build={build} from={[-200, -200]} z={130} order={3} className="glass w-toast">🔔 New order just now</Bit>
    </>
  );
}

function Ai({ build }: { build: MotionValue<number> }) {
  const scale = useTransform(build, [0, 0.6], [0.2, 1]);
  return (
    <>
      <motion.div className="core" style={{ scale }}>
        <i className="halo" /><i className="ring r1"><em /></i><i className="ring r2"><em /></i><i className="ring r3"><em /></i>
        <b>AI</b>
      </motion.div>
      {[
        ["Emails", -230, -130], ["Reports", 230, -90], ["Support", -210, 130], ["Data entry", 210, 150],
      ].map(([label, x, y], i) => (
        <Bit key={label} build={build} from={[Number(x), Number(y)]} z={70} order={i + 1} className={`glass node n${i}`}>{label} <span>✓</span></Bit>
      ))}
    </>
  );
}

function Desktop({ build }: { build: MotionValue<number> }) {
  return (
    <>
      <Bit build={build} from={[0, 220]} z={0} order={0} className="monitor">
        <div className="mon-screen"><div className="dock"><i /><i /><i /><i /></div></div>
        <div className="neck" /><div className="foot" />
      </Bit>
      {[
        { cls: "win1", from: [-260, -40], z: 80, title: "Tasks", rows: ["Design review", "Ship build", "Reply to client"] },
        { cls: "win2", from: [260, -130], z: 150, title: "Timer", rows: ["02:14:36"] },
        { cls: "win3", from: [220, 160], z: 110, title: "Alerts", rows: ["Build finished", "2 new mentions"] },
      ].map((w, i) => (
        <Bit key={w.title} build={build} from={w.from as [number, number]} z={w.z} order={i + 2} className={`window-mini ${w.cls}`}>
          <header><i /><i /><i /><b>{w.title}</b></header>
          {w.rows.map((r) => <p key={r}>{r}</p>)}
        </Bit>
      ))}
    </>
  );
}

const scenes = [WebApps, Ai, Desktop];

export default function ExpertiseArt({ i, p, at }: { i: number; p: MotionValue<number>; at: number }) {
  const build = useTransform(p, i ? [at - 0.08, at + 0.14] : [-0.12, 0.12], [0, 1]);
  const rotateY = useTransform(p, [at - 0.1, at + 0.34], [-26, 20]);
  const rotateX = useTransform(p, [at - 0.1, at + 0.34], [14, -4]);
  const Scene = scenes[i];
  return (
    <div className="art" aria-hidden="true">
      <motion.div className="art3d" style={{ rotateY, rotateX }}><Scene build={build} /></motion.div>
    </div>
  );
}
