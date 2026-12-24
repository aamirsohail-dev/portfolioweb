import type { Metadata } from "next";
import { PageHero } from "@/components/blocks";
import ContactForm from "@/components/ContactForm";
import { Tilt } from "@/components/motion";
import Scroll3D from "@/components/Scroll3D";
import { profile } from "@/lib/data";

export const metadata: Metadata = { title: "Contact" };

const items = [
  ["Email", profile.email, `mailto:${profile.email}`],
  ["Phone", profile.phone, `tel:${profile.phone.replace(/\s/g, "")}`],
  ["WhatsApp", "Chat with me", `https://wa.me/${profile.phone.replace(/\D/g, "")}`],
  ["Location", profile.location, ""],
];

export default function Contact() {
  return (
    <>
      <PageHero kicker="Contact" title="Let's talk about your project" text="Have a project in mind? Send me a message." art="contact" />
      <section className="wrap split top">
        <div className="contacts">
          {items.map(([label, value, href], i) => (
            <Scroll3D key={label} effect={i % 2 ? "rise" : "left"}>
              <Tilt className="stat"><span>{label}</span>{href ? <a href={href}>{value}</a> : <p>{value}</p>}</Tilt>
            </Scroll3D>
          ))}
        </div>
        <Scroll3D effect="right"><ContactForm /></Scroll3D>
      </section>
    </>
  );
}
