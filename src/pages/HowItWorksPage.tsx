import { useState, useEffect, useRef } from "react";
import logoImg from "@/imports/image-2.png";

const u = (id: string, w = 700, h = 900) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format`;

const PHOTOS = {
  packages:     u("1758275557663-3f43f43d2a45", 900, 1200),
  calendar:     u("1435527173128-983b87201f4d", 900, 700),
  notepad:      u("1513128034602-7814ccaddd4e", 700, 900),
  layout:       u("1604812651800-d14f7949aa12", 700, 1000),
  submit:       u("1601342630314-8427c38bf5e6", 900, 700),
  confirmation: u("1596367437430-ba4c9a7456ac", 900, 1200),
  hero1:        u("1568680328385-4d5d41a69eee", 1200, 800),
  hero2:        u("1758275557598-00d4d4b78ef0", 800, 1000),
  hero3:        u("1596457221755-b96bc3a6df18", 700, 1050),
};

const NAV = ["Home","Packages","Layouts","Samples","How It Works","Feedback","FAQ"];

const STEPS = [
  {
    num: "01",
    title: "CHOOSE YOUR\nPACKAGE",
    short: "Pick a Package",
    desc: "Pick the photobooth package that fits your event — 4R standee, magnet, strip with message, and more. Each package comes with full setup, props, and on-site printing.",
    photo: PHOTOS.packages,
    tag: "STEP ONE",
    accent: "Browse six packages starting at ₱2,500",
    link: "packages",
    linkLabel: "VIEW PACKAGES →",
  },
  {
    num: "02",
    title: "PICK YOUR\nDATE",
    short: "Lock In Your Date",
    desc: "Choose your preferred event date and time. Our team operates seven days a week across Metro Manila and nearby areas. The sooner you book, the better your chances of securing your slot.",
    photo: PHOTOS.calendar,
    tag: "STEP TWO",
    accent: "Available 7 days a week",
    link: null,
    linkLabel: null,
  },
  {
    num: "03",
    title: "TELL US ABOUT\nYOUR EVENT",
    short: "Share Event Details",
    desc: "Provide your client name, celebrant name, event type, venue, and any special instructions. This helps us tailor the setup and layout to match your event's vibe.",
    photo: PHOTOS.notepad,
    tag: "STEP THREE",
    accent: "Birthday · Debut · Wedding · Graduation · Corporate",
    link: null,
    linkLabel: null,
  },
  {
    num: "04",
    title: "CUSTOMIZE\nYOUR LAYOUT",
    short: "Design Your Layout",
    desc: "Choose from our existing layout designs or upload your own. You can also request a text-only layout — no celebrant photo needed. Our team handles all design adjustments.",
    photo: PHOTOS.layout,
    tag: "STEP FOUR",
    accent: "Choose existing or bring your own design",
    link: "layouts",
    linkLabel: "EXPLORE LAYOUTS →",
  },
  {
    num: "05",
    title: "SUBMIT YOUR\nREQUEST",
    short: "Submit Booking",
    desc: "Review all your details — package, date, event info, layout — and submit your booking request. You'll receive an acknowledgment that your request has been received.",
    photo: PHOTOS.submit,
    tag: "STEP FIVE",
    accent: "Quick form · No account needed",
    link: null,
    linkLabel: null,
  },
  {
    num: "06",
    title: "WAIT FOR\nCONFIRMATION",
    short: "Get Confirmed",
    desc: "Our team reviews your request and confirms availability. Once confirmed, we'll send final details via Viber or SMS. Your event is locked in — see you there.",
    photo: PHOTOS.confirmation,
    tag: "STEP SIX",
    accent: "Confirmation within 24 hours via Viber or SMS",
    link: null,
    linkLabel: null,
  },
];

/* ─── sketch marks ─── */
function SketchX({ size = 60, opacity = 0.2 }: { size?: number; opacity?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" style={{ opacity }}>
      <line x1="5" y1="5" x2="55" y2="55" /><line x1="55" y1="5" x2="5" y2="55" />
      <line x1="8" y1="3" x2="57" y2="52" /><line x1="3" y1="8" x2="52" y2="57" />
    </svg>
  );
}
function SketchStar({ size = 40, opacity = 0.25 }: { size?: number; opacity?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" style={{ opacity }}>
      <line x1="20" y1="2" x2="20" y2="38" /><line x1="2" y1="20" x2="38" y2="20" />
      <line x1="7" y1="7" x2="33" y2="33" /><line x1="33" y1="7" x2="7" y2="33" />
    </svg>
  );
}
function SketchArrow({ opacity = 0.25 }: { opacity?: number }) {
  return (
    <svg width="48" height="80" viewBox="0 0 48 80" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" style={{ opacity }}>
      <path d="M24 4 Q36 20 24 36 Q12 52 24 68" strokeDasharray="4 3" />
      <polyline points="16,62 24,74 32,62" />
    </svg>
  );
}

/* ─── scroll-reveal hook ─── */
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

/* ─── step row ─── */
function StepRow({
  step,
  index,
  onNavigate,
}: {
  step: typeof STEPS[0];
  index: number;
  onNavigate: (p: string) => void;
}) {
  const { ref, visible } = useInView(0.12);
  const isEven = index % 2 === 0;

  return (
    <div
      ref={ref}
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 0,
        borderBottom: "1px solid rgba(255,255,255,0.07)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(40px)",
        transition: `opacity 0.7s ease ${index * 0.1}s, transform 0.7s ease ${index * 0.1}s`,
      }}
      className="step-row"
    >
      {/* image side */}
      <div
        style={{
          order: isEven ? 1 : 2,
          position: "relative",
          overflow: "hidden",
          minHeight: 460,
        }}
        className="step-image"
      >
        <img
          src={step.photo}
          alt={step.short}
          style={{
            position: "absolute", inset: 0, width: "100%", height: "100%",
            objectFit: "cover",
            filter: "brightness(0.55) contrast(1.08) grayscale(0.2)",
            transition: "transform 0.6s ease",
          }}
          className="step-photo"
        />
        {/* heavy gradient overlay */}
        <div style={{
          position: "absolute", inset: 0,
          background: isEven
            ? "linear-gradient(to right, transparent 60%, #111010 100%)"
            : "linear-gradient(to left, transparent 60%, #111010 100%)",
        }} />
        {/* step tag watermark on photo */}
        <div style={{
          position: "absolute",
          bottom: "1.5rem",
          left: isEven ? "1.5rem" : "auto",
          right: isEven ? "auto" : "1.5rem",
          fontFamily: "'Space Mono',monospace",
          fontSize: "0.52rem",
          letterSpacing: "0.2em",
          color: "rgba(255,255,255,0.4)",
          border: "1px solid rgba(255,255,255,0.15)",
          padding: "5px 12px",
          backdropFilter: "blur(4px)",
          background: "rgba(0,0,0,0.3)",
        }}>
          {step.tag}
        </div>
        {/* giant ghost number over photo */}
        <div style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%,-50%)",
          fontFamily: "'Anton',sans-serif",
          fontSize: "clamp(8rem,14vw,13rem)",
          color: "rgba(255,255,255,0.06)",
          lineHeight: 1,
          pointerEvents: "none",
          userSelect: "none",
        }}>
          {step.num}
        </div>
      </div>

      {/* text side */}
      <div
        style={{
          order: isEven ? 2 : 1,
          padding: "4rem 3.5rem",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          position: "relative",
          background: "#111010",
        }}
        className="step-text"
      >
        {/* top accent line */}
        <div style={{
          position: "absolute", top: 0,
          left: isEven ? 0 : "auto", right: isEven ? "auto" : 0,
          width: 60, height: 2,
          background: "#fff",
        }} />

        {/* step number — editorial large */}
        <div style={{
          fontFamily: "'Anton',sans-serif",
          fontSize: "clamp(5rem,9vw,8rem)",
          lineHeight: 0.85,
          color: "rgba(255,255,255,0.08)",
          letterSpacing: "0.02em",
          marginBottom: "1.5rem",
          position: "relative",
        }}>
          {step.num}
          {/* actual readable number overlay */}
          <span style={{
            position: "absolute",
            top: 0, left: 0,
            fontFamily: "'Anton',sans-serif",
            fontSize: "inherit",
            color: "rgba(255,255,255,0.18)",
            letterSpacing: "inherit",
          }}>{step.num}</span>
        </div>

        {/* title — mixed outline/solid */}
        <h2 style={{
          fontFamily: "'Anton',sans-serif",
          fontSize: "clamp(2.25rem,4.5vw,3.75rem)",
          lineHeight: 0.9,
          letterSpacing: "0.02em",
          marginBottom: "1.5rem",
          whiteSpace: "pre-line",
        }}>
          {step.title.split("\n").map((line, i) => (
            <span key={i} style={{ display: "block" }}>
              {i === 1
                ? <span style={{ WebkitTextStroke: "1.5px #fff", color: "transparent" }}>{line}</span>
                : line}
            </span>
          ))}
        </h2>

        <p style={{
          color: "rgba(255,255,255,0.5)",
          fontSize: "0.95rem",
          lineHeight: 1.75,
          maxWidth: 400,
          marginBottom: "1.75rem",
        }}>
          {step.desc}
        </p>

        {/* accent note */}
        <div style={{
          display: "flex", alignItems: "center", gap: "0.6rem",
          marginBottom: step.link ? "1.5rem" : 0,
        }}>
          <div style={{ width: 16, height: 1, background: "rgba(255,255,255,0.3)", flexShrink: 0 }} />
          <span style={{
            fontFamily: "'Space Mono',monospace",
            fontSize: "0.58rem",
            letterSpacing: "0.14em",
            color: "rgba(255,255,255,0.4)",
          }}>
            {step.accent}
          </span>
        </div>

        {/* optional nav link */}
        {step.link && step.linkLabel && (
          <button
            onClick={() => onNavigate(step.link!)}
            style={{
              alignSelf: "flex-start",
              background: "none",
              border: "none",
              fontFamily: "'Barlow Condensed',sans-serif",
              fontWeight: 800,
              fontSize: "0.82rem",
              letterSpacing: "0.18em",
              color: "#fff",
              cursor: "pointer",
              padding: 0,
              borderBottom: "1.5px solid rgba(255,255,255,0.4)",
              paddingBottom: "2px",
              transition: "border-color 0.2s, color 0.2s",
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = "#fff")}
            onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.4)")}
          >
            {step.linkLabel}
          </button>
        )}
      </div>
    </div>
  );
}

/* ─── main page ─── */
export default function HowItWorksPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const { ref: calloutRef, visible: calloutVisible } = useInView(0.3);

  /* sticky step tracker */
  useEffect(() => {
    function onScroll() {
      stepRefs.current.forEach((el, i) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.5 && rect.bottom >= window.innerHeight * 0.5) {
          setActiveStep(i);
        }
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function scrollToStep(i: number) {
    stepRefs.current[i]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div style={{ background: "#111010", color: "#f0ece3", minHeight: "100vh", overflowX: "hidden" }}>

      {/* ══════ HEADER ══════ */}
      <header style={{ position: "sticky", top: 0, zIndex: 200, background: "rgba(17,16,16,0.93)", backdropFilter: "blur(14px)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", height: 70 }}>
          <button onClick={() => onNavigate("home")} style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}>
            <img src={logoImg} alt="Perfect Shots Photobooth PH" style={{ height: 48, width: "auto", objectFit: "contain" }} />
          </button>

          <nav className="hidden lg:flex" style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
            {NAV.map(l => (
              <button key={l}
                onClick={() => {
                  if (l === "Home") onNavigate("home");
                  if (l === "Packages") onNavigate("packages");
                  if (l === "Layouts") onNavigate("layouts");
                  if (l === "Samples") onNavigate("samples");
                }}
                style={{ background: "none", border: "none", fontSize: "0.72rem", letterSpacing: "0.1em", color: l === "How It Works" ? "#fff" : "rgba(255,255,255,0.5)", cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontWeight: 500, padding: 0, position: "relative" }}>
                {l.toUpperCase()}
                {l === "How It Works" && <div style={{ position: "absolute", bottom: -4, left: 0, right: 0, height: 1.5, background: "#fff" }} />}
              </button>
            ))}
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <a href="#hiw-cta" style={{ background: "#fff", color: "#111", padding: "0.5rem 1.4rem", fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, fontSize: "0.82rem", letterSpacing: "0.15em", textDecoration: "none" }}>BOOK NOW</a>
            <button className="lg:hidden" onClick={() => setMenuOpen(o => !o)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", padding: 4 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {menuOpen ? <path d="M18 6L6 18M6 6l12 12" /> : <><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></>}
              </svg>
            </button>
          </div>
        </div>
        {menuOpen && (
          <div style={{ background: "#0e0e0e", borderTop: "1px solid rgba(255,255,255,0.06)", padding: "1rem 1.5rem 1.5rem" }}>
            {NAV.map(l => (
              <button key={l} onClick={() => {
                setMenuOpen(false);
                if (l === "Home") onNavigate("home");
                if (l === "Packages") onNavigate("packages");
                if (l === "Layouts") onNavigate("layouts");
                if (l === "Samples") onNavigate("samples");
              }}
                style={{ display: "block", width: "100%", textAlign: "left", background: "none", border: "none", fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: "1.4rem", letterSpacing: "0.1em", color: l === "How It Works" ? "#fff" : "rgba(255,255,255,0.55)", cursor: "pointer", padding: "0.6rem 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* ══════ HERO ══════ */}
      <section className="halftone-bg" style={{ position: "relative", overflow: "hidden", minHeight: "92vh", display: "flex", alignItems: "center" }}>

        {/* full-bleed collage background */}
        <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", opacity: 0.18 }}>
          {[PHOTOS.hero1, PHOTOS.hero2, PHOTOS.hero3].map((src, i) => (
            <img key={i} src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) contrast(1.1)" }} />
          ))}
        </div>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(17,16,16,0.92) 0%, rgba(17,16,16,0.75) 50%, rgba(17,16,16,0.95) 100%)" }} />

        {/* sketch decos */}
        <div style={{ position: "absolute", top: "8%", right: "6%", pointerEvents: "none" }}><SketchX size={80} opacity={0.15} /></div>
        <div style={{ position: "absolute", top: "20%", right: "16%", pointerEvents: "none" }}><SketchStar size={50} opacity={0.18} /></div>
        <div style={{ position: "absolute", bottom: "15%", left: "4%", pointerEvents: "none" }}><SketchX size={55} opacity={0.12} /></div>
        <div style={{ position: "absolute", bottom: "8%", right: "8%", pointerEvents: "none" }}><SketchStar size={38} opacity={0.14} /></div>

        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "6rem 1.5rem", position: "relative", zIndex: 1, width: "100%" }}>
          <div style={{ maxWidth: 800 }}>
            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.6rem", letterSpacing: "0.22em", color: "rgba(255,255,255,0.4)", marginBottom: "1.5rem" }}>
              PERFECT SHOTS PHOTOBOOTH PH · HOW IT WORKS
            </div>

            <h1 style={{ fontFamily: "'Anton',sans-serif", fontSize: "clamp(3.5rem,10vw,9rem)", lineHeight: 0.87, letterSpacing: "0.01em", marginBottom: "2rem" }}>
              <span style={{ display: "block" }}>FROM BOOKING</span>
              <span style={{ display: "block", WebkitTextStroke: "2px #fff", color: "transparent" }}>TO GOOD</span>
              <span style={{ display: "block", background: "#fff", color: "#111", padding: "0 0.08em", width: "fit-content" }}>SHOTS.</span>
            </h1>

            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "1.05rem", lineHeight: 1.7, maxWidth: 500, marginBottom: "3rem" }}>
              Six steps. One booking form. Your whole event covered — from choosing a package to having us show up on the day and print memories on the spot.
            </p>

            {/* step pills — quick nav */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
              {STEPS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => scrollToStep(i)}
                  style={{
                    fontFamily: "'Barlow Condensed',sans-serif",
                    fontWeight: 700,
                    fontSize: "0.75rem",
                    letterSpacing: "0.12em",
                    padding: "0.4rem 1rem",
                    border: "1px solid rgba(255,255,255,0.18)",
                    background: "rgba(255,255,255,0.05)",
                    color: "rgba(255,255,255,0.6)",
                    cursor: "pointer",
                    backdropFilter: "blur(4px)",
                    transition: "all 0.2s",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.4rem",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.color = "#111"; e.currentTarget.style.borderColor = "#fff"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.color = "rgba(255,255,255,0.6)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)"; }}
                >
                  <span style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.5rem", opacity: 0.6 }}>{s.num}</span>
                  {s.short.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* scroll arrow */}
        <div style={{ position: "absolute", bottom: "2rem", left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: 0.35 }}>
          <span style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.5rem", letterSpacing: "0.2em" }}>SCROLL</span>
          <div style={{ width: 1, height: 36, background: "linear-gradient(to bottom,#fff,transparent)" }} />
        </div>
      </section>

      {/* ══════ MARQUEE ══════ */}
      <div style={{ background: "#fff", padding: "0.6rem 0", overflow: "hidden" }}>
        <div className="marquee-track">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} style={{ fontFamily: "'Anton',sans-serif", fontSize: "0.8rem", letterSpacing: "0.18em", color: "#111", marginRight: "2rem", whiteSpace: "nowrap" }}>
              ✦ 01 CHOOSE PACKAGE &nbsp;·&nbsp; 02 PICK DATE &nbsp;·&nbsp; 03 EVENT DETAILS &nbsp;·&nbsp; 04 LAYOUT &nbsp;·&nbsp; 05 SUBMIT &nbsp;·&nbsp; 06 CONFIRMATION
            </span>
          ))}
        </div>
      </div>

      {/* ══════ STICKY STEP INDICATOR ══════ */}
      <div style={{ position: "fixed", right: "1.5rem", top: "50%", transform: "translateY(-50%)", zIndex: 100, display: "flex", flexDirection: "column", gap: "0.5rem" }} className="step-indicator">
        {STEPS.map((s, i) => (
          <button
            key={i}
            onClick={() => scrollToStep(i)}
            title={s.short}
            style={{
              width: activeStep === i ? 28 : 8,
              height: 8,
              background: activeStep === i ? "#fff" : "rgba(255,255,255,0.2)",
              border: "none",
              cursor: "pointer",
              padding: 0,
              transition: "all 0.35s ease",
              borderRadius: 0,
            }}
          />
        ))}
      </div>

      {/* ══════ EDITORIAL TIMELINE ══════ */}
      <main style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
        {STEPS.map((step, i) => (
          <div
            key={step.num}
            ref={el => { stepRefs.current[i] = el; }}
          >
            <StepRow step={step} index={i} onNavigate={onNavigate} />
          </div>
        ))}
      </main>

      {/* ══════ IMPORTANT CALLOUT ══════ */}
      <section ref={calloutRef} style={{ padding: "6rem 1.5rem", background: "#0d0d0d", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div
            style={{
              border: "2px solid rgba(255,255,255,0.15)",
              padding: "3.5rem",
              position: "relative",
              overflow: "hidden",
              opacity: calloutVisible ? 1 : 0,
              transform: calloutVisible ? "translateY(0)" : "translateY(30px)",
              transition: "opacity 0.7s ease, transform 0.7s ease",
            }}
          >
            {/* corner marks */}
            {[
              { top: -1, left: -1, border: "borderTop borderLeft" },
              { top: -1, right: -1, border: "borderTop borderRight" },
              { bottom: -1, left: -1, border: "borderBottom borderLeft" },
              { bottom: -1, right: -1, border: "borderBottom borderRight" },
            ].map((c, i) => (
              <div key={i} style={{ position: "absolute", width: 20, height: 20, top: (c as any).top, bottom: (c as any).bottom, left: (c as any).left, right: (c as any).right, borderTop: c.top !== undefined ? "3px solid #fff" : "none", borderBottom: c.bottom !== undefined ? "3px solid #fff" : "none", borderLeft: c.left !== undefined ? "3px solid #fff" : "none", borderRight: c.right !== undefined ? "3px solid #fff" : "none" }} />
            ))}

            {/* background ghost text */}
            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", fontFamily: "'Anton',sans-serif", fontSize: "clamp(3rem,8vw,7rem)", color: "rgba(255,255,255,0.03)", lineHeight: 1, whiteSpace: "nowrap", pointerEvents: "none", userSelect: "none", textAlign: "center" }}>
              IMPORTANT
            </div>

            <div style={{ position: "relative", zIndex: 1, display: "grid", gridTemplateColumns: "auto 1fr", gap: "2.5rem", alignItems: "center" }} className="callout-inner">
              {/* icon */}
              <div style={{ width: 64, height: 64, border: "2px solid rgba(255,255,255,0.3)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" opacity="0.85">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2" />
                </svg>
              </div>

              <div>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.58rem", letterSpacing: "0.22em", color: "rgba(255,255,255,0.4)", marginBottom: "0.9rem" }}>
                  PLEASE NOTE · IMPORTANT
                </div>
                <h3 style={{ fontFamily: "'Anton',sans-serif", fontSize: "clamp(1.5rem,3.5vw,2.75rem)", lineHeight: 0.92, letterSpacing: "0.02em", marginBottom: "1.25rem" }}>
                  SUBMITTING A BOOKING REQUEST<br />
                  <span style={{ WebkitTextStroke: "1.5px #fff", color: "transparent" }}>DOES NOT AUTOMATICALLY</span><br />
                  CONFIRM YOUR RESERVATION.
                </h3>
                <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.95rem", lineHeight: 1.72, maxWidth: 620 }}>
                  Your booking is only confirmed once our team reviews your request, verifies availability for your chosen date, and sends you a confirmation message via Viber or SMS. Please wait for our response before finalizing other event arrangements.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════ TIMELINE SUMMARY ══════ */}
      <section className="crosshatch-bg" style={{ padding: "6rem 1.5rem" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "4rem" }}>
            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.6rem", letterSpacing: "0.22em", color: "rgba(255,255,255,0.35)", marginBottom: "0.75rem" }}>AT A GLANCE</div>
            <h2 style={{ fontFamily: "'Anton',sans-serif", fontSize: "clamp(2.5rem,6vw,4.5rem)", lineHeight: 0.9 }}>
              THE FULL <span style={{ WebkitTextStroke: "1.5px #fff", color: "transparent" }}>FLOW.</span>
            </h2>
          </div>

          {/* condensed horizontal timeline */}
          <div style={{ position: "relative" }}>
            {/* connecting line */}
            <div style={{ position: "absolute", top: 28, left: "2%", right: "2%", height: 1, background: "rgba(255,255,255,0.1)", zIndex: 0 }} className="timeline-line" />

            <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 0, position: "relative", zIndex: 1 }} className="timeline-grid">
              {STEPS.map((s, i) => (
                <div
                  key={i}
                  onClick={() => scrollToStep(i)}
                  style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: "0 0.5rem 2rem", cursor: "pointer" }}
                >
                  {/* node */}
                  <div style={{
                    width: 56, height: 56, border: "2px solid rgba(255,255,255,0.25)",
                    background: activeStep === i ? "#fff" : "#111010",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    marginBottom: "1.25rem", flexShrink: 0,
                    transition: "all 0.3s",
                  }}>
                    <span style={{ fontFamily: "'Anton',sans-serif", fontSize: "1.1rem", color: activeStep === i ? "#111" : "rgba(255,255,255,0.5)" }}>{s.num}</span>
                  </div>
                  <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, fontSize: "0.85rem", letterSpacing: "0.06em", lineHeight: 1.2, marginBottom: "0.5rem", color: activeStep === i ? "#fff" : "rgba(255,255,255,0.7)" }}>{s.short.toUpperCase()}</div>
                  <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.48rem", letterSpacing: "0.1em", color: "rgba(255,255,255,0.25)", lineHeight: 1.5 }}>{s.accent}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════ FAQ MINI ══════ */}
      <section style={{ padding: "5rem 1.5rem", background: "#0d0d0d" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3rem" }}>
            <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.6rem", letterSpacing: "0.22em", color: "rgba(255,255,255,0.35)", marginBottom: "0.75rem" }}>QUICK ANSWERS</div>
            <h2 style={{ fontFamily: "'Anton',sans-serif", fontSize: "clamp(2rem,5vw,3.5rem)", lineHeight: 0.9 }}>
              BOOKING <span style={{ WebkitTextStroke: "1.5px #fff", color: "transparent" }}>FAQ.</span>
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25px", background: "rgba(255,255,255,0.06)" }} className="faq-grid">
            {[
              { q: "How long does confirmation take?", a: "Our team confirms within 24 hours via Viber or SMS after reviewing your booking request." },
              { q: "Do I need to pay a deposit?", a: "Yes. A reservation deposit is required to fully lock in your date. Details will be shared upon confirmation." },
              { q: "What if my preferred date is taken?", a: "We'll let you know immediately and suggest the nearest available dates so you can decide quickly." },
              { q: "Can I change my package after booking?", a: "Package changes can be requested before confirmation. Once confirmed, changes may require review." },
              { q: "How far in advance should I book?", a: "We recommend booking at least 2–3 weeks in advance, especially for weekends and peak season dates." },
              { q: "What happens on the event day?", a: "Our team arrives, sets up the booth with props, operates it throughout coverage, and prints on-site." },
            ].map(item => (
              <div key={item.q} style={{ background: "#111010", padding: "1.75rem" }}>
                <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 800, fontSize: "1rem", letterSpacing: "0.04em", marginBottom: "0.6rem" }}>{item.q}</div>
                <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.875rem", lineHeight: 1.65 }}>{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ CTA ══════ */}
      <section id="hiw-cta" className="halftone-bg" style={{ padding: "8rem 1.5rem", position: "relative", overflow: "hidden", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ position: "absolute", top: "10%", left: "4%", pointerEvents: "none" }}><SketchX size={80} opacity={0.1} /></div>
        <div style={{ position: "absolute", bottom: "12%", right: "4%", pointerEvents: "none" }}><SketchX size={64} opacity={0.1} /></div>
        <div style={{ position: "absolute", top: "25%", right: "10%", pointerEvents: "none" }}><SketchStar size={50} opacity={0.12} /></div>
        <div style={{ position: "absolute", bottom: "25%", left: "10%", pointerEvents: "none" }}><SketchStar size={40} opacity={0.12} /></div>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", fontFamily: "'Anton',sans-serif", fontSize: "clamp(5rem,16vw,14rem)", color: "rgba(255,255,255,0.018)", lineHeight: 1, whiteSpace: "nowrap", pointerEvents: "none", userSelect: "none" }}>START NOW</div>

        <div style={{ maxWidth: 820, margin: "0 auto", textAlign: "center", position: "relative", zIndex: 1 }}>
          <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.6rem", letterSpacing: "0.25em", color: "rgba(255,255,255,0.3)", marginBottom: "1.5rem" }}>
            ✦ 6 STEPS · 1 BOOKING FORM ✦
          </div>

          <h2 style={{ fontFamily: "'Anton',sans-serif", fontSize: "clamp(3.5rem,11vw,9rem)", lineHeight: 0.87, letterSpacing: "0.01em", marginBottom: "2rem" }}>
            <span style={{ display: "block" }}>READY TO</span>
            <span style={{ display: "block", WebkitTextStroke: "2px #fff", color: "transparent" }}>START YOUR</span>
            <span style={{ display: "block", background: "#fff", color: "#111", padding: "0 0.08em", width: "fit-content", margin: "0 auto" }}>BOOKING?</span>
          </h2>

          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "1rem", lineHeight: 1.65, maxWidth: 440, margin: "0 auto 3rem" }}>
            Follow the six steps above and submit your request. Our team will get back to you within 24 hours.
          </p>

          {/* large book now button */}
          <a
            href="#"
            style={{
              display: "inline-block",
              background: "#fff",
              color: "#111",
              padding: "1.25rem 4rem",
              fontFamily: "'Anton',sans-serif",
              fontSize: "clamp(1.25rem,3vw,1.75rem)",
              letterSpacing: "0.18em",
              textDecoration: "none",
              transition: "all 0.25s",
              position: "relative",
              overflow: "hidden",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "#111"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.outline = "2px solid #fff"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.color = "#111"; e.currentTarget.style.outline = "none"; }}
          >
            BOOK NOW
          </a>

          {/* sub-links */}
          <div style={{ display: "flex", justifyContent: "center", gap: "2rem", marginTop: "2.5rem", flexWrap: "wrap" }}>
            <button onClick={() => onNavigate("packages")}
              style={{ background: "none", border: "none", fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: "0.82rem", letterSpacing: "0.15em", color: "rgba(255,255,255,0.45)", cursor: "pointer", borderBottom: "1px solid rgba(255,255,255,0.2)", paddingBottom: "2px", transition: "color 0.2s, border-color 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "#fff"; }}
              onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,0.45)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)"; }}>
              VIEW PACKAGES
            </button>
            <button onClick={() => onNavigate("layouts")}
              style={{ background: "none", border: "none", fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: "0.82rem", letterSpacing: "0.15em", color: "rgba(255,255,255,0.45)", cursor: "pointer", borderBottom: "1px solid rgba(255,255,255,0.2)", paddingBottom: "2px", transition: "color 0.2s, border-color 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "#fff"; }}
              onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,0.45)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)"; }}>
              EXPLORE LAYOUTS
            </button>
            <button onClick={() => onNavigate("samples")}
              style={{ background: "none", border: "none", fontFamily: "'Barlow Condensed',sans-serif", fontWeight: 700, fontSize: "0.82rem", letterSpacing: "0.15em", color: "rgba(255,255,255,0.45)", cursor: "pointer", borderBottom: "1px solid rgba(255,255,255,0.2)", paddingBottom: "2px", transition: "color 0.2s, border-color 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "#fff"; }}
              onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,0.45)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)"; }}>
              SEE SAMPLE OUTPUTS
            </button>
          </div>

          {/* reassurance note */}
          <div style={{ marginTop: "3rem", padding: "1.25rem 2rem", border: "1px solid rgba(255,255,255,0.08)", display: "inline-block" }}>
            <p style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.55rem", letterSpacing: "0.12em", color: "rgba(255,255,255,0.3)", lineHeight: 1.7 }}>
              ✦ Booking request does not guarantee a slot until confirmed by our team.<br />
              ✦ Confirmation via Viber or SMS within 24 hours.<br />
              ✦ Photobooth starts at ₱2,500 · Free transport available.
            </p>
          </div>
        </div>
      </section>

      {/* ══════ FOOTER MINI ══════ */}
      <footer style={{ background: "#080808", borderTop: "1px solid rgba(255,255,255,0.05)", padding: "2rem 1.5rem" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <img src={logoImg} alt="Perfect Shots Photobooth PH" style={{ height: 40, width: "auto", objectFit: "contain" }} />
          <span style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.52rem", letterSpacing: "0.1em", color: "rgba(255,255,255,0.18)" }}>© 2024 PERFECT SHOTS PHOTOBOOTH PH · EST. 2022</span>
          <div style={{ display: "flex", gap: "1.25rem" }}>
            {["Terms", "Privacy", "FAQ"].map(l => <a key={l} href="#" style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.5rem", letterSpacing: "0.1em", color: "rgba(255,255,255,0.22)", textDecoration: "none" }}>{l.toUpperCase()}</a>)}
          </div>
        </div>
      </footer>

      <style>{`
        .step-indicator { display: flex; }
        @media (max-width: 860px) {
          .step-row { grid-template-columns: 1fr !important; }
          .step-image { min-height: 280px !important; order: 1 !important; }
          .step-text  { order: 2 !important; padding: 2.5rem 1.75rem !important; }
          .step-indicator { display: none; }
          .timeline-grid { grid-template-columns: repeat(3,1fr) !important; }
          .timeline-line { display: none; }
          .callout-inner { grid-template-columns: 1fr !important; }
          .faq-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 560px) {
          .timeline-grid { grid-template-columns: repeat(2,1fr) !important; }
        }
        .step-row:hover .step-photo { transform: scale(1.04); }
      `}</style>
    </div>
  );
}
