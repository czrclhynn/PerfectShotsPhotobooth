import { useState, useRef } from "react";
import logoImg from "@/imports/image-2.png";

/* ══════════════════════════════════════════
   DATA
══════════════════════════════════════════ */
const TESTIMONIALS = [
  {
    name: "Trisha M.",
    event: "Debut",
    location: "Quezon City",
    stars: 5,
    quote: "Everyone kept asking where the photobooth was from! The magnets were such a hit — guests were fighting over them. 100% recommending Perfect Shots.",
    pkg: "4R Magnet",
    img: "1596457221755-b96bc3a6df18",
  },
  {
    name: "Carlo & Andrea",
    event: "Wedding",
    location: "BGC",
    stars: 5,
    quote: "Professional setup, on-time arrival, and the prints came out stunning. Our guests loved it so much they formed a line all night.",
    pkg: "Strip w/ Message Magnet",
    img: "1591604442449-ecc9943efabf",
  },
  {
    name: "Ate Joy F.",
    event: "Birthday",
    location: "Pasig",
    stars: 5,
    quote: "Super bait ng booth nila! Yung layout personalized talaga — nilagay nila lahat ng requirements ko. Hindi ako magtatrade-off sa kahit sino.",
    pkg: "4R Standee",
    img: "1758275557598-00d4d4b78ef0",
  },
  {
    name: "Bea L.",
    event: "Graduation",
    location: "Antipolo",
    stars: 5,
    quote: "The strip bookmarks were genius! My blockmates each got one as a souvenir and we all still have ours. Super sulit!",
    pkg: "Strip Bookmark Standee",
    img: "1724861813067-6398fdc681d9",
  },
  {
    name: "Rhona G.",
    event: "Debut",
    location: "Valenzuela City",
    stars: 5,
    quote: "Sobrang smooth ng process from booking to event day. They followed up, gave updates, and the booth looked gorgeous. Worth every peso!",
    pkg: "4R Standee",
    img: "1596367437430-ba4c9a7456ac",
  },
  {
    name: "Mark & Cha",
    event: "Wedding",
    location: "Pasay",
    stars: 5,
    quote: "Ang ganda ng output! Our guests were obsessed. The team was accommodating and super professional throughout. Highly recommended!",
    pkg: "Strip w/ Message Magnet",
    img: "1721401870202-8e2264ecced2",
  },
];

const EVENT_TYPES = [
  "Birthday", "Debut", "Wedding", "Anniversary", "Graduation",
  "Corporate Event", "Baby Shower", "Baptism", "Christmas Party", "Other",
];

const u = (id: string, w = 600, h = 600) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format`;

/* ══════════════════════════════════════════
   STAR RATING
══════════════════════════════════════════ */
function StarRating({
  value,
  onChange,
  size = 32,
  readOnly = false,
}: {
  value: number;
  onChange?: (n: number) => void;
  size?: number;
  readOnly?: boolean;
}) {
  const [hovered, setHovered] = useState(0);
  const active = hovered || value;

  return (
    <div style={{ display: "inline-flex", gap: "0.25rem" }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          onClick={() => onChange?.(n)}
          onMouseEnter={() => !readOnly && setHovered(n)}
          onMouseLeave={() => !readOnly && setHovered(0)}
          style={{
            background: "none",
            border: "none",
            padding: 0,
            cursor: readOnly ? "default" : "pointer",
            lineHeight: 1,
            transition: "transform 0.12s",
            transform: !readOnly && hovered === n ? "scale(1.15)" : "scale(1)",
          }}
          aria-label={`${n} star${n !== 1 ? "s" : ""}`}
        >
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill={n <= active ? "#fff" : "none"}
            stroke={n <= active ? "#fff" : "rgba(255,255,255,0.2)"}
            strokeWidth="1.5"
            style={{ display: "block" }}
          >
            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
          </svg>
        </button>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════
   TESTIMONIAL CARD
══════════════════════════════════════════ */
function TestimonialCard({ t, index }: { t: (typeof TESTIMONIALS)[number]; index: number }) {
  const isFeature = index === 0;

  return (
    <div
      style={{
        border: "1px solid rgba(255,255,255,0.08)",
        background: isFeature ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.015)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        position: "relative",
        gridRow: isFeature ? "span 2" : undefined,
        animation: `fb-fadein 0.4s ease-out ${index * 0.06}s both`,
      }}
    >
      {/* photo */}
      <div style={{ width: "100%", aspectRatio: isFeature ? "4/3" : "16/7", overflow: "hidden", flexShrink: 0 }}>
        <img
          src={u(t.img, 700, isFeature ? 500 : 300)}
          alt={`${t.event} by ${t.name}`}
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", filter: "grayscale(25%)" }}
        />
      </div>

      {/* content */}
      <div style={{ padding: "1.25rem 1.25rem 1.5rem", display: "flex", flexDirection: "column", gap: "0.85rem", flex: 1 }}>
        {/* stars */}
        <StarRating value={t.stars} readOnly size={14} />

        {/* quote */}
        <p
          style={{
            fontFamily: "'DM Sans',sans-serif",
            fontSize: isFeature ? "0.98rem" : "0.85rem",
            lineHeight: 1.7,
            color: "rgba(255,255,255,0.65)",
            margin: 0,
            flex: 1,
          }}
        >
          "{t.quote}"
        </p>

        {/* meta */}
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "0.85rem" }}>
          <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: "0.88rem", letterSpacing: "0.06em", color: "#f0ece3" }}>
            {t.name}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "0.5rem", marginTop: "0.2rem", flexWrap: "wrap" }}>
            <span style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.44rem", letterSpacing: "0.1em", color: "rgba(255,255,255,0.28)" }}>
              {t.event.toUpperCase()} · {t.location.toUpperCase()}
            </span>
            <span style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.4rem", letterSpacing: "0.08em", color: "rgba(255,255,255,0.2)" }}>
              {t.pkg.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* large decorative number */}
      <div
        style={{
          position: "absolute",
          bottom: -8,
          right: 8,
          fontFamily: "'Anton',sans-serif",
          fontSize: "5rem",
          lineHeight: 1,
          color: "rgba(255,255,255,0.025)",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {String(index + 1).padStart(2, "0")}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   FORM FIELD
══════════════════════════════════════════ */
function Field({
  label,
  required,
  error,
  children,
  hint,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
      <label
        style={{
          fontFamily: "'Space Mono',monospace",
          fontSize: "0.5rem",
          letterSpacing: "0.15em",
          color: "rgba(255,255,255,0.38)",
        }}
      >
        {label.toUpperCase()}
        {required && <span style={{ color: "rgba(255,120,120,0.8)", marginLeft: "0.25rem" }}>*</span>}
      </label>
      {children}
      {hint && !error && (
        <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "0.72rem", color: "rgba(255,255,255,0.2)" }}>{hint}</span>
      )}
      {error && (
        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.44rem", letterSpacing: "0.08em", color: "rgba(255,100,100,0.75)" }}>
          {error}
        </span>
      )}
    </div>
  );
}

const INPUT_STYLE: React.CSSProperties = {
  width: "100%",
  height: 52,
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.1)",
  color: "#f0ece3",
  fontFamily: "'DM Sans',sans-serif",
  fontSize: "0.92rem",
  padding: "0 1rem",
  outline: "none",
  boxSizing: "border-box",
  transition: "border-color 0.15s",
  borderRadius: 0,
  appearance: "none" as const,
  WebkitAppearance: "none" as const,
};

const SELECT_STYLE: React.CSSProperties = {
  ...INPUT_STYLE,
  cursor: "pointer",
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12' fill='none' stroke='rgba(255,255,255,0.35)' stroke-width='1.5'%3E%3Cpolyline points='2,4 6,8 10,4'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 1rem center",
  paddingRight: "2.5rem",
};

/* ══════════════════════════════════════════
   SUCCESS STATE
══════════════════════════════════════════ */
function SuccessState({ onReset }: { onReset: () => void }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "5rem 2rem",
        textAlign: "center",
        animation: "fb-fadein 0.5s ease-out",
      }}
    >
      {/* animated heart */}
      <div
        style={{
          width: 80,
          height: 80,
          border: "1.5px solid rgba(255,255,255,0.15)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "2.5rem",
          position: "relative",
          animation: "fb-pop 0.5s cubic-bezier(0.34,1.56,0.64,1) both",
        }}
      >
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          <path
            d="M18 30s-13-8-13-18a8 8 0 0 1 13-6.2A8 8 0 0 1 31 12c0 10-13 18-13 18z"
            fill="#fff"
            style={{ animation: "fb-heart 1.4s ease-in-out 0.3s infinite" }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: -1,
            border: "1px solid rgba(255,255,255,0.3)",
            animation: "fb-ring 2s ease-out 0.2s infinite",
          }}
        />
      </div>

      <div
        style={{
          fontFamily: "'Space Mono',monospace",
          fontSize: "0.52rem",
          letterSpacing: "0.22em",
          color: "rgba(255,255,255,0.28)",
          marginBottom: "0.75rem",
        }}
      >
        FEEDBACK RECEIVED
      </div>

      <h2
        style={{
          fontFamily: "'Anton',sans-serif",
          fontSize: "clamp(2.5rem,8vw,5.5rem)",
          lineHeight: 0.9,
          letterSpacing: "0.02em",
          marginBottom: "1.5rem",
        }}
      >
        <span style={{ display: "block" }}>THANK YOU</span>
        <span style={{ display: "block", WebkitTextStroke: "2px #fff", color: "transparent" }}>FOR THE</span>
        <span style={{ display: "block", background: "#fff", color: "#111", padding: "0 0.08em", width: "fit-content", margin: "0 auto" }}>
          LOVE.
        </span>
      </h2>

      <p
        style={{
          fontFamily: "'DM Sans',sans-serif",
          fontSize: "0.95rem",
          lineHeight: 1.7,
          color: "rgba(255,255,255,0.4)",
          maxWidth: 380,
          marginBottom: "3rem",
        }}
      >
        Your feedback has been submitted for review. We appreciate you taking the time to share your experience with us.
      </p>

      {/* stars decoration */}
      <div style={{ display: "flex", gap: "0.35rem", marginBottom: "3rem" }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <svg key={n} width="18" height="18" viewBox="0 0 24 24" fill="#fff" stroke="none" style={{ opacity: 0.9, animation: `fb-star-pop 0.3s ease-out ${n * 0.07}s both` }}>
            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
          </svg>
        ))}
      </div>

      <button
        onClick={onReset}
        style={{
          background: "none",
          border: "1px solid rgba(255,255,255,0.14)",
          fontFamily: "'Barlow Condensed',sans-serif",
          fontWeight: 700,
          fontSize: "0.78rem",
          letterSpacing: "0.16em",
          color: "rgba(255,255,255,0.4)",
          padding: "0.65rem 1.5rem",
          cursor: "pointer",
          transition: "all 0.18s",
        }}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.4)"; e.currentTarget.style.color = "rgba(255,255,255,0.85)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.14)"; e.currentTarget.style.color = "rgba(255,255,255,0.4)"; }}
      >
        SUBMIT ANOTHER REVIEW
      </button>
    </div>
  );
}

/* ══════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════ */
interface FormData {
  name: string;
  bookingRef: string;
  eventType: string;
  rating: number;
  comment: string;
  photoFile: File | null;
  photoPreview: string | null;
}

interface Errors {
  name?: string;
  rating?: string;
  comment?: string;
}

export default function FeedbackPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<FormData>({
    name: "",
    bookingRef: "",
    eventType: "",
    rating: 0,
    comment: "",
    photoFile: null,
    photoPreview: null,
  });

  function set(key: keyof FormData, value: FormData[keyof FormData]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function touch(key: string) {
    setTouched((prev) => ({ ...prev, [key]: true }));
  }

  function validate(): Errors {
    const errs: Errors = {};
    if (!form.name.trim()) errs.name = "Your name is required.";
    if (!form.rating) errs.rating = "Please select a star rating.";
    if (!form.comment.trim()) errs.comment = "A comment is required.";
    else if (form.comment.trim().length < 10) errs.comment = "Please write at least 10 characters.";
    return errs;
  }

  const errors = validate();
  const showErr = (k: keyof Errors) => (touched[k] ? errors[k] : undefined);

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (form.photoPreview) URL.revokeObjectURL(form.photoPreview);
    const preview = URL.createObjectURL(file);
    setForm((prev) => ({ ...prev, photoFile: file, photoPreview: preview }));
  }

  function removePhoto() {
    if (form.photoPreview) URL.revokeObjectURL(form.photoPreview);
    setForm((prev) => ({ ...prev, photoFile: null, photoPreview: null }));
    if (fileRef.current) fileRef.current.value = "";
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ name: true, rating: true, comment: true });
    if (Object.keys(validate()).length > 0) return;
    setSubmitted(true);
  }

  const NAV = ["Home", "Packages", "Layouts", "Samples", "How It Works", "Feedback", "FAQ"];

  return (
    <div style={{ background: "#111010", color: "#f0ece3", minHeight: "100vh", overflowX: "hidden" }}>

      {/* ── HEADER ── */}
      <header style={{ position: "sticky", top: 0, zIndex: 200, background: "rgba(17,16,16,0.95)", backdropFilter: "blur(14px)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", height: 70 }}>
          <button onClick={() => onNavigate("home")} style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}>
            <img src={logoImg} alt="Perfect Shots Photobooth PH" style={{ height: 48, width: "auto", objectFit: "contain" }} />
          </button>
          <nav style={{ display: "flex", gap: "1.5rem", alignItems: "center" }} className="hidden lg:flex">
            {NAV.map((l) => (
              <button
                key={l}
                onClick={() => {
                  if (l === "Home") onNavigate("home");
                  else if (l === "Packages") onNavigate("packages");
                  else if (l === "Layouts") onNavigate("layouts");
                  else if (l === "Samples") onNavigate("samples");
                  else if (l === "How It Works") onNavigate("how-it-works");
                  else if (l === "Feedback") onNavigate("feedback");
                }}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "0.72rem",
                  letterSpacing: "0.1em",
                  color: l === "Feedback" ? "#fff" : "rgba(255,255,255,0.5)",
                  cursor: "pointer",
                  fontFamily: "'DM Sans',sans-serif",
                  fontWeight: 500,
                  padding: 0,
                  borderBottom: l === "Feedback" ? "1px solid rgba(255,255,255,0.4)" : "none",
                  paddingBottom: l === "Feedback" ? "2px" : 0,
                }}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </nav>
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            <button
              onClick={() => onNavigate("booking")}
              style={{ background: "#fff", color: "#111", padding: "0.5rem 1.4rem", fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, fontSize: "0.82rem", letterSpacing: "0.15em", border: "none", cursor: "pointer" }}
            >
              BOOK NOW
            </button>
            <button className="lg:hidden" onClick={() => setMenuOpen((o) => !o)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", padding: 4 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {menuOpen ? <path d="M18 6L6 18M6 6l12 12" /> : <><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></>}
              </svg>
            </button>
          </div>
        </div>
        {menuOpen && (
          <div style={{ background: "#0e0e0e", borderTop: "1px solid rgba(255,255,255,0.06)", padding: "1rem 1.5rem 1.5rem" }}>
            {NAV.map((l) => (
              <button key={l} onClick={() => { setMenuOpen(false); if (l === "Home") onNavigate("home"); else if (l === "Packages") onNavigate("packages"); else if (l === "Layouts") onNavigate("layouts"); else if (l === "Samples") onNavigate("samples"); else if (l === "How It Works") onNavigate("how-it-works"); else if (l === "Feedback") onNavigate("feedback"); }}
                style={{ display: "block", width: "100%", textAlign: "left", background: "none", border: "none", fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: "1.4rem", letterSpacing: "0.1em", color: l === "Feedback" ? "#fff" : "rgba(255,255,255,0.6)", cursor: "pointer", padding: "0.6rem 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* ── HERO ── */}
      <section className="crosshatch-bg" style={{ padding: "5rem 1.5rem 4rem", position: "relative", overflow: "hidden" }}>
        {/* decorative X */}
        <div style={{ position: "absolute", top: "12%", right: "6%", opacity: 0.06, pointerEvents: "none" }}>
          <svg width="90" height="90" viewBox="0 0 60 60" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
            <line x1="5" y1="5" x2="55" y2="55" /><line x1="55" y1="5" x2="5" y2="55" />
          </svg>
        </div>
        {/* star */}
        <div style={{ position: "absolute", bottom: "18%", left: "5%", opacity: 0.08, pointerEvents: "none" }}>
          <svg width="64" height="64" viewBox="0 0 40 40" fill="white">
            <polygon points="20,2 23,15 36,12 27,22 36,32 23,29 20,42 17,29 4,32 13,22 4,12 17,15" />
          </svg>
        </div>

        <div style={{ maxWidth: 900, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3rem", alignItems: "center" }} className="fb-hero-grid">
          <div>
            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.52rem", letterSpacing: "0.22em", color: "rgba(255,255,255,0.28)", marginBottom: "1rem" }}>
              PERFECT SHOTS PHOTOBOOTH PH
            </div>
            <h1 style={{ fontFamily: "'Anton',sans-serif", fontSize: "clamp(3.5rem,9vw,8rem)", lineHeight: 0.88, letterSpacing: "0.02em", marginBottom: "1.5rem" }}>
              <span style={{ display: "block" }}>HOW DID</span>
              <span style={{ display: "block", WebkitTextStroke: "2px #f0ece3", color: "transparent" }}>WE DO</span>
              <span style={{ display: "block", background: "#f0ece3", color: "#111", padding: "0 0.08em", width: "fit-content" }}>?</span>
            </h1>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "1rem", lineHeight: 1.7, color: "rgba(255,255,255,0.42)", maxWidth: 340 }}>
              Your experience matters to us. Share how your event went and help future clients know what to expect.
            </p>
          </div>

          {/* stats */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1px", background: "rgba(255,255,255,0.07)" }}>
            {[
              { num: "5.0", label: "Average Rating", sub: "from all clients" },
              { num: "100+", label: "Events Done", sub: "and counting" },
              { num: "98%", label: "Would Rebook", sub: "based on surveys" },
              { num: "★★★★★", label: "5-Star Reviews", sub: "consistently" },
            ].map((s) => (
              <div key={s.label} style={{ padding: "1.5rem 1.25rem", background: "#111010" }}>
                <div style={{ fontFamily: "'Anton',sans-serif", fontSize: "1.8rem", letterSpacing: "0.04em", lineHeight: 1, marginBottom: "0.35rem" }}>{s.num}</div>
                <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: "0.72rem", letterSpacing: "0.1em", color: "rgba(255,255,255,0.55)", marginBottom: "0.15rem" }}>{s.label.toUpperCase()}</div>
                <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "0.7rem", color: "rgba(255,255,255,0.25)" }}>{s.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── REVIEWS MARQUEE ── */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.07)", borderBottom: "1px solid rgba(255,255,255,0.07)", overflow: "hidden", padding: "0.55rem 0", background: "rgba(255,255,255,0.02)" }}>
        <div className="marquee-track" style={{ display: "flex", gap: "2.5rem", whiteSpace: "nowrap" }}>
          {[...Array(3)].map((_, i) =>
            ["★★★★★ TRISHA M.", "★★★★★ CARLO & ANDREA", "★★★★★ ATE JOY F.", "★★★★★ BEA L.", "★★★★★ RHONA G.", "★★★★★ MARK & CHA"].map((t) => (
              <span key={`${i}-${t}`} style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: "0.75rem", letterSpacing: "0.18em", color: "rgba(255,255,255,0.25)" }}>
                {t}
              </span>
            ))
          )}
        </div>
      </div>

      {/* ── TESTIMONIALS GRID ── */}
      <section style={{ padding: "4rem 1.5rem 3rem" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: "2.5rem", gap: "1rem", flexWrap: "wrap" }}>
            <h2 style={{ fontFamily: "'Anton',sans-serif", fontSize: "clamp(1.8rem,5vw,3.5rem)", letterSpacing: "0.03em", lineHeight: 1, margin: 0 }}>
              WHAT THEY'RE SAYING.
            </h2>
            <span style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.48rem", letterSpacing: "0.14em", color: "rgba(255,255,255,0.28)" }}>
              {TESTIMONIALS.length} REVIEWS
            </span>
          </div>

          {/* masonry-ish grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gridAutoRows: "auto", gap: "1px", background: "rgba(255,255,255,0.07)" }} className="fb-review-grid">
            {TESTIMONIALS.map((t, i) => (
              <TestimonialCard key={t.name} t={t} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ── DIVIDER ── */}
      <div style={{ padding: "0 1.5rem" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", height: 1, background: "rgba(255,255,255,0.07)", position: "relative" }}>
          <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", background: "#111010", padding: "0 1rem" }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2">
              <polygon points="9,1 10.8,6.5 16.5,6.5 12,10 13.7,15.5 9,12 4.3,15.5 6,10 1.5,6.5 7.2,6.5" />
            </svg>
          </div>
        </div>
      </div>

      {/* ── LEAVE A REVIEW ── */}
      <section style={{ padding: "4rem 1.5rem 6rem" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: "4rem", alignItems: "start" }} className="fb-form-grid">

          {/* left: label + context */}
          <div style={{ position: "sticky", top: 90 }}>
            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.5rem", letterSpacing: "0.18em", color: "rgba(255,255,255,0.28)", marginBottom: "1rem" }}>
              SHARE YOUR STORY
            </div>
            <h2 style={{ fontFamily: "'Anton',sans-serif", fontSize: "clamp(2.5rem,6vw,5rem)", lineHeight: 0.9, letterSpacing: "0.02em", marginBottom: "1.5rem" }}>
              <span style={{ display: "block" }}>LEAVE</span>
              <span style={{ display: "block", WebkitTextStroke: "1.5px #f0ece3", color: "transparent" }}>A</span>
              <span style={{ display: "block" }}>REVIEW.</span>
            </h2>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "0.88rem", lineHeight: 1.75, color: "rgba(255,255,255,0.35)", marginBottom: "2rem", maxWidth: 300 }}>
              Booked with us? We'd love to hear from you. Your review helps other clients and motivates our team.
            </p>

            {/* trust note */}
            <div style={{ border: "1px solid rgba(255,255,255,0.08)", padding: "1rem 1.25rem" }}>
              <p style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.44rem", letterSpacing: "0.08em", color: "rgba(255,255,255,0.22)", lineHeight: 1.85, margin: 0 }}>
                ✦ Reviews are submitted for moderation<br />
                ✦ Visible to the public after approval<br />
                ✦ Booking reference is optional but helps us verify
              </p>
            </div>
          </div>

          {/* right: form or success */}
          <div>
            {submitted ? (
              <SuccessState onReset={() => { setSubmitted(false); setForm({ name: "", bookingRef: "", eventType: "", rating: 0, comment: "", photoFile: null, photoPreview: null }); setTouched({}); }} />
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)", padding: "2.25rem" }}>

                  <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

                    {/* name */}
                    <Field label="Name" required error={showErr("name")}>
                      <input
                        type="text"
                        placeholder="Your name or couple's name"
                        value={form.name}
                        onChange={(e) => set("name", e.target.value)}
                        onBlur={() => touch("name")}
                        style={{ ...INPUT_STYLE, borderColor: showErr("name") ? "rgba(255,90,90,0.5)" : "rgba(255,255,255,0.1)" }}
                        onFocus={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.35)"; }}
                        onBlurCapture={(e) => { e.target.style.borderColor = showErr("name") ? "rgba(255,90,90,0.5)" : "rgba(255,255,255,0.1)"; }}
                      />
                    </Field>

                    {/* two-col: booking ref + event type */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }} className="fb-field-row">
                      <Field label="Booking Reference" hint="e.g. PS-20260930-0001">
                        <input
                          type="text"
                          placeholder="PS-YYYYMMDD-XXXX"
                          value={form.bookingRef}
                          onChange={(e) => set("bookingRef", e.target.value)}
                          style={INPUT_STYLE}
                          onFocus={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.35)"; }}
                          onBlurCapture={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
                        />
                      </Field>
                      <Field label="Event Type">
                        <select
                          value={form.eventType}
                          onChange={(e) => set("eventType", e.target.value)}
                          style={{ ...SELECT_STYLE, color: form.eventType ? "#f0ece3" : "rgba(255,255,255,0.3)" }}
                        >
                          <option value="" disabled style={{ background: "#111" }}>Select type</option>
                          {EVENT_TYPES.map((t) => (
                            <option key={t} value={t} style={{ background: "#111", color: "#f0ece3" }}>{t}</option>
                          ))}
                        </select>
                      </Field>
                    </div>

                    {/* rating */}
                    <Field label="Rating" required error={showErr("rating")}>
                      <div
                        style={{
                          background: "rgba(255,255,255,0.04)",
                          border: `1px solid ${showErr("rating") ? "rgba(255,90,90,0.5)" : "rgba(255,255,255,0.1)"}`,
                          padding: "0.85rem 1rem",
                          display: "flex",
                          alignItems: "center",
                          gap: "1.25rem",
                        }}
                      >
                        <StarRating
                          value={form.rating}
                          onChange={(n) => { set("rating", n); touch("rating"); }}
                          size={30}
                        />
                        {form.rating > 0 && (
                          <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: "0.82rem", letterSpacing: "0.1em", color: "rgba(255,255,255,0.45)" }}>
                            {["", "POOR", "FAIR", "GOOD", "GREAT", "EXCELLENT!"][form.rating]}
                          </span>
                        )}
                      </div>
                    </Field>

                    {/* comment */}
                    <Field label="Comment" required error={showErr("comment")}>
                      <textarea
                        placeholder="Tell us about your experience — the booth, the team, the prints, all of it."
                        value={form.comment}
                        onChange={(e) => set("comment", e.target.value)}
                        onBlur={() => touch("comment")}
                        rows={5}
                        style={{
                          width: "100%",
                          background: "rgba(255,255,255,0.04)",
                          border: `1px solid ${showErr("comment") ? "rgba(255,90,90,0.5)" : "rgba(255,255,255,0.1)"}`,
                          color: "#f0ece3",
                          fontFamily: "'DM Sans',sans-serif",
                          fontSize: "0.92rem",
                          padding: "0.85rem 1rem",
                          outline: "none",
                          boxSizing: "border-box",
                          resize: "vertical",
                          minHeight: 120,
                          transition: "border-color 0.15s",
                          borderRadius: 0,
                          lineHeight: 1.65,
                        }}
                        onFocus={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.35)"; }}
                        onBlurCapture={(e) => { e.target.style.borderColor = showErr("comment") ? "rgba(255,90,90,0.5)" : "rgba(255,255,255,0.1)"; }}
                      />
                      <div style={{ display: "flex", justifyContent: "flex-end" }}>
                        <span style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.42rem", letterSpacing: "0.08em", color: "rgba(255,255,255,0.18)" }}>
                          {form.comment.trim().length} chars
                        </span>
                      </div>
                    </Field>

                    {/* photo upload */}
                    <Field label="Upload Event Photo" hint="Optional — JPG, PNG, WEBP up to 10 MB">
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        style={{ display: "none" }}
                        id="fb-photo-input"
                      />
                      {form.photoPreview ? (
                        <div style={{ position: "relative", border: "1px solid rgba(255,255,255,0.1)", overflow: "hidden" }}>
                          <img src={form.photoPreview} alt="Event photo preview" style={{ width: "100%", maxHeight: 220, objectFit: "cover", display: "block" }} />
                          <button
                            type="button"
                            onClick={removePhoto}
                            style={{
                              position: "absolute",
                              top: 8,
                              right: 8,
                              background: "rgba(0,0,0,0.7)",
                              border: "1px solid rgba(255,255,255,0.2)",
                              color: "#fff",
                              width: 32,
                              height: 32,
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              borderRadius: 0,
                            }}
                          >
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8">
                              <line x1="2" y1="2" x2="10" y2="10" /><line x1="10" y1="2" x2="2" y2="10" />
                            </svg>
                          </button>
                          <div style={{ padding: "0.6rem 0.85rem", background: "rgba(0,0,0,0.5)" }}>
                            <span style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.44rem", letterSpacing: "0.08em", color: "rgba(255,255,255,0.4)" }}>
                              {form.photoFile?.name}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <label
                          htmlFor="fb-photo-input"
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "0.6rem",
                            padding: "2rem 1rem",
                            border: "1px dashed rgba(255,255,255,0.12)",
                            cursor: "pointer",
                            transition: "border-color 0.15s, background 0.15s",
                            textAlign: "center",
                          }}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.3)"; (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.02)"; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.12)"; (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                        >
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5">
                            <rect x="3" y="3" width="18" height="18" rx="0" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21,15 16,10 5,21" />
                          </svg>
                          <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: "0.72rem", letterSpacing: "0.14em", color: "rgba(255,255,255,0.3)" }}>
                            CLICK TO UPLOAD A PHOTO
                          </span>
                          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "0.7rem", color: "rgba(255,255,255,0.18)" }}>
                            JPG · PNG · WEBP
                          </span>
                        </label>
                      )}
                    </Field>
                  </div>
                </div>

                {/* submit */}
                <div style={{ marginTop: "1rem" }}>
                  <button
                    type="submit"
                    style={{
                      width: "100%",
                      height: 58,
                      background: "#fff",
                      border: "none",
                      fontFamily: "'Anton',sans-serif",
                      fontSize: "1.05rem",
                      letterSpacing: "0.14em",
                      color: "#111",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.6rem",
                      transition: "background 0.18s",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "#e8e4dc"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "#fff"; }}
                  >
                    SUBMIT FEEDBACK
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="3" y1="7" x2="11" y2="7" /><polyline points="8,4 11,7 8,10" />
                    </svg>
                  </button>

                  {Object.keys(errors).length > 0 && Object.keys(touched).length > 0 && (
                    <p style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.44rem", letterSpacing: "0.08em", color: "rgba(255,100,100,0.65)", textAlign: "center", marginTop: "0.6rem" }}>
                      Please fill in all required fields before submitting.
                    </p>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: "#080808", borderTop: "1px solid rgba(255,255,255,0.05)", padding: "2rem 1.5rem" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <img src={logoImg} alt="Perfect Shots Photobooth PH" style={{ height: 40, width: "auto", objectFit: "contain" }} />
          <span style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.52rem", letterSpacing: "0.1em", color: "rgba(255,255,255,0.18)" }}>
            © 2024 PERFECT SHOTS PHOTOBOOTH PH
          </span>
          <div style={{ display: "flex", gap: "1.25rem" }}>
            {["Terms", "Privacy", "FAQ"].map((l) => (
              <a key={l} href="#" style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.5rem", letterSpacing: "0.1em", color: "rgba(255,255,255,0.22)", textDecoration: "none" }}>{l.toUpperCase()}</a>
            ))}
          </div>
        </div>
      </footer>

      <style>{`
        input::placeholder, textarea::placeholder { color: rgba(255,255,255,0.2); }
        input, textarea, select { border-radius: 0 !important; }
        select option { background: #111; color: #f0ece3; }

        @keyframes fb-fadein { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fb-pop { from { opacity:0; transform:scale(0.6); } to { opacity:1; transform:scale(1); } }
        @keyframes fb-ring { 0% { opacity:0.6; transform:scale(1); } 100% { opacity:0; transform:scale(1.6); } }
        @keyframes fb-heart { 0%,100% { transform:scale(1); } 50% { transform:scale(1.12); } }
        @keyframes fb-star-pop { from { opacity:0; transform:scale(0.4) rotate(-30deg); } to { opacity:0.9; transform:scale(1) rotate(0); } }

        @media (max-width: 860px) {
          .fb-hero-grid { grid-template-columns: 1fr !important; }
          .fb-form-grid { grid-template-columns: 1fr !important; }
          .fb-review-grid { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 560px) {
          .fb-review-grid { grid-template-columns: 1fr !important; }
          .fb-field-row { grid-template-columns: 1fr !important; }
        }
        @media (min-width: 1024px) { .hidden.lg\\:flex { display: flex !important; } }
        .hidden { display: none; }
        .lg\\:hidden { display: block; }
        @media (min-width: 1024px) { .lg\\:hidden { display: none !important; } }
      `}</style>
    </div>
  );
}
