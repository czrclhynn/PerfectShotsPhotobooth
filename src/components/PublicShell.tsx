import { useState, type ReactNode } from "react";
import logo from "@/imports/image.png";
import { useCatalog } from "@/lib/api";
export const navItems = [
  ["home", "Home"],
  ["packages", "Packages"],
  ["layouts", "Layouts"],
  ["samples", "Samples"],
  ["how-it-works", "How It Works"],
  ["feedback", "Feedback"],
  ["faq", "FAQ"],
];
export function PublicHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="ps-header">
      <div>
        <a className="ps-logo" href="#/home" aria-label="Perfect Shots home">
          <img src={logo} alt="Perfect Shots Photobooth PH" />
        </a>
        <nav aria-label="Main navigation" className={open ? "is-open" : ""}>
          {navItems.map(([id, label]) => (
            <a
              key={id}
              href={"#/" + id}
              onClick={() => setOpen(false)}
              aria-current={location.hash === "#/" + id ? "page" : undefined}
            >
              {label}
            </a>
          ))}
          <a href="#/booking-status" onClick={() => setOpen(false)}>
            Check booking
          </a>
        </nav>
        <a className="ps-book-link" href="#/booking">
          Book now
        </a>
        <button
          className="ps-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "✕" : "☰"}
        </button>
      </div>
    </header>
  );
}
export function PublicFooter() {
  const { data } = useCatalog();
  return (
    <footer className="ps-footer">
      <div>
        <img src={logo} alt="Perfect Shots" />
        <p>Making memories louder since 2022.</p>
      </div>
      <nav aria-label="Footer navigation">
        <a href="#/booking-status">Check booking</a>
        <a href="#/terms">Terms & privacy</a>
        <a href="#/faq">FAQ</a>
        <a href="#/admin">Admin</a>
      </nav>
      <div>
        {data.settings.phone && <a href={"tel:" + data.settings.phone}>{data.settings.phone}</a>}
        {data.settings.facebook && (
          <a href={data.settings.facebook} target="_blank" rel="noreferrer">
            Facebook ↗
          </a>
        )}
        <small>
          © {new Date().getFullYear()} {data.settings.businessName}
        </small>
      </div>
    </footer>
  );
}
export default function PublicShell({
  title,
  eyebrow,
  description,
  children,
}: {
  title: string;
  eyebrow: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="ps-public">
      <PublicHeader />
      <main tabIndex={-1} id="main-content">
        <section className="ps-page-hero halftone-bg">
          <span>{eyebrow}</span>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </section>
        <div className="ps-page-content">{children}</div>
      </main>
      <PublicFooter />
    </div>
  );
}
