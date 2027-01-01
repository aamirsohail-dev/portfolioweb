"use client";
import { useState, type FormEvent } from "react";
import Swal from "sweetalert2";
import { profile, services } from "@/lib/data";

// Free Web3Forms access key (https://web3forms.com). It is meant to be public.
const key = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;

// Popup styled with the site's theme colours, so it follows dark and light mode.
const popup = (icon: "success" | "error", title: string, text: string) =>
  Swal.fire({ icon, title, text, background: "var(--bg)", color: "var(--text)", confirmButtonColor: "var(--a)" });

export default function ContactForm() {
  const [sending, setSending] = useState(false);

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const subject = `${data.service} enquiry from ${data.name}`;

    // Without a key, fall back to opening the visitor's email app.
    if (!key) {
      const body = `${data.message}\n\n${data.name}\n${data.email}`;
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return;
    }

    setSending(true);
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, access_key: key, subject }),
      });
      const result = await res.json();
      if (!result.success) throw new Error();
      form.reset();
      popup("success", "Message sent!", "I'll get back to you soon.");
    } catch {
      popup("error", "Message not sent", `Please email ${profile.email}.`);
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={send} className="card form">
      <input name="name" placeholder="Your name" aria-label="Your name" required />
      <input name="email" type="email" placeholder="Your email" aria-label="Your email" required />
      <select name="service" aria-label="Service">{services.map((s) => <option key={s.slug}>{s.title}</option>)}</select>
      <textarea name="message" rows={6} placeholder="Tell me about your project" aria-label="Message" required />
      {/* Spam trap: people never see it, bots tick it. */}
      <input type="checkbox" name="botcheck" tabIndex={-1} aria-hidden="true" style={{ display: "none" }} />
      <button className="btn primary" type="submit" disabled={sending}>
        {sending ? "Sending..." : "Send message"}
      </button>
    </form>
  );
}
