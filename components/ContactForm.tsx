"use client";
import type { FormEvent } from "react";
import { profile, services } from "@/lib/data";

export default function ContactForm() {
  // No server needed: opens the visitor's email app with the message filled in.
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const subject = encodeURIComponent(`${f.get("service")} enquiry from ${f.get("name")}`);
    const body = encodeURIComponent(`${f.get("message")}\n\n${f.get("name")}\n${f.get("email")}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };
  return (
    <form onSubmit={send} className="card form">
      <input name="name" placeholder="Your name" aria-label="Your name" required />
      <input name="email" type="email" placeholder="Your email" aria-label="Your email" required />
      <select name="service" aria-label="Service">{services.map((s) => <option key={s.slug}>{s.title}</option>)}</select>
      <textarea name="message" rows={6} placeholder="Tell me about your project" aria-label="Message" required />
      <button className="btn primary" type="submit">Send message</button>
    </form>
  );
}
