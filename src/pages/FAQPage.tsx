import { PublicHeader, PublicFooter } from "@/components/PublicShell";
import { useCatalog } from "@/lib/api";
import { money } from "@/lib/types";
import { useState, useMemo } from "react";

/* ══════════════════════════════════════════
   DATA
══════════════════════════════════════════ */

type Category =
  | "Booking"
  | "Packages"
  | "Layouts"
  | "Transportation"
  | "Event Day"
  | "Cancellation"
  | "Payments";

interface FAQ {
  id: string;

  category: Category;

  q: string;

  a: string | React.ReactNode;
}

const BASE_FAQS: FAQ[] = [
  /* ── BOOKING ── */

  {
    id: "b1",

    category: "Booking",

    q: "Do I need an account to book?",

    a: "No account needed! Simply fill out our booking form with your event details, choose your preferred package, and submit. Our team will reach out within 24 hours to confirm availability and walk you through the next steps.",
  },

  {
    id: "b2",

    category: "Booking",

    q: "Is my booking automatically confirmed?",

    a: "No — submitting a booking request does not automatically confirm your reservation. Your slot is only secured after our team reviews availability and you complete the required reservation deposit. You'll receive a confirmation via Viber or SMS once everything is set.",
  },

  {
    id: "b3",

    category: "Booking",

    q: "What happens after I submit a booking?",

    a: "After submitting, your booking enters PENDING status. Our team checks date availability and reaches out within 24 hours. Once confirmed, you'll receive booking details and payment instructions. You can track your booking status anytime using your reference number at our Check Booking page — no account required.",
  },

  {
    id: "b4",

    category: "Booking",

    q: "Can I reschedule?",

    a: "Rescheduling is allowed subject to availability. Please notify us at least 5 days before your event date to avoid rescheduling fees. Last-minute changes (within 48 hours of the event) may incur an additional fee or result in cancellation of the booking.",
  },

  /* ── PACKAGES ── */

  {
    id: "p1",

    category: "Packages",

    q: "How much does the photobooth cost?",

    a: "See the current catalog for prices and inclusions.",
  },

  /* ── LAYOUTS ── */

  {
    id: "l1",

    category: "Layouts",

    q: "Can I upload my own layout?",

    a: "Absolutely. Mention your own custom layout design in the booking notes. The team will coordinate file delivery after review. Our team will review it to confirm it meets our print specifications. If any adjustments are needed, we'll coordinate with you before the event.",
  },

  {
    id: "l2",

    category: "Layouts",

    q: "Can I upload celebrant photos?",

    a: "Yes! Mention your photos in your booking notes; our team will coordinate file delivery after review. Our designers will incorporate them into your custom layout, making each print a personalized keepsake for your guests.",
  },

  {
    id: "l3",

    category: "Layouts",

    q: "Can I request a text-only layout?",

    a: "Yes — if you'd prefer a clean, text-only layout without photos, that option is available in our booking flow. Our team will style it according to your event theme and any preferences you specify.",
  },

  /* ── TRANSPORTATION ── */

  {
    id: "t1",

    category: "Transportation",

    q: "Is transportation free?",

    a: "Transportation is free for events within our covered Metro Manila areas. Events outside the covered zones are subject to a transportation fee starting at ₱300, depending on distance.",
  },

  {
    id: "t2",

    category: "Transportation",

    q: "What areas have free transportation?",

    a: "Free transportation covers: Quezon City, Caloocan, Valenzuela, Malabon, Manila, BGC, Taguig, Ortigas, Pasig, Cainta, San Mateo, Taytay, Meycauayan, Antipolo (lower), Fairview, North & South Caloocan, and Pasay.",
  },

  {
    id: "t3",

    category: "Transportation",

    q: "How much is transportation outside Metro Manila?",

    a: "Transportation fees for areas outside our free coverage zone start at ₱300 and vary based on the specific location. Exact fees will be confirmed by our team during the booking review. Enter your event address in the booking form and our system will give you an instant estimate.",
  },

  /* ── EVENT DAY ── */

  {
    id: "e1",

    category: "Event Day",

    q: "What happens if I need overtime?",

    a: "See the current add-ons for coverage extensions.",
  },

  /* ── CANCELLATION ── */

  {
    id: "c1",

    category: "Cancellation",

    q: "What is your cancellation policy?",

    a: "Cancellations made at least 7 days before the event may be eligible for a partial refund of the reservation deposit, subject to our terms. Cancellations within 48 hours of the event are non-refundable. Please reach out to us as early as possible if you need to cancel.",
  },

  /* ── PAYMENTS ── */

  {
    id: "pay1",

    category: "Payments",

    q: "Do I need to pay upfront?",

    a: "Do not pay until your booking is officially confirmed by our team. Once confirmed, a reservation deposit is required to secure your slot. Full payment details will be provided during the confirmation process. We accept GCash, bank transfer, and other convenient payment methods.",
  },
];

const CATEGORIES: Category[] = [
  "Booking",
  "Packages",
  "Layouts",
  "Transportation",
  "Event Day",
  "Cancellation",
  "Payments",
];

const CAT_ICONS: Record<Category, React.ReactNode> = {
  Booking: (
    <path
      d="M8 2H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-4-6zM8 2v6h6"
      strokeWidth="1.3"
    />
  ),

  Packages: (
    <>
      <rect x="2" y="7" width="20" height="14" strokeWidth="1.3" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" strokeWidth="1.3" />
      <line x1="12" y1="12" x2="12" y2="16" strokeWidth="1.3" />
      <line x1="10" y1="14" x2="14" y2="14" strokeWidth="1.3" />
    </>
  ),

  Layouts: (
    <>
      <rect x="3" y="3" width="18" height="18" strokeWidth="1.3" />
      <line x1="3" y1="9" x2="21" y2="9" strokeWidth="1.3" />
      <line x1="9" y1="21" x2="9" y2="9" strokeWidth="1.3" />
    </>
  ),

  Transportation: (
    <>
      <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v9a2 2 0 0 1-2 2h-3" strokeWidth="1.3" />
      <circle cx="7.5" cy="17.5" r="2.5" strokeWidth="1.3" />
      <circle cx="17.5" cy="17.5" r="2.5" strokeWidth="1.3" />
    </>
  ),

  "Event Day": (
    <>
      <circle cx="12" cy="12" r="10" strokeWidth="1.3" />
      <polyline points="12,6 12,12 16,14" strokeWidth="1.3" />
    </>
  ),

  Cancellation: (
    <>
      <circle cx="12" cy="12" r="10" strokeWidth="1.3" />
      <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" strokeWidth="1.3" />
    </>
  ),

  Payments: (
    <>
      <rect x="1" y="4" width="22" height="16" rx="2" strokeWidth="1.3" />
      <line x1="1" y1="10" x2="23" y2="10" strokeWidth="1.3" />
    </>
  ),
};

/* ══════════════════════════════════════════
   ACCORDION ITEM
══════════════════════════════════════════ */

function AccordionItem({
  faq,

  open,

  onToggle,

  index,
}: {
  faq: FAQ;

  open: boolean;

  onToggle: () => void;

  index: number;
}) {
  const lines = typeof faq.a === "string" ? faq.a.split("\n") : null;

  return (
    <div
      style={{
        borderBottom: "1px solid rgba(255,255,255,0.07)",

        background: open ? "rgba(255,255,255,0.025)" : "transparent",

        transition: "background 0.2s",
      }}
    >
      <button
        onClick={onToggle}
        style={{
          width: "100%",

          display: "flex",

          alignItems: "center",

          gap: "1.25rem",

          padding: "1.35rem 1.5rem",

          background: "none",

          border: "none",

          cursor: "pointer",

          textAlign: "left",
        }}
        aria-expanded={open}
      >
        {/* index number */}
        <span
          style={{
            fontFamily: "'Anton',sans-serif",

            fontSize: "0.9rem",

            letterSpacing: "0.06em",

            color: open ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.15)",

            flexShrink: 0,

            width: 28,

            transition: "color 0.2s",
          }}
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        {/* question */}
        <span
          style={{
            fontFamily: "'Barlow Condensed',sans-serif",

            fontWeight: 700,

            fontSize: "clamp(0.95rem,2.5vw,1.15rem)",

            letterSpacing: "0.04em",

            color: open ? "#f0ece3" : "rgba(255,255,255,0.72)",

            flex: 1,

            lineHeight: 1.35,

            transition: "color 0.2s",
          }}
        >
          {faq.q}
        </span>

        {/* chevron */}
        <div
          style={{
            flexShrink: 0,

            width: 28,

            height: 28,

            border: `1px solid ${open ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.08)"}`,

            display: "flex",

            alignItems: "center",

            justifyContent: "center",

            transition: "border-color 0.2s, transform 0.25s",

            transform: open ? "rotate(45deg)" : "rotate(0deg)",
          }}
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            fill="none"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="1.5"
          >
            <line x1="5" y1="1" x2="5" y2="9" />
            <line x1="1" y1="5" x2="9" y2="5" />
          </svg>
        </div>
      </button>

      {/* answer */}
      <div
        style={{
          display: "grid",

          gridTemplateRows: open ? "1fr" : "0fr",

          transition: "grid-template-rows 0.28s ease",
        }}
      >
        <div style={{ overflow: "hidden" }}>
          <div style={{ padding: "0 1.5rem 1.5rem 4rem" }}>
            {lines ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.35rem",
                }}
              >
                {lines.map((line, i) => {
                  if (!line.trim()) return <div key={i} style={{ height: "0.25rem" }} />;

                  const isBullet = line.startsWith("•");

                  return (
                    <p
                      key={i}
                      style={{
                        fontFamily: "'DM Sans',sans-serif",

                        fontSize: "0.88rem",

                        lineHeight: 1.75,

                        color: isBullet ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.48)",

                        margin: 0,

                        paddingLeft: isBullet ? "0.25rem" : 0,
                      }}
                    >
                      {line}
                    </p>
                  );
                })}
              </div>
            ) : (
              faq.a
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════ */

export default function FAQPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const { data } = useCatalog();
  const FAQS = BASE_FAQS.map((f) => ({
    ...f,
    a:
      f.id === "p1"
        ? data.packages.map((p) => p.name + " — " + money(p.price)).join("\n")
        : f.id === "t2"
          ? data.areas
              .filter((a) => a.fee === 0)
              .map((a) => a.name)
              .join(", ")
          : f.id === "c1"
            ? data.terms.content
            : f.id === "pay1"
              ? data.settings.paymentInstructions
              : f.id === "e1"
                ? data.addons.map((a) => a.name + " — " + money(a.price)).join("\n")
                : f.a,
  }));
  const [search, setSearch] = useState("");

  const [activeCategory, setActiveCategory] = useState<Category | "All">("All");

  const [openId, setOpenId] = useState<string | null>("b1");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return FAQS.filter((f) => {
      const matchCat = activeCategory === "All" || f.category === activeCategory;

      const matchQ =
        !q ||
        f.q.toLowerCase().includes(q) ||
        (typeof f.a === "string" && f.a.toLowerCase().includes(q));

      return matchCat && matchQ;
    });
  }, [search, activeCategory, data]);

  /* group filtered by category in order */

  const grouped = useMemo(() => {
    const map = new Map<Category, FAQ[]>();

    for (const c of CATEGORIES) map.set(c, []);

    for (const f of filtered) map.get(f.category)?.push(f);

    return [...map.entries()].filter(([, items]) => items.length > 0);
  }, [filtered]);

  function toggle(id: string) {
    setOpenId((prev) => (prev === id ? null : id));
  }

  return (
    <div
      style={{
        background: "#111010",
        color: "#f0ece3",
        minHeight: "100vh",
        overflowX: "hidden",
      }}
    >
      {/* ── HEADER ── */}
      <PublicHeader />
      <main id="main-content" tabIndex={-1}>
        {/* ── HERO ── */}
        <section
          className="stripe-bg"
          style={{
            padding: "5rem 1.5rem 4rem",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* decorative corner marks */}
          <div
            style={{
              position: "absolute",
              top: 24,
              left: 24,
              opacity: 0.12,
              pointerEvents: "none",
            }}
          >
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              stroke="white"
              strokeWidth="1.5"
            >
              <line x1="0" y1="0" x2="14" y2="0" />
              <line x1="0" y1="0" x2="0" y2="14" />
            </svg>
          </div>
          <div
            style={{
              position: "absolute",
              top: 24,
              right: 24,
              opacity: 0.12,
              pointerEvents: "none",
            }}
          >
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              stroke="white"
              strokeWidth="1.5"
            >
              <line x1="40" y1="0" x2="26" y2="0" />
              <line x1="40" y1="0" x2="40" y2="14" />
            </svg>
          </div>
          <div
            style={{
              position: "absolute",
              bottom: 24,
              left: 24,
              opacity: 0.12,
              pointerEvents: "none",
            }}
          >
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              stroke="white"
              strokeWidth="1.5"
            >
              <line x1="0" y1="40" x2="14" y2="40" />
              <line x1="0" y1="40" x2="0" y2="26" />
            </svg>
          </div>
          <div
            style={{
              position: "absolute",
              bottom: 24,
              right: 24,
              opacity: 0.12,
              pointerEvents: "none",
            }}
          >
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              stroke="white"
              strokeWidth="1.5"
            >
              <line x1="40" y1="40" x2="26" y2="40" />
              <line x1="40" y1="40" x2="40" y2="26" />
            </svg>
          </div>

          <div
            style={{
              maxWidth: 900,
              margin: "0 auto",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: "3rem",
              flexWrap: "wrap",
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: "'Space Mono',monospace",
                  fontSize: "0.68rem",
                  letterSpacing: "0.22em",
                  color: "rgba(255,255,255,0.72)",
                  marginBottom: "1rem",
                }}
              >
                PERFECT SHOTS PHOTOBOOTH PH
              </div>
              <h1
                style={{
                  fontFamily: "'Anton',sans-serif",
                  fontSize: "clamp(3.5rem,9vw,8rem)",
                  lineHeight: 0.88,
                  letterSpacing: "0.02em",
                  margin: 0,
                }}
              >
                <span style={{ display: "block" }}>QUESTIONS?</span>
                <span
                  style={{
                    display: "block",
                    WebkitTextStroke: "2px #f0ece3",
                    color: "transparent",
                  }}
                >
                  WE GOT
                </span>
                <span
                  style={{
                    display: "block",
                    background: "#f0ece3",
                    color: "#111",
                    padding: "0 0.08em",
                    width: "fit-content",
                  }}
                >
                  YOU.
                </span>
              </h1>
            </div>

            {/* quick count */}
            <div
              style={{
                display: "flex",
                gap: "2rem",
                alignItems: "flex-end",
                flexShrink: 0,
                paddingBottom: "0.35rem",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontFamily: "'Anton',sans-serif",
                    fontSize: "2.5rem",
                    lineHeight: 1,
                    letterSpacing: "0.04em",
                  }}
                >
                  {FAQS.length}
                </div>
                <div
                  style={{
                    fontFamily: "'Space Mono',monospace",
                    fontSize: "0.68rem",
                    letterSpacing: "0.14em",
                    color: "rgba(255,255,255,0.72)",
                    marginTop: "0.25rem",
                  }}
                >
                  QUESTIONS
                </div>
              </div>
              <div
                style={{
                  width: 1,
                  height: 40,
                  background: "rgba(255,255,255,0.1)",
                }}
              />
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontFamily: "'Anton',sans-serif",
                    fontSize: "2.5rem",
                    lineHeight: 1,
                    letterSpacing: "0.04em",
                  }}
                >
                  {CATEGORIES.length}
                </div>
                <div
                  style={{
                    fontFamily: "'Space Mono',monospace",
                    fontSize: "0.68rem",
                    letterSpacing: "0.14em",
                    color: "rgba(255,255,255,0.72)",
                    marginTop: "0.25rem",
                  }}
                >
                  CATEGORIES
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── SEARCH + FILTER ── */}
        <div
          style={{
            position: "sticky",
            top: 70,
            zIndex: 100,
            background: "rgba(17,16,16,0.97)",
            backdropFilter: "blur(12px)",
            borderBottom: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <div
            style={{
              maxWidth: 900,
              margin: "0 auto",
              padding: "1rem 1.5rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.85rem",
            }}
          >
            {/* search */}
            <div style={{ position: "relative" }}>
              <svg
                style={{
                  position: "absolute",
                  left: "1rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  pointerEvents: "none",
                }}
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="1.5"
              >
                <circle cx="6" cy="6" r="5" />
                <line x1="10" y1="10" x2="13" y2="13" />
              </svg>
              <input
                type="text"
                aria-label="Search frequently asked questions"
                placeholder="Search questions..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setOpenId(null);
                }}
                style={{
                  width: "100%",

                  height: 44,

                  background: "rgba(255,255,255,0.04)",

                  border: "1px solid rgba(255,255,255,0.09)",

                  color: "#f0ece3",

                  fontFamily: "'DM Sans',sans-serif",

                  fontSize: "0.88rem",

                  padding: "0 1rem 0 2.75rem",

                  outline: "none",

                  boxSizing: "border-box",

                  borderRadius: 0,

                  transition: "border-color 0.15s",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "rgba(255,255,255,0.28)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "rgba(255,255,255,0.09)";
                }}
              />
              {search && (
                <button
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                  style={{
                    position: "absolute",
                    right: "0.75rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "rgba(255,255,255,0.72)",
                    cursor: "pointer",
                    padding: 4,
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 10 10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <line x1="2" y1="2" x2="8" y2="8" />
                    <line x1="8" y1="2" x2="2" y2="8" />
                  </svg>
                </button>
              )}
            </div>

            {/* category pills */}
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
              {(["All", ...CATEGORIES] as (Category | "All")[]).map((c) => {
                const active = activeCategory === c;

                return (
                  <button
                    key={c}
                    onClick={() => {
                      setActiveCategory(c);
                      setOpenId(null);
                    }}
                    style={{
                      background: active ? "#fff" : "rgba(255,255,255,0.05)",

                      border: `1px solid ${active ? "#fff" : "rgba(255,255,255,0.1)"}`,

                      color: active ? "#111" : "rgba(255,255,255,0.5)",

                      fontFamily: "'Space Mono',monospace",

                      fontSize: "0.68rem",

                      letterSpacing: "0.12em",

                      padding: "0.35rem 0.75rem",

                      cursor: "pointer",

                      transition: "all 0.15s",

                      display: "flex",

                      alignItems: "center",

                      gap: "0.4rem",

                      borderRadius: 0,
                    }}
                    onMouseEnter={(e) => {
                      if (!active) {
                        e.currentTarget.style.borderColor = "rgba(255,255,255,0.3)";
                        e.currentTarget.style.color = "rgba(255,255,255,0.8)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!active) {
                        e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                        e.currentTarget.style.color = "rgba(255,255,255,0.5)";
                      }
                    }}
                  >
                    {c !== "All" && (
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                      >
                        {CAT_ICONS[c as Category]}
                      </svg>
                    )}
                    {c.toUpperCase()}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── FAQ CONTENT ── */}
        <section style={{ padding: "2.5rem 1.5rem 5rem" }}>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "5rem 2rem" }}>
                <div
                  style={{
                    fontFamily: "'Anton',sans-serif",
                    fontSize: "3rem",
                    letterSpacing: "0.04em",
                    color: "rgba(255,255,255,0.08)",
                    marginBottom: "1rem",
                  }}
                >
                  ?
                </div>
                <p
                  style={{
                    fontFamily: "'DM Sans',sans-serif",
                    fontSize: "0.9rem",
                    color: "rgba(255,255,255,0.72)",
                    marginBottom: "1.25rem",
                  }}
                >
                  No questions matched "{search}".
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("All");
                  }}
                  style={{
                    background: "none",
                    border: "1px solid rgba(255,255,255,0.14)",
                    fontFamily: "'Barlow Condensed',sans-serif",
                    fontWeight: 700,
                    fontSize: "0.76rem",
                    letterSpacing: "0.16em",
                    color: "rgba(255,255,255,0.72)",
                    padding: "0.6rem 1.25rem",
                    cursor: "pointer",
                  }}
                >
                  CLEAR SEARCH
                </button>
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "2.5rem",
                }}
              >
                {grouped.map(([cat, items]) => (
                  <div key={cat}>
                    {/* category header */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.85rem",
                        marginBottom: "0.25rem",
                        padding: "0 1.5rem",
                      }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="rgba(255,255,255,0.35)"
                        strokeWidth="1.5"
                      >
                        {CAT_ICONS[cat]}
                      </svg>
                      <span
                        style={{
                          fontFamily: "'Space Mono',monospace",
                          fontSize: "0.68rem",
                          letterSpacing: "0.18em",
                          color: "rgba(255,255,255,0.72)",
                        }}
                      >
                        {cat.toUpperCase()}
                      </span>
                      <div
                        style={{
                          flex: 1,
                          height: 1,
                          background: "rgba(255,255,255,0.06)",
                        }}
                      />
                      <span
                        style={{
                          fontFamily: "'Space Mono',monospace",
                          fontSize: "0.68rem",
                          letterSpacing: "0.1em",
                          color: "rgba(255,255,255,0.72)",
                        }}
                      >
                        {items.length}
                      </span>
                    </div>

                    {/* accordion group */}
                    <div
                      style={{
                        border: "1px solid rgba(255,255,255,0.07)",
                        overflow: "hidden",
                      }}
                    >
                      {items.map((faq, i) => (
                        <AccordionItem
                          key={faq.id}
                          faq={faq}
                          open={openId === faq.id}
                          onToggle={() => toggle(faq.id)}
                          index={i}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ── CTA ── */}
        <section
          style={{
            borderTop: "1px solid rgba(255,255,255,0.07)",
            padding: "5rem 1.5rem",
          }}
          className="halftone-bg"
        >
          <div style={{ maxWidth: 700, margin: "0 auto", textAlign: "center" }}>
            <div
              style={{
                fontFamily: "'Space Mono',monospace",
                fontSize: "0.68rem",
                letterSpacing: "0.2em",
                color: "rgba(255,255,255,0.72)",
                marginBottom: "0.85rem",
              }}
            >
              CAN'T FIND YOUR ANSWER?
            </div>
            <h2
              style={{
                fontFamily: "'Anton',sans-serif",
                fontSize: "clamp(2.5rem,7vw,6rem)",
                lineHeight: 0.9,
                letterSpacing: "0.02em",
                marginBottom: "1.5rem",
              }}
            >
              <span style={{ display: "block" }}>STILL HAVE</span>
              <span
                style={{
                  display: "block",
                  WebkitTextStroke: "2px #f0ece3",
                  color: "transparent",
                }}
              >
                QUESTIONS
              </span>
              <span
                style={{
                  display: "block",
                  background: "#f0ece3",
                  color: "#111",
                  padding: "0 0.08em",
                  width: "fit-content",
                  margin: "0 auto",
                }}
              >
                ?
              </span>
            </h2>
            <p
              style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: "0.95rem",
                lineHeight: 1.75,
                color: "rgba(255,255,255,0.72)",
                marginBottom: "2.5rem",
                maxWidth: 420,
                marginLeft: "auto",
                marginRight: "auto",
              }}
            >
              Contact the team about your venue, layout, or booking. Use our Facebook page or the
              phone number below.
            </p>

            <div
              style={{
                display: "flex",
                gap: "0.85rem",
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              <a
                href={data.settings.facebook || `tel:${data.settings.phone}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  height: 56,
                  padding: "0 2rem",
                  background: "#fff",
                  border: "none",
                  fontFamily: "'Anton',sans-serif",
                  fontSize: "1rem",
                  letterSpacing: "0.14em",
                  color: "#111",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.6rem",
                  transition: "background 0.18s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#e8e4dc";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#fff";
                }}
              >
                CONTACT US
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="2" y1="6" x2="10" y2="6" />
                  <polyline points="7,3 10,6 7,9" />
                </svg>
              </a>
              <button
                onClick={() => onNavigate("booking")}
                style={{
                  height: 56,
                  padding: "0 2rem",
                  background: "none",
                  border: "1px solid rgba(255,255,255,0.18)",
                  fontFamily: "'Anton',sans-serif",
                  fontSize: "1rem",
                  letterSpacing: "0.14em",
                  color: "rgba(255,255,255,0.65)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.6rem",
                  transition: "all 0.18s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.45)";
                  e.currentTarget.style.color = "#fff";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)";
                  e.currentTarget.style.color = "rgba(255,255,255,0.65)";
                }}
              >
                BOOK NOW
              </button>
            </div>

            {/* contact channels */}
            <div
              style={{
                display: "flex",
                gap: "2rem",
                justifyContent: "center",
                marginTop: "2.5rem",
                flexWrap: "wrap",
              }}
            >
              {[
                {
                  label: "VIBER",
                  icon: (
                    <>
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </>
                  ),
                },

                {
                  label: "FACEBOOK",
                  icon: (
                    <>
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                    </>
                  ),
                },

                {
                  label: "SMS",
                  icon: (
                    <>
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.29 6.29l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                    </>
                  ),
                },
              ].map((ch) => (
                <div
                  key={ch.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="rgba(255,255,255,0.3)"
                    strokeWidth="1.5"
                  >
                    {ch.icon}
                  </svg>
                  <span
                    style={{
                      fontFamily: "'Space Mono',monospace",
                      fontSize: "0.68rem",
                      letterSpacing: "0.14em",
                      color: "rgba(255,255,255,0.72)",
                    }}
                  >
                    {ch.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FOOTER ── */}
      </main>
      <PublicFooter />

      <style>{`
        input::placeholder { color: #aaa; }
        input { border-radius: 0 !important; -webkit-appearance: none; appearance: none; }
        @media (min-width: 1024px) { .hidden.lg\\:flex { display: flex !important; } }
        .hidden { display: none; }
        .lg\\:hidden { display: block; }
        @media (min-width: 1024px) { .lg\\:hidden { display: none !important; } }
      `}</style>
    </div>
  );
}
