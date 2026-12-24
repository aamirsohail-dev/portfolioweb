import Link from "next/link";
export default function NotFound() {
  return (
    <section className="wrap page-hero">
      <div><h1>Page not found.</h1><p className="lead">That page does not exist.</p><Link className="btn primary" href="/">Go home</Link></div>
    </section>
  );
}
