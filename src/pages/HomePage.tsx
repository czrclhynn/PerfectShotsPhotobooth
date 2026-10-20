import { useCatalog } from "@/lib/api";
import { money } from "@/lib/types";
import { PublicHeader, PublicFooter } from "@/components/PublicShell";
import { Empty, Select, Picture } from "@/components/UI";
import { useState } from "react";

import promoImg from "@/imports/image-1.png";

import sample4rBirthdayImg from "../../assets/images/4R/829508250_1121012003648382_4199104771591100325_n.jpg";

import sample4rDebutImg from "../../assets/images/4R/827410632_1121079540308295_2634377257458982159_n.jpg";

import sample4rWeddingImg from "../../assets/images/4R/837303712_1130235096059406_2990396977197573338_n.jpg";

import sampleDedicationImg from "../../assets/images/Strip Dedication/790426027_1096322982783951_8468782835076672626_n.jpg";

import sampleStripBirthdayImg from "../../assets/images/Strip/661073022_969650162117901_4886145373419887834_n.jpg";

import sampleStripDebutImg from "../../assets/images/Strip/682147332_991180949964822_5895681623426973379_n.jpg";

import samplePolaroidImg from "../../assets/images/polaroid/778958004_1084863323929917_3255830678209466274_n.jpg";

import sampleSingleShotImg from "../../assets/images/single shots (freebies)/845653849_1134145945668321_9104692147069976012_n.jpg";

import heroStripBlueImg from "../../assets/images/hero/strip-blue.png";

import heroStripDedicationImg from "../../assets/images/hero/strip-dedication.png";

/* ─── Data ─── */

/* ─── Small components ─── */

function Stars({ n }: { n: number }) {
  return (
    <div style={{ display: "flex", gap: 3 }}>
      {Array.from({ length: n }).map((_, i) => (
        <svg key={i} width="13" height="13" viewBox="0 0 14 14" fill="#fff">
          <path d="M7 1l1.545 3.13 3.455.502-2.5 2.437.59 3.44L7 8.885l-3.09 1.624.59-3.44L2 4.632l3.455-.502L7 1z" />
        </svg>
      ))}
    </div>
  );
}

function Tape({
  w = 56,
  h = 16,
  rotate = 0,
  top = 0,
  left = "auto",
  right = "auto",
}: {
  w?: number;
  h?: number;
  rotate?: number;
  top?: number;
  left?: number | string;
  right?: number | string;
}) {
  return (
    <div
      className="tape-strip"
      style={{
        width: w,
        height: h,
        transform: `rotate(${rotate}deg)`,
        top,
        left: left as any,
        right: right as any,
        borderRadius: 1,
      }}
    />
  );
}

/* Sketch doodle SVGs matching image-1 style */

function SketchX({ size = 60, opacity = 0.25 }: { size?: number; opacity?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 60 60"
      fill="none"
      stroke="white"
      strokeWidth="2.5"
      strokeLinecap="round"
      style={{ opacity }}
    >
      <line x1="5" y1="5" x2="55" y2="55" />
      <line x1="55" y1="5" x2="5" y2="55" />
      <line x1="8" y1="3" x2="57" y2="52" />
      <line x1="3" y1="8" x2="52" y2="57" />
    </svg>
  );
}

function SketchStar({ size = 40, opacity = 0.3 }: { size?: number; opacity?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      style={{ opacity }}
    >
      <line x1="20" y1="2" x2="20" y2="38" />
      <line x1="2" y1="20" x2="38" y2="20" />
      <line x1="7" y1="7" x2="33" y2="33" />
      <line x1="33" y1="7" x2="7" y2="33" />
    </svg>
  );
}

function SketchCircle({ size = 50, opacity = 0.18 }: { size?: number; opacity?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 50 50"
      fill="none"
      stroke="white"
      strokeWidth="2"
      style={{ opacity }}
    >
      <circle cx="25" cy="25" r="20" strokeDasharray="4 3" />
    </svg>
  );
}

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
      <button className="ps-faq-trigger" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span
          style={{
            fontFamily: "'Barlow Condensed',sans-serif",
            fontWeight: 700,
            fontSize: "1.05rem",
            letterSpacing: "0.04em",
          }}
        >
          {q}
        </span>
        <span
          style={{
            fontFamily: "'Anton',sans-serif",
            fontSize: "1.5rem",
            color: "rgba(255,255,255,0.72)",
            transform: open ? "rotate(45deg)" : "rotate(0)",
            transition: "transform 0.3s",
            flexShrink: 0,
            lineHeight: 1,
          }}
        >
          +
        </span>
      </button>
      <div
        className={`accordion-content ${open ? "open" : ""}`}
        style={{
          maxHeight: open ? 300 : 0,
          overflow: "hidden",
          transition: "max-height 0.35s ease",
          paddingBottom: open ? "1.25rem" : 0,
        }}
      >
        <p
          style={{
            color: "rgba(255,255,255,0.72)",
            fontSize: "0.9rem",
            lineHeight: 1.7,
          }}
        >
          {a}
        </p>
      </div>
    </div>
  );
}

/* ─── Main App ─── */

export default function HomePage({ onNavigate: setPage }: { onNavigate: (page: string) => void }) {
  const { data } = useCatalog();
  const FAQS = [
    {
      q: "Do I need an account to book?",
      a: "No account needed. Submit your request and keep your reference number.",
    },
    {
      q: "Is my booking automatically confirmed?",
      a: "Your request is pending until our team reviews it and confirms the required deposit.",
    },
    {
      q: "Which areas have free transportation?",
      a: data.areas
        .filter((a) => a.fee === 0)
        .map((a) => a.name)
        .join(", "),
    },
    {
      q: "Can I customize the layout?",
      a: "Yes. Describe your theme, colors, and wording in your booking notes.",
    },
  ];
  const PACKAGES = data.packages.map((p) => ({
    ...p,
    price: money(p.price),
    desc: p.description,
    img: p.image,
    tag: "",
  }));
  const FREE_AREAS = data.areas.filter((a) => a.fee === 0).map((a) => a.name);
  const TESTIMONIALS = data.feedback.map((f) => ({
    name: f.name,
    event: f.eventType,
    stars: f.rating,
    quote: f.message,
  }));
  const [filter, setFilter] = useState("All");
  const [eventFilter, setEventFilter] = useState("");

  const gallery = data.samples

    .filter((sample) => sample.status === "active" && sample.image)

    .sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) || (a.displayOrder || 0) - (b.displayOrder || 0),
    )

    .map((sample) => ({
      event: sample.eventTypeId,
      img: sample.image,
      cat: data.packages.find((p) => p.id === sample.packageId)?.name || "Perfect Shots",
    }));

  const filtered = gallery.filter(
    (g) => (filter === "All" || g.cat === filter) && (!eventFilter || g.event === eventFilter),
  );

  return (
    <div
      style={{
        background: "#111010",
        color: "#f0ece3",
        minHeight: "100vh",
        overflowX: "hidden",
      }}
    >
      {/* ══════════ HEADER ══════════ */}
      <PublicHeader />
      <main id="main-content" tabIndex={-1}>
        {/* ══════════ HERO ══════════ */}
        <section
          id="home"
          className="halftone-bg"
          style={{
            position: "relative",
            overflow: "hidden",
            padding: "5rem 1.5rem 4rem",
            minHeight: "95vh",
            display: "flex",
            alignItems: "center",
          }}
        >
          {/* Background sketch decorations */}
          <div
            style={{
              position: "absolute",
              top: "8%",
              right: "6%",
              pointerEvents: "none",
            }}
          >
            <SketchX size={80} opacity={0.18} />
          </div>
          <div
            style={{
              position: "absolute",
              top: "15%",
              right: "22%",
              pointerEvents: "none",
            }}
          >
            <SketchStar size={44} opacity={0.2} />
          </div>
          <div
            style={{
              position: "absolute",
              bottom: "20%",
              left: "3%",
              pointerEvents: "none",
            }}
          >
            <SketchX size={55} opacity={0.15} />
          </div>
          <div
            style={{
              position: "absolute",
              bottom: "10%",
              right: "3%",
              pointerEvents: "none",
            }}
          >
            <SketchCircle size={80} opacity={0.15} />
          </div>

          {/* Giant ghost text */}
          <div
            style={{
              position: "absolute",
              bottom: "-0.1em",
              left: "-0.05em",
              fontFamily: "'Anton',sans-serif",
              fontSize: "clamp(8rem,22vw,20rem)",
              color: "rgba(255,255,255,0.018)",
              lineHeight: 1,
              pointerEvents: "none",
              userSelect: "none",
              whiteSpace: "nowrap",
            }}
          >
            PHOTOBOOTH
          </div>

          <div
            style={{
              maxWidth: 1280,
              margin: "0 auto",
              width: "100%",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "3rem",
              alignItems: "center",
              position: "relative",
              zIndex: 2,
            }}
            className="hero-grid"
          >
            {/* LEFT: Copy */}
            <div>
              {/* Badge */}
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  marginBottom: "1.5rem",
                  border: "1px solid rgba(255,255,255,0.15)",
                  padding: "0.3rem 0.8rem",
                }}
              >
                <svg width="10" height="10" viewBox="0 0 10 10">
                  <circle cx="5" cy="5" r="4" fill="white" opacity="0.7" />
                </svg>
                <span
                  style={{
                    fontFamily: "'Space Mono',monospace",
                    fontSize: "0.6rem",
                    letterSpacing: "0.2em",
                    color: "rgba(255,255,255,0.6)",
                  }}
                >
                  EST. 2022 · METRO MANILA
                </span>
              </div>

              {/* Price callout */}
              <div style={{ marginBottom: "1.25rem" }}>
                <span
                  style={{
                    fontFamily: "'Space Mono',monospace",
                    fontSize: "0.65rem",
                    letterSpacing: "0.2em",
                    color: "rgba(255,255,255,0.72)",
                  }}
                >
                  PHOTOBOOTH STARTS AT
                </span>
                <div
                  style={{
                    fontFamily: "'Anton',sans-serif",
                    fontSize: "clamp(2.5rem,6vw,4.5rem)",
                    lineHeight: 1,
                    color: "#fff",
                    letterSpacing: "0.02em",
                  }}
                >
                  {data.packages.length
                    ? money(Math.min(...data.packages.map((p) => p.price)))
                    : "—"}
                  !
                </div>
              </div>

              {/* Ransom-note mixed headline */}
              <h1 style={{ marginBottom: "1.75rem", lineHeight: 0.88 }}>
                {/* "MAKE YOUR" */}
                <div
                  style={{
                    fontFamily: "'Anton',sans-serif",
                    fontSize: "clamp(3.5rem,8vw,7rem)",
                    letterSpacing: "0.02em",
                    marginBottom: "0.08em",
                  }}
                >
                  <span
                    className="letter-solid"
                    style={{
                      fontFamily: "'Anton',sans-serif",
                      fontSize: "inherit",
                    }}
                  >
                    MAKE&nbsp;
                  </span>
                  <span
                    className="letter-block"
                    style={{
                      fontFamily: "'Barlow Condensed',sans-serif",
                      fontWeight: 900,
                      fontSize: "inherit",
                      verticalAlign: "middle",
                    }}
                  >
                    YOUR
                  </span>
                </div>
                {/* "MEMORIES" - outlined */}
                <div
                  style={{
                    fontFamily: "'Anton',sans-serif",
                    fontSize: "clamp(3.5rem,8vw,7rem)",
                    letterSpacing: "0.02em",
                    marginBottom: "0.08em",
                  }}
                >
                  <span
                    className="letter-outline"
                    style={{
                      fontFamily: "'Anton',sans-serif",
                      fontSize: "inherit",
                      WebkitTextStroke: "3px #fff",
                      color: "transparent",
                    }}
                  >
                    MEMORIES
                  </span>
                </div>
                {/* "LOUD." - block fill */}
                <div
                  style={{
                    fontFamily: "'Barlow Condensed',sans-serif",
                    fontWeight: 900,
                    fontSize: "clamp(3.5rem,8vw,7rem)",
                    letterSpacing: "0.02em",
                  }}
                >
                  <span
                    className="letter-block"
                    style={{
                      background: "#fff",
                      color: "#111",
                      padding: "0 0.1em",
                      fontFamily: "'Anton',sans-serif",
                      fontSize: "inherit",
                    }}
                  >
                    LOUD.
                  </span>
                </div>
              </h1>

              <p
                style={{
                  color: "rgba(255,255,255,0.72)",
                  fontSize: "0.975rem",
                  lineHeight: 1.7,
                  maxWidth: 440,
                  marginBottom: "2.25rem",
                }}
              >
                Affordable photobooth experiences for birthdays, debuts, weddings, graduations, and
                every celebration worth remembering.
              </p>

              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                <a
                  href="#/booking"
                  style={{
                    background: "#fff",
                    color: "#111",
                    padding: "0.85rem 2rem",
                    fontFamily: "'Barlow Condensed',sans-serif",
                    fontWeight: 800,
                    fontSize: "0.9rem",
                    letterSpacing: "0.15em",
                    textDecoration: "none",
                    transition: "background 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#d4d4d4")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "#fff")}
                >
                  BOOK YOUR PHOTOBOOTH
                </a>
                <button
                  onClick={() => setPage("packages")}
                  style={{
                    border: "1.5px solid rgba(255,255,255,0.3)",
                    color: "#fff",
                    padding: "0.85rem 2rem",
                    fontFamily: "'Barlow Condensed',sans-serif",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    letterSpacing: "0.15em",
                    background: "none",
                    cursor: "pointer",
                    transition: "border-color 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#fff")}
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.borderColor = "rgba(255,255,255,0.3)")
                  }
                >
                  VIEW PACKAGES
                </button>
              </div>
            </div>

            {/* RIGHT: Photobooth collage */}
            <div style={{ position: "relative", height: 580 }} className="hero-collage">
              {/* 4R centre */}
              <div
                className="photo-print"
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-52%,-50%) rotate(-3deg)",
                  width: 210,
                  zIndex: 5,
                }}
              >
                <Tape w={58} h={17} rotate={-10} top={-10} left={72} />
                <Picture
                  src={sample4rWeddingImg}
                  alt="Real wedding 4R photobooth output"
                  style={{
                    width: "100%",
                    height: 260,
                    objectFit: "contain",
                    background: "#eee",
                    display: "block",
                  }}
                />
                <div
                  style={{
                    textAlign: "center",
                    marginTop: 6,
                    fontFamily: "'Space Mono',monospace",
                    fontSize: "0.68rem",
                    letterSpacing: "0.15em",
                    color: "#555",
                  }}
                >
                  4R PRINT
                </div>
              </div>

              {/* Strip left */}
              <div
                className="photo-strip"
                style={{
                  position: "absolute",
                  top: "12%",
                  left: "10%",
                  transform: "rotate(7deg)",
                  width: 84,
                  zIndex: 4,
                }}
              >
                <Tape w={40} h={14} rotate={9} top={-9} left={18} />
                <div
                  style={{
                    position: "absolute",
                    top: -30,
                    left: 0,
                    width: "100%",
                    textAlign: "center",
                    fontFamily: "'Space Mono',monospace",
                    fontSize: "0.6rem",
                    letterSpacing: "0.08em",
                    color: "#f0ece3",
                    whiteSpace: "nowrap",
                  }}
                >
                  Strip
                </div>
                <Picture
                  src={heroStripBlueImg}
                  alt="Real blue birthday photo strip output"
                  style={{
                    width: "100%",
                    height: 250,
                    objectFit: "contain",
                    display: "block",
                  }}
                />
              </div>

              {/* Strip right */}
              <div
                className="photo-strip"
                style={{
                  position: "absolute",
                  top: "10%",
                  right: "13%",
                  transform: "rotate(-11deg)",
                  width: 84,
                  zIndex: 6,
                }}
              >
                <Tape w={40} h={14} rotate={11} top={-6} left={18} />
                <div
                  style={{
                    position: "absolute",
                    top: -30,
                    left: 0,
                    width: "100%",
                    textAlign: "center",
                    fontFamily: "'Space Mono',monospace",
                    fontSize: "0.6rem",
                    letterSpacing: "0.08em",
                    color: "#f0ece3",
                    whiteSpace: "nowrap",
                  }}
                >
                  Strip Dedication
                </div>
                <Picture
                  src={heroStripDedicationImg}
                  alt="Real birthday and baptism dedication strip output"
                  style={{
                    width: "100%",
                    height: 255,
                    objectFit: "contain",
                    display: "block",
                  }}
                />
              </div>

              {/* Single shot bottom-left */}
              <div
                className="photo-print"
                style={{
                  position: "absolute",
                  bottom: "9%",
                  left: "13%",
                  transform: "rotate(-6deg)",
                  width: 148,
                  zIndex: 7,
                }}
              >
                <Picture
                  src={sampleSingleShotImg}
                  alt="Real complimentary single-shot portrait"
                  style={{
                    width: "100%",
                    height: 115,
                    objectFit: "cover",
                    display: "block",
                  }}
                />
                <div
                  style={{
                    textAlign: "center",
                    marginTop: 4,
                    fontFamily: "'Space Mono',monospace",
                    fontSize: "0.68rem",
                    letterSpacing: "0.12em",
                    color: "#444",
                  }}
                >
                  SINGLE SHOT
                </div>
              </div>

              {/* Polaroid bottom-right */}
              <div
                className="photo-print"
                style={{
                  position: "absolute",
                  bottom: "9%",
                  right: "13%",
                  transform: "rotate(4deg)",
                  width: 148,
                  zIndex: 8,
                }}
              >
                <Tape w={40} h={14} rotate={7} top={-9} left={54} />
                <div
                  style={{
                    width: "100%",
                    height: 115,
                    position: "relative",
                    overflow: "hidden",
                    background: "#eee",
                  }}
                >
                  <Picture
                    src={samplePolaroidImg}
                    alt="Left half of a real birthday Polaroid output"
                    style={{
                      width: "200%",
                      height: "100%",
                      maxWidth: "none",
                      objectFit: "cover",
                      objectPosition: "left center",
                      display: "block",
                    }}
                  />
                </div>
                <div
                  style={{
                    textAlign: "center",
                    marginTop: 4,
                    fontFamily: "'Space Mono',monospace",
                    fontSize: "0.68rem",
                    letterSpacing: "0.12em",
                    color: "#444",
                  }}
                >
                  POLAROID
                </div>
              </div>

              {/* Badge ribbon */}
              <div
                style={{
                  position: "absolute",
                  top: "2%",
                  left: "50%",
                  transform: "translateX(-50%) rotate(-2deg)",
                  background: "#fff",
                  color: "#111",
                  padding: "4px 16px",
                  fontFamily: "'Barlow Condensed',sans-serif",
                  fontWeight: 800,
                  fontSize: "0.7rem",
                  letterSpacing: "0.18em",
                  zIndex: 8,
                  whiteSpace: "nowrap",
                }}
              >
                ✦ REAL OUTPUTS ✦
              </div>

              {/* Sketch decorations over collage */}
              <div
                style={{
                  position: "absolute",
                  top: "38%",
                  left: "-4%",
                  pointerEvents: "none",
                  zIndex: 9,
                }}
              >
                <SketchStar size={36} opacity={0.35} />
              </div>
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              bottom: "1.5rem",
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 5,
              opacity: 0.3,
            }}
          >
            <span
              style={{
                fontFamily: "'Space Mono',monospace",
                fontSize: "0.68rem",
                letterSpacing: "0.2em",
              }}
            >
              SCROLL
            </span>
            <div
              style={{
                width: 1,
                height: 30,
                background: "linear-gradient(to bottom, #fff, transparent)",
              }}
            />
          </div>
        </section>

        {/* ══════════ MARQUEE ══════════ */}
        <div
          style={{
            background: "#fff",
            padding: "0.6rem 0",
            overflow: "hidden",
          }}
        >
          <div className="marquee-track">
            {Array.from({ length: 8 }).map((_, i) => (
              <span
                key={i}
                style={{
                  fontFamily: "'Anton',sans-serif",
                  fontSize: "0.82rem",
                  letterSpacing: "0.18em",
                  color: "#111",
                  marginRight: "2rem",
                  whiteSpace: "nowrap",
                }}
              >
                ✦ BIRTHDAYS &nbsp;·&nbsp; DEBUTS &nbsp;·&nbsp; WEDDINGS &nbsp;·&nbsp; GRADUATIONS
                &nbsp;·&nbsp; CORPORATE EVENTS &nbsp;·&nbsp; PARTIES
              </span>
            ))}
          </div>
        </div>

        {/* ══════════ PACKAGES ══════════ */}
        <section id="packages" className="crosshatch-bg" style={{ padding: "7rem 1.5rem" }}>
          <div style={{ maxWidth: 1280, margin: "0 auto" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                marginBottom: "3.5rem",
                flexWrap: "wrap",
                gap: "1rem",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: "'Space Mono',monospace",
                    fontSize: "0.6rem",
                    letterSpacing: "0.22em",
                    color: "rgba(255,255,255,0.72)",
                    marginBottom: "0.75rem",
                  }}
                >
                  02 · PACKAGES
                </div>
                <h2
                  style={{
                    fontFamily: "'Anton',sans-serif",
                    fontSize: "clamp(3rem,7vw,5.5rem)",
                    lineHeight: 0.9,
                    letterSpacing: "0.02em",
                  }}
                >
                  CHOOSE YOUR{" "}
                  <span
                    style={{
                      WebkitTextStroke: "2px #fff",
                      color: "transparent",
                    }}
                  >
                    SHOT.
                  </span>
                </h2>
              </div>
              <p
                style={{
                  color: "rgba(255,255,255,0.72)",
                  maxWidth: 280,
                  fontSize: "0.88rem",
                  lineHeight: 1.65,
                }}
              >
                All packages include setup, props, and printing. Travel fees and optional extras are
                shown when you book.
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(300px,1fr))",
                gap: 1,
                background: "rgba(255,255,255,0.06)",
              }}
            >
              {PACKAGES.map((pkg) => (
                <div
                  key={pkg.name}
                  className="pkg-card"
                  style={{
                    background: "#111010",
                    overflow: "hidden",
                    cursor: "pointer",
                  }}
                >
                  <div
                    style={{
                      position: "relative",
                      height: 210,
                      overflow: "hidden",
                    }}
                  >
                    <Picture
                      src={pkg.img}
                      alt={pkg.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        filter: "brightness(0.7) contrast(1.05)",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background:
                          "linear-gradient(to top, rgba(17,16,16,0.92) 0%, transparent 55%)",
                      }}
                    />
                    {pkg.tag && (
                      <div
                        style={{
                          position: "absolute",
                          top: 12,
                          right: 12,
                          background: "#fff",
                          color: "#111",
                          fontFamily: "'Barlow Condensed',sans-serif",
                          fontWeight: 800,
                          fontSize: "0.62rem",
                          letterSpacing: "0.15em",
                          padding: "3px 10px",
                        }}
                      >
                        {pkg.tag}
                      </div>
                    )}
                  </div>
                  <div style={{ padding: "1.4rem" }}>
                    <h3
                      style={{
                        fontFamily: "'Barlow Condensed',sans-serif",
                        fontWeight: 800,
                        fontSize: "1.3rem",
                        letterSpacing: "0.04em",
                        marginBottom: "0.45rem",
                      }}
                    >
                      {pkg.name}
                    </h3>
                    <p
                      style={{
                        color: "rgba(255,255,255,0.72)",
                        fontSize: "0.85rem",
                        lineHeight: 1.6,
                        marginBottom: "1.25rem",
                      }}
                    >
                      {pkg.desc}
                    </p>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "'Anton',sans-serif",
                          fontSize: "2rem",
                          color: "#fff",
                        }}
                      >
                        {pkg.price}
                      </span>
                      <button
                        onClick={() => setPage("packages")}
                        style={{
                          fontFamily: "'Barlow Condensed',sans-serif",
                          fontWeight: 700,
                          fontSize: "0.72rem",
                          letterSpacing: "0.14em",
                          border: "1px solid rgba(255,255,255,0.2)",
                          background: "none",
                          color: "#fff",
                          padding: "0.45rem 0.9rem",
                          cursor: "pointer",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#fff";
                          e.currentTarget.style.color = "#111";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "none";
                          e.currentTarget.style.color = "#fff";
                        }}
                      >
                        VIEW PACKAGE
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ PROMOTIONAL BANNER (uses image-1) ══════════ */}
        <section style={{ position: "relative", overflow: "hidden" }}>
          <Picture
            src={promoImg}
            alt="Perfect Shots Photobooth PH — Affordable Photobooth promotional graphic"
            style={{
              width: "100%",
              display: "block",
              maxHeight: 700,
              objectFit: "cover",
              objectPosition: "center top",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(to bottom, transparent 60%, #111010 100%)",
            }}
          />
        </section>

        {/* ══════════ GALLERY ══════════ */}
        <section id="samples" style={{ padding: "7rem 1.5rem", background: "#0d0d0d" }}>
          <div style={{ maxWidth: 1280, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: "3rem" }}>
              <div
                style={{
                  fontFamily: "'Space Mono',monospace",
                  fontSize: "0.6rem",
                  letterSpacing: "0.22em",
                  color: "rgba(255,255,255,0.72)",
                  marginBottom: "0.75rem",
                }}
              >
                03 · SAMPLE OUTPUTS
              </div>
              <h2
                style={{
                  fontFamily: "'Anton',sans-serif",
                  fontSize: "clamp(2.8rem,7vw,5.5rem)",
                  lineHeight: 0.9,
                }}
              >
                SEE THE{" "}
                <span style={{ WebkitTextStroke: "2px #fff", color: "transparent" }}>SHOTS.</span>
              </h2>
            </div>

            {/* Gallery filters */}
            <div className="ps-filter-row">
              <Select label="Package" value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="All">All Packages</option>
                {data.packages.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </Select>
              <Select
                label="Event type"
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
              >
                <option value="">All Event Types</option>
                {data.eventTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
              <a className="aw-button" href="#/samples">
                View full gallery
              </a>
            </div>
            {!filtered.length && (
              <Empty title="No matching samples">Choose another package or event type.</Empty>
            )}
            {/* Masonry */}
            <div style={{ columns: "3 260px", gap: "0.6rem" }}>
              {filtered.slice(0, 9).map((item, i) => (
                <div
                  key={i}
                  className="gallery-item"
                  style={{
                    breakInside: "avoid",
                    marginBottom: "0.6rem",
                    position: "relative",
                    border: "1px solid rgba(255,255,255,0.05)",
                    overflow: "hidden",
                  }}
                >
                  <Picture
                    src={item.img}
                    alt={`${item.cat} photobooth sample`}
                    style={{
                      width: "100%",
                      display: "block",
                      objectFit: "contain",
                      filter: "brightness(0.82) contrast(1.05)",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: 0,
                      left: 0,
                      right: 0,
                      padding: "0.6rem 0.8rem",
                      background: "linear-gradient(to top, rgba(0,0,0,0.85), transparent)",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Space Mono',monospace",
                        fontSize: "0.68rem",
                        letterSpacing: "0.14em",
                        color: "rgba(255,255,255,0.7)",
                      }}
                    >
                      {item.cat}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ LAYOUTS ══════════ */}
        <section id="layouts" className="stripe-bg" style={{ padding: "7rem 1.5rem" }}>
          <div
            style={{
              maxWidth: 1280,
              margin: "0 auto",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "5rem",
              alignItems: "center",
            }}
            className="layouts-grid"
          >
            <div>
              <div
                style={{
                  fontFamily: "'Space Mono',monospace",
                  fontSize: "0.6rem",
                  letterSpacing: "0.22em",
                  color: "rgba(255,255,255,0.72)",
                  marginBottom: "0.75rem",
                }}
              >
                04 · LAYOUTS
              </div>
              <h2
                style={{
                  fontFamily: "'Anton',sans-serif",
                  fontSize: "clamp(3rem,7vw,5.5rem)",
                  lineHeight: 0.9,
                  marginBottom: "1.4rem",
                }}
              >
                MAKE IT
                <br />
                <span style={{ WebkitTextStroke: "2px #fff", color: "transparent" }}>YOURS.</span>
              </h2>
              <p
                style={{
                  color: "rgba(255,255,255,0.72)",
                  fontSize: "0.975rem",
                  lineHeight: 1.7,
                  marginBottom: "2rem",
                }}
              >
                Describe your theme, preferred colors, and wording. Our team will create a
                customized layout for your event; available previews appear on the Layouts page.
              </p>
              <button
                onClick={() => setPage("layouts")}
                style={{
                  display: "inline-block",
                  border: "1.5px solid #fff",
                  color: "#fff",
                  padding: "0.85rem 2.25rem",
                  fontFamily: "'Barlow Condensed',sans-serif",
                  fontWeight: 800,
                  fontSize: "0.9rem",
                  letterSpacing: "0.15em",
                  background: "none",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#fff";
                  e.currentTarget.style.color = "#111";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "none";
                  e.currentTarget.style.color = "#fff";
                }}
              >
                EXPLORE LAYOUTS
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: "0.5rem",
              }}
            >
              {[
                sample4rDebutImg,
                sampleStripDebutImg,
                sampleDedicationImg,
                sample4rBirthdayImg,
                sampleStripBirthdayImg,
                samplePolaroidImg,
              ].map((src, i) => (
                <div
                  key={i}
                  className="gallery-item"
                  style={{
                    aspectRatio: i % 3 === 1 ? "3/4" : "2/3",
                    overflow: "hidden",
                    border: "1px solid rgba(255,255,255,0.08)",
                    cursor: "pointer",
                    position: "relative",
                  }}
                >
                  <Picture
                    src={src}
                    alt={`Real customized output ${i + 1}`}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      filter: "brightness(0.65) grayscale(0.2)",
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ HOW IT WORKS ══════════ */}
        <section
          id="how-it-works"
          className="halftone-bg"
          style={{ padding: "7rem 1.5rem", background: "#0d0d0d" }}
        >
          <div style={{ maxWidth: 1280, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: "5rem" }}>
              <div
                style={{
                  fontFamily: "'Space Mono',monospace",
                  fontSize: "0.6rem",
                  letterSpacing: "0.22em",
                  color: "rgba(255,255,255,0.72)",
                  marginBottom: "0.75rem",
                }}
              >
                05 · PROCESS
              </div>
              <h2
                style={{
                  fontFamily: "'Anton',sans-serif",
                  fontSize: "clamp(2.8rem,7vw,5.5rem)",
                  lineHeight: 0.9,
                }}
              >
                HOW IT WORKS.
              </h2>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))",
                gap: 0,
              }}
            >
              {[
                {
                  n: "01",
                  title: "Choose Your Package",
                  desc: "Browse our packages and pick the one that suits your event and budget.",
                },

                {
                  n: "02",
                  title: "Pick Your Date",
                  desc: "Select your preferred event date. We'll check availability and hold your slot.",
                },

                {
                  n: "03",
                  title: "Customize Your Layout",
                  desc: "Send your design ideas, celebrant photos, and event theme details.",
                },

                {
                  n: "04",
                  title: "Submit Your Booking",
                  desc: "Complete the booking form and send your reservation deposit to confirm.",
                },

                {
                  n: "05",
                  title: "Wait for Confirmation",
                  desc: "Our team confirms via Viber or SMS. Then just show up and enjoy the booth!",
                },
              ].map((s, i) => (
                <div
                  key={s.n}
                  style={{
                    padding: "2.25rem 1.5rem",
                    borderLeft: "1px solid rgba(255,255,255,0.07)",
                    borderTop: "1px solid rgba(255,255,255,0.07)",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <div className="ghost-num">{s.n}</div>
                  <div
                    style={{
                      fontFamily: "'Anton',sans-serif",
                      fontSize: "3.5rem",
                      color: "rgba(255,255,255,0.72)",
                      lineHeight: 1,
                      marginBottom: "0.85rem",
                    }}
                  >
                    {s.n}
                  </div>
                  <h3
                    style={{
                      fontFamily: "'Barlow Condensed',sans-serif",
                      fontWeight: 800,
                      fontSize: "1.15rem",
                      letterSpacing: "0.05em",
                      marginBottom: "0.65rem",
                    }}
                  >
                    {s.title}
                  </h3>
                  <p
                    style={{
                      color: "rgba(255,255,255,0.72)",
                      fontSize: "0.85rem",
                      lineHeight: 1.65,
                    }}
                  >
                    {s.desc}
                  </p>
                  {i < 4 && (
                    <div
                      style={{
                        position: "absolute",
                        top: "50%",
                        right: -1,
                        transform: "translateY(-50%)",
                        color: "rgba(255,255,255,0.72)",
                        fontSize: "1.5rem",
                        fontFamily: "'Anton',sans-serif",
                      }}
                    >
                      ›
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ SERVICE AREA ══════════ */}
        <section id="service-area" style={{ padding: "7rem 1.5rem" }}>
          <div style={{ maxWidth: 1280, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: "4rem" }}>
              <div
                style={{
                  fontFamily: "'Space Mono',monospace",
                  fontSize: "0.6rem",
                  letterSpacing: "0.22em",
                  color: "rgba(255,255,255,0.72)",
                  marginBottom: "0.75rem",
                }}
              >
                06 · COVERAGE
              </div>
              <h2
                style={{
                  fontFamily: "'Anton',sans-serif",
                  fontSize: "clamp(2.8rem,7vw,5.5rem)",
                  lineHeight: 0.9,
                }}
              >
                WE'LL BRING
                <br />
                <span style={{ WebkitTextStroke: "2px #fff", color: "transparent" }}>
                  THE BOOTH.
                </span>
              </h2>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1.25rem",
              }}
              className="coverage-grid"
            >
              {/* Free */}
              <div
                style={{
                  border: "1px solid rgba(255,255,255,0.12)",
                  padding: "2.5rem",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 2,
                    background: "linear-gradient(to right, #fff, transparent)",
                  }}
                />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    marginBottom: "1.75rem",
                  }}
                >
                  <div
                    style={{
                      background: "#fff",
                      color: "#111",
                      padding: "0.3rem 0.85rem",
                      fontFamily: "'Barlow Condensed',sans-serif",
                      fontWeight: 800,
                      fontSize: "0.78rem",
                      letterSpacing: "0.15em",
                    }}
                  >
                    FREE
                  </div>
                  <span
                    style={{
                      fontFamily: "'Barlow Condensed',sans-serif",
                      fontWeight: 800,
                      fontSize: "1.05rem",
                      letterSpacing: "0.05em",
                    }}
                  >
                    TRANSPORTATION
                  </span>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "0.3rem 0.75rem",
                  }}
                >
                  {FREE_AREAS.map((a) => (
                    <div
                      key={a}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        color: "rgba(255,255,255,0.72)",
                        fontSize: "0.875rem",
                      }}
                    >
                      <div
                        style={{
                          width: 4,
                          height: 4,
                          background: "#fff",
                          borderRadius: "50%",
                          flexShrink: 0,
                        }}
                      />
                      {a}
                    </div>
                  ))}
                </div>
              </div>

              {/* Paid */}
              <div
                style={{
                  border: "1px solid rgba(255,255,255,0.07)",
                  padding: "2.5rem",
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 2,
                    background: "linear-gradient(to right, rgba(255,255,255,0.2), transparent)",
                  }}
                />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    marginBottom: "1.75rem",
                  }}
                >
                  <div
                    style={{
                      border: "1px solid rgba(255,255,255,0.2)",
                      color: "rgba(255,255,255,0.7)",
                      padding: "0.3rem 0.85rem",
                      fontFamily: "'Barlow Condensed',sans-serif",
                      fontWeight: 800,
                      fontSize: "0.78rem",
                      letterSpacing: "0.15em",
                    }}
                  >
                    PAID
                  </div>
                  <span
                    style={{
                      fontFamily: "'Barlow Condensed',sans-serif",
                      fontWeight: 800,
                      fontSize: "1.05rem",
                      letterSpacing: "0.05em",
                    }}
                  >
                    TRANSPORTATION
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: "'Anton',sans-serif",
                    fontSize: "3.5rem",
                    color: "#fff",
                    lineHeight: 1,
                    marginBottom: "0.5rem",
                  }}
                >
                  {data.areas.some((a) => a.fee > 0)
                    ? money(Math.min(...data.areas.filter((a) => a.fee > 0).map((a) => a.fee))) +
                      "+"
                    : "By quotation"}
                </div>
                <p
                  style={{
                    color: "rgba(255,255,255,0.72)",
                    fontSize: "0.925rem",
                    lineHeight: 1.65,
                    marginBottom: "1.5rem",
                  }}
                >
                  Select your service area during booking to see the listed transportation fee. The
                  team reviews your exact venue before confirmation.
                </p>
                <div
                  style={{
                    borderTop: "1px solid rgba(255,255,255,0.07)",
                    paddingTop: "1.25rem",
                  }}
                >
                  <p
                    style={{
                      color: "rgba(255,255,255,0.72)",
                      fontSize: "0.8rem",
                      lineHeight: 1.6,
                    }}
                  >
                    ✦ Exact fee quoted upon booking confirmation based on your venue address.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════ TESTIMONIALS ══════════ */}
        <section
          id="feedback"
          className="crosshatch-bg"
          style={{ padding: "7rem 1.5rem", background: "#0d0d0d" }}
        >
          <div style={{ maxWidth: 1280, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: "4rem" }}>
              <div
                style={{
                  fontFamily: "'Space Mono',monospace",
                  fontSize: "0.6rem",
                  letterSpacing: "0.22em",
                  color: "rgba(255,255,255,0.72)",
                  marginBottom: "0.75rem",
                }}
              >
                07 · REVIEWS
              </div>
              <h2
                style={{
                  fontFamily: "'Anton',sans-serif",
                  fontSize: "clamp(2.8rem,7vw,5.5rem)",
                  lineHeight: 0.9,
                }}
              >
                THEY HAD A{" "}
                <span style={{ WebkitTextStroke: "2px #fff", color: "transparent" }}>BLAST.</span>
              </h2>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px,1fr))",
                gap: 1,
                background: "rgba(255,255,255,0.05)",
              }}
            >
              {!TESTIMONIALS.length && (
                <Empty title="Your memories, their stories">
                  Customer feedback will appear here after an event and review.
                </Empty>
              )}
              {TESTIMONIALS.map((t, i) => (
                <div
                  key={i}
                  style={{
                    background: "#0d0d0d",
                    padding: "2rem",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'Anton',sans-serif",
                      fontSize: "5rem",
                      color: "rgba(255,255,255,0.06)",
                      lineHeight: 1,
                      position: "absolute",
                      top: "0.5rem",
                      right: "1rem",
                      userSelect: "none",
                    }}
                  >
                    "
                  </div>
                  <Stars n={t.stars} />
                  <p
                    style={{
                      color: "rgba(255,255,255,0.72)",
                      fontSize: "0.9rem",
                      lineHeight: 1.72,
                      margin: "1.1rem 0 1.4rem",
                      fontStyle: "italic",
                    }}
                  >
                    "{t.quote}"
                  </p>
                  <div>
                    <div
                      style={{
                        fontFamily: "'Barlow Condensed',sans-serif",
                        fontWeight: 800,
                        fontSize: "1rem",
                        letterSpacing: "0.05em",
                      }}
                    >
                      {t.name}
                    </div>
                    <div
                      style={{
                        fontFamily: "'Space Mono',monospace",
                        fontSize: "0.68rem",
                        letterSpacing: "0.1em",
                        color: "rgba(255,255,255,0.72)",
                        marginTop: 2,
                      }}
                    >
                      {t.event}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ FAQ ══════════ */}
        <section id="faq" style={{ padding: "7rem 1.5rem" }}>
          <div style={{ maxWidth: 820, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: "4rem" }}>
              <div
                style={{
                  fontFamily: "'Space Mono',monospace",
                  fontSize: "0.6rem",
                  letterSpacing: "0.22em",
                  color: "rgba(255,255,255,0.72)",
                  marginBottom: "0.75rem",
                }}
              >
                08 · FAQ
              </div>
              <h2
                style={{
                  fontFamily: "'Anton',sans-serif",
                  fontSize: "clamp(2.8rem,7vw,5.5rem)",
                  lineHeight: 0.9,
                }}
              >
                GOT QUESTIONS?
              </h2>
            </div>
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}>
              {FAQS.map((f) => (
                <FAQItem key={f.q} q={f.q} a={f.a} />
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ FINAL CTA ══════════ */}
        <section
          id="book"
          className="halftone-bg"
          style={{
            padding: "8rem 1.5rem",
            background: "#0d0d0d",
            position: "relative",
            overflow: "hidden",
            borderTop: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          {/* Sketch deco */}
          <div
            style={{
              position: "absolute",
              top: "10%",
              left: "5%",
              pointerEvents: "none",
            }}
          >
            <SketchX size={90} opacity={0.12} />
          </div>
          <div
            style={{
              position: "absolute",
              bottom: "15%",
              right: "5%",
              pointerEvents: "none",
            }}
          >
            <SketchX size={70} opacity={0.12} />
          </div>
          <div
            style={{
              position: "absolute",
              top: "20%",
              right: "12%",
              pointerEvents: "none",
            }}
          >
            <SketchStar size={50} opacity={0.15} />
          </div>
          <div
            style={{
              position: "absolute",
              bottom: "20%",
              left: "12%",
              pointerEvents: "none",
            }}
          >
            <SketchStar size={40} opacity={0.15} />
          </div>

          {/* Ghost text */}
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%,-50%)",
              fontFamily: "'Anton',sans-serif",
              fontSize: "clamp(6rem,18vw,16rem)",
              color: "rgba(255,255,255,0.018)",
              lineHeight: 1,
              whiteSpace: "nowrap",
              pointerEvents: "none",
              userSelect: "none",
            }}
          >
            BOOK NOW
          </div>

          <div
            style={{
              maxWidth: 900,
              margin: "0 auto",
              textAlign: "center",
              position: "relative",
              zIndex: 1,
            }}
          >
            <div
              style={{
                fontFamily: "'Space Mono',monospace",
                fontSize: "0.6rem",
                letterSpacing: "0.25em",
                color: "rgba(255,255,255,0.72)",
                marginBottom: "1.5rem",
              }}
            >
              ✦ DON'T LET THE MOMENT PASS ✦
            </div>

            <h2
              style={{
                fontFamily: "'Anton',sans-serif",
                fontWeight: 900,
                fontSize: "clamp(4rem,11vw,9.5rem)",
                lineHeight: 0.88,
                letterSpacing: "0.01em",
                marginBottom: "2.5rem",
              }}
            >
              YOUR EVENT
              <br />
              <span style={{ WebkitTextStroke: "2px #fff", color: "transparent" }}>DESERVES</span>
              <br />
              <span
                className="letter-block"
                style={{
                  fontFamily: "'Anton',sans-serif",
                  fontSize: "inherit",
                  background: "#fff",
                  color: "#111",
                  padding: "0 0.08em",
                }}
              >
                A GOOD SHOT.
              </span>
            </h2>

            <p
              style={{
                color: "rgba(255,255,255,0.72)",
                fontSize: "0.975rem",
                lineHeight: 1.65,
                maxWidth: 460,
                margin: "0 auto 3rem",
              }}
            >
              Fill out our booking form and our team will get back to you within 24 hours to confirm
              your date and package.
            </p>

            <button
              onClick={() => setPage("booking")}
              style={{
                display: "inline-block",
                background: "#fff",
                color: "#111",
                padding: "1.1rem 3.5rem",
                fontFamily: "'Barlow Condensed',sans-serif",
                fontWeight: 800,
                fontSize: "1.1rem",
                letterSpacing: "0.22em",
                cursor: "pointer",
                transition: "all 0.25s",
                border: "none",
                boxShadow: "0 0 0 0 rgba(255,255,255,0)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#111";
                e.currentTarget.style.color = "#fff";
                e.currentTarget.style.boxShadow = "0 0 0 2px #fff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#fff";
                e.currentTarget.style.color = "#111";
                e.currentTarget.style.boxShadow = "0 0 0 0 rgba(255,255,255,0)";
              }}
            >
              BOOK NOW
            </button>

            {/* Contact icons */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "3rem",
                marginTop: "3.5rem",
                flexWrap: "wrap",
              }}
            >
              {[
                { icon: "☎", label: "VIBER / SMS", val: data.settings.phone },
                {
                  icon: "💬",
                  label: "FACEBOOK",
                  val: data.settings.businessName,
                },
              ].map((c) => (
                <div key={c.label} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "1.2rem", marginBottom: 4 }}>{c.icon}</div>
                  <div
                    style={{
                      fontFamily: "'Space Mono',monospace",
                      fontSize: "0.68rem",
                      letterSpacing: "0.14em",
                      color: "rgba(255,255,255,0.72)",
                      marginBottom: 3,
                    }}
                  >
                    {c.label}
                  </div>
                  <div
                    style={{
                      color: "rgba(255,255,255,0.72)",
                      fontSize: "0.8rem",
                    }}
                  >
                    {c.val}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ FOOTER ══════════ */}
      </main>
      <PublicFooter />

      {/* Responsive */}
      <style>{`
        @media (max-width: 920px) {
          .hero-grid { grid-template-columns: 1fr !important; }
          .hero-collage { display: none !important; }
          .layouts-grid { grid-template-columns: 1fr !important; }
          .coverage-grid { grid-template-columns: 1fr !important; }
          .footer-grid { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 580px) {
          .footer-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
