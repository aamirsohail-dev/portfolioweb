// All site content lives here. Edit this file to update the portfolio.
export const profile = {
  name: "Aamir Sohail",
  role: "Full-Stack Web Developer",
  email: "aamirwebdev321@gmail.com",
  phone: "+92 323 7400856",
  location: "Islamabad, Pakistan",
  intro: "I build web apps, SaaS platforms and AI-powered tools with Next.js, React, Laravel and Python.",
  about:
    "I have over 3 years of experience designing and developing websites and web applications. Today my work spans business platforms, SEO tooling, desktop apps and AI automation, with a strong focus on clean code, performance and user experience.",
};

export const socials = [
  { label: "GitHub", url: "https://github.com/aamirsohail-dev" },
  { label: "YouTube", url: "https://www.youtube.com/@CodeStudioByAamir" },
  { label: "Facebook", url: "https://www.facebook.com/profile.php?id=100014497779747" },
];

export const stats = [
  { value: 3, suffix: "+", label: "Years of experience" },
  { value: 100, suffix: "+", label: "Satisfied clients" },
  { value: 150, suffix: "+", label: "Finished projects" },
  { value: 3, suffix: "", label: "Awards" },
];

export const tech = ["Next.js", "React", "TypeScript", "Laravel", "Python", "Django", "FastAPI", "Electron", "Tailwind CSS", "Docker", "Redis", "OpenAI"];

export const skills = [
  { group: "Front-end", items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Livewire", "Alpine.js", "Redux Toolkit", "Framer Motion"] },
  { group: "Back-end", items: ["Laravel", "PHP", "Node.js", "Python", "Django", "FastAPI", "REST APIs", "Realtime (Reverb, Pusher)"] },
  { group: "Data & DevOps", items: ["MySQL / MariaDB", "PostgreSQL", "Prisma", "Redis", "Celery", "Docker", "AWS S3"] },
  { group: "AI & Automation", items: ["OpenAI API", "Claude API", "Gemini API", "Ollama (local LLMs)", "Whisper", "Playwright"] },
  { group: "Apps & Integrations", items: ["Electron desktop apps", "Stripe", "Microsoft sign-in", "Web push", "WordPress"] },
  { group: "Design", items: ["UI/UX", "Figma", "Photoshop"] },
];

export const services = [
  { slug: "web-apps", title: "Web Apps & SaaS", text: "Business platforms built with Next.js, Laravel or Django.", points: ["Accounts, roles and permissions", "Payments and subscriptions", "Realtime updates and notifications"] },
  { slug: "ai", title: "AI Integration & Automation", text: "Put AI to work inside your product and daily workflows.", points: ["Chat and content features using AI APIs", "Local AI options that keep data on your machines", "Automated pipelines for repetitive work"] },
  { slug: "web-design", title: "Custom Web Design", text: "Bespoke designs tailored to your brand and goals.", points: ["Visual direction matched to your brand", "Page layouts and design system", "Clickable preview before development"] },
  { slug: "responsive", title: "Responsive Websites", text: "Seamless experiences on every screen size.", points: ["Mobile-first layouts", "Tested across screen sizes and browsers", "Touch-friendly navigation"] },
  { slug: "ui-ux", title: "UI/UX Design", text: "Intuitive, attractive interfaces designed in Figma and Photoshop.", points: ["User flows and wireframes", "High-fidelity Figma screens", "Developer-ready handoff"] },
  { slug: "performance", title: "Performance Boost", text: "Faster websites and a better user experience.", points: ["Speed audit of your current site", "Image, script and font optimisation", "Core Web Vitals improvements"] },
  { slug: "back-end", title: "Back-End Development", text: "Robust, scalable server solutions with Node.js, PHP and Laravel.", points: ["APIs and database design", "Authentication and roles", "Third-party integrations"] },
  { slug: "dashboards", title: "Dashboards", text: "Efficient management and analytics through custom dashboards.", points: ["Admin panels", "Charts and reports", "Role-based access"] },
  { slug: "multilingual", title: "Multilingual Sites", text: "Websites that speak your global audience's languages.", points: ["Language switching", "Right-to-left support", "Search-friendly language URLs"] },
];

export const process = [
  { title: "Discover", text: "We talk about your goals, audience and what success looks like." },
  { title: "Design", text: "Wireframes first, then polished screens you can review and comment on." },
  { title: "Build", text: "Clean, responsive code, with progress you can see as it grows." },
  { title: "Launch", text: "Testing, speed checks, deployment and a handover you understand." },
];

export const faqs = [
  { q: "What do you need from me to start?", a: "A short description of your business, your goals, and any sites you like. Logos and content help but can follow." },
  { q: "Can you redesign an existing website?", a: "Yes. I can keep your content and rebuild the design, speed and mobile experience." },
  { q: "Do you work with clients outside Pakistan?", a: "Yes. I work remotely with clients in other countries." },
];

export const timeline = [
  { when: "2023 – 2024", title: "Best Employee of the Year", place: "Award" },
  { when: "2019 – 2023", title: "BS Computer Science", place: "FUUAST, Islamabad" },
  { when: "2016 – 2018", title: "FSc Pre-Engineering", place: "Intermediate" },
];

const client = (slug: string, name: string, category: string, n: number, url: string, summary: string) =>
  ({ slug, name, category, image: `/work/p-${n}.webp`, url, summary });

export const projects = [
  client("potolo", "Potolo", "E-commerce", 13, "https://potolo.com/", "One account for food, groceries, shopping and rides, with ordering from restaurants and local stores."),
  client("xoblack", "XOBLACK", "E-commerce", 14, "https://xoblack.com/", "Social marketplace for Black-owned businesses, events, creators, products and community."),
  client("eeb-cleaning", "EEB Cleaning Services", "Business", 15, "https://eebcleaningservices.com/", "Booking website for residential and commercial cleaning services in New York."),
  client("nashville-locksmiths", "Nashville Locksmiths", "Business", 18, "https://nashville-locksmith-v2-test.alluresoftware.chatgpt.site/", "Website for a 24/7 locksmith service for homes, offices and vehicles in Nashville, Tennessee."),
  client("quickworx", "QuickworX", "SaaS", 16, "https://quickworx.io/", "All-in-one HR platform for management, organisation and payroll, with time, leave and shift tracking."),
  client("rankmetrics", "Rankmetrics", "Business", 17, "https://rankmetrics.ai/", "Website for Rank Metrics, a digital marketing and SEO brand."),
  client("smartshifts", "SmartShifts", "Business", 1, "https://smartshifts.co.uk/", "Website for an on-demand temp staffing platform serving employers, agencies and freelancers."),
  client("seyyah-mobile", "Seyyah Mobile", "Travel", 6, "https://seyyahmobile.com/", "Travel eSIM website where visitors pick a country and data plan."),
  client("abbeds-north", "Abbeds North", "E-commerce", 5, "https://abbedsnorth.com/", "Online store for beds with product browsing, search and cart."),
  client("playaxis", "PlayAxis", "Business", 2, "https://play-axis.com/", "Website for a game studio presenting its games and services."),
  client("gigxcoin", "GigXCoin", "Business", 3, "https://chic-cocada-97ff14.netlify.app/", "Dark landing page for a cryptocurrency aimed at toll and EV-charging payments."),
  client("dine-delights", "Dine Delights", "Food", 4, "https://dazzling-conkies-ade79b.netlify.app/home", "Restaurant website with menu, blog and shop sections."),
  client("tour-operator", "Tour Operator", "Travel", 7, "https://superb-basbousa-376643.netlify.app/", "Italian-language tour operator site with destinations and offers."),
  client("shop-the-waffle", "Shop The Waffle", "Food", 8, "https://shopthewaffle.com/", "Food service website with services, reviews and FAQ."),
  client("wiggle-that-bag", "Wiggle That Bag", "Food", 9, "http://wigglethatbag.com/", "Healthy meals website with gallery and reviews."),
  client("tote-me-crazy", "Tote Me Crazy", "Food", 10, "https://totemecrazy.com/", "Elegant restaurant website with a gallery-led design."),
  client("healthfit-hustlers", "HealthFit Hustlers", "Fitness", 11, "https://healthfithustlers.com/", "Fitness website with a bold, high-energy landing page."),
  client("fresh-flavors", "Fresh Flavors", "Food", 12, "https://relaxed-concha-2eb578.netlify.app/", "Food ordering landing page built around a quick checkout message."),
];

// Products and tools. Set show: false to hide one from the site.
export type LabItem = { show: boolean; name: string; kind: string; text: string; tags: string[]; image?: string; code?: string; demo?: string; url?: string };
export const lab: LabItem[] = [
  { show: true, name: "QuickworX", image: "/lab/quickworx.webp", url: "https://quickworx.io/", kind: "HR platform", text: "One platform for hiring, people, time, pay and work, with a desktop task app.", tags: ["Laravel", "Next.js", "Electron"] },
  { show: true, name: "Rankmetrics", image: "/lab/rankmetrics.webp", url: "https://rankmetrics.ai/", kind: "SEO tool", text: "A web tool for auditing content and search performance.", tags: ["Next.js", "Django", "Celery"] },
  { show: true, name: "Background Studio", demo: "/demo/background-studio", code: "https://github.com/aamirsohail-dev/BgRemovalPython", image: "/lab/bgstudio.webp", kind: "Image tool", text: "A web app for removing image backgrounds.", tags: ["Laravel", "Docker", "Alpine.js"] },
  { show: true, name: "QR Code Generator", url: "https://aamirsohail-dev.github.io/QrCode/", code: "https://github.com/aamirsohail-dev/QrCode", image: "/lab/qr.webp", kind: "Web utility", text: "A free in-browser QR code generator website.", tags: ["HTML", "JavaScript"] },
  { show: true, name: "LocalAI Video Studio", demo: "/demo/localai-video-studio", code: "https://github.com/aamirsohail-dev/AIAuto-Video-Genration", image: "/lab/localai.webp", kind: "AI video", text: "Turns a prompt into scenes, voiceover and subtitled video on your own PC.", tags: ["FastAPI", "React", "Local AI"] },
  { show: true, name: "Shorts Studio", demo: "/demo/shorts-studio", image: "/lab/shorts.webp", kind: "Automation", text: "Turns long videos into captioned vertical shorts with metadata.", tags: ["Python", "Whisper", "Flask"] },
  { show: true, name: "Prompt to Video", demo: "/demo/prompt-to-video", image: "/lab/prompt.webp", kind: "AI pipeline", text: "Refines a prompt with a local language model and turns it into video.", tags: ["Next.js", "FastAPI", "Ollama"] },
  { show: true, name: "AI Vibe Coding Assistant", demo: "/demo/ai-vibe-coding-assistant", code: "https://github.com/aamirsohail-dev/ai-vibe-coding-assistant", image: "/lab/vibe.webp", kind: "Agent skill", text: "A reusable skill for structured AI-assisted software development.", tags: ["AI agents"] },
  { show: true, name: "Scroll Animation Snippets", url: "https://aamirsohail-dev.github.io/wordpressScrollAnimationSnippets/", code: "https://github.com/aamirsohail-dev/wordpressScrollAnimationSnippets", image: "/lab/scroll.webp", kind: "WordPress", text: "Drop-in scroll animations for WordPress themes.", tags: ["WordPress", "CSS"] },
];
