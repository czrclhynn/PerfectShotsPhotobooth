import { useState, useEffect } from "react";
import logoImg from "@/imports/image-2.png";
import packageMessageImg from "../../packages/487941967_9593500980716626_2750301961494698204_n.jpg";
import packageStripImg from "../../packages/488184941_9593500844049973_2978490226544787085_n.jpg";
import package4rImg from "../../packages/488246277_9593500790716645_6855577512971705182_n.jpg";
import packagePolaroidImg from "../../packages/488837375_9593500807383310_3250914262167969876_n.jpg";

/* ─── image helper ─── */
const u = (id: string, w = 800, h = 600) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format`;

const IMGS = {
  wedding: u("1596457221755-b96bc3a6df18", 700, 1050),
  party1:  u("1758275557598-00d4d4b78ef0", 700, 500),
  party2:  u("1758275557663-3f43f43d2a45", 700, 900),
  party3:  u("1758275557764-0fc337d4b747", 700, 700),
  party4:  u("1758275557588-12e336174500", 700, 500),
  friends: u("1596367437430-ba4c9a7456ac", 800, 600),
  group:   u("1724861813067-6398fdc681d9", 800, 600),
  couple:  u("1721401870202-8e2264ecced2", 600, 900),
  bride:   u("1591604442449-ecc9943efabf", 600, 900),
};

/* ─── types ─── */
interface Package {
  id: string;
  name: string;
  price: string;
  tag: string;
  desc: string;
  img: string;
  detailImg: string;
  features: string[];
  recommended: string[];
  outputType: "4R" | "Strip" | "Polaroid";
  ismagnet: boolean;
}

/* ─── data ─── */
const PACKAGES: Package[] = [
  {
    id: "4r-standee",
    name: "4R Standee",
    price: "₱2,500",
    tag: "BEST VALUE",
    desc: "Classic 4R prints housed in an elegant standee frame. Clean, premium, and perfect for any event.",
    img: package4rImg,
    detailImg: package4rImg,
    features: [
      "4R-size printed photos (5.4\" × 8.6\")",
      "Customized layout design",
      "Tabletop standee holder included",
      "Unlimited shots during coverage",
      "Props included",
      "On-site printing",
      "1 soft copy per guest via QR",
    ],
    recommended: ["Birthdays","Debut","Graduation","Baptism","Kids Parties"],
    outputType: "4R",
    ismagnet: false,
  },
  {
    id: "4r-magnet",
    name: "4R Magnet",
    price: "₱3,500",
    tag: "POPULAR",
    desc: "Your 4R photos transformed into high-quality fridge magnets. The keepsake guests actually keep.",
    img: package4rImg,
    detailImg: package4rImg,
    features: [
      "4R-size magnet-backed prints",
      "Customized layout design",
      "Premium magnet coating",
      "Unlimited shots during coverage",
      "Props included",
      "On-site printing",
      "1 soft copy per guest via QR",
    ],
    recommended: ["Weddings","Corporate Events","Debut","Anniversaries"],
    outputType: "4R",
    ismagnet: true,
  },
  {
    id: "strip-bookmark-standee",
    name: "Strip Bookmark Standee",
    price: "₱2,500",
    tag: "",
    desc: "Vertical photo strip bookmarks in a chic standee holder. Uniquely fun tokens your guests will treasure.",
    img: packageStripImg,
    detailImg: packageStripImg,
    features: [
      "Photo strip prints (bookmark size)",
      "Customized strip layout design",
      "Tabletop standee holder included",
      "Two strips per session",
      "Unlimited shots during coverage",
      "Props included",
      "On-site printing",
    ],
    recommended: ["Birthdays","Graduations","School Events","Reunions"],
    outputType: "Strip",
    ismagnet: false,
  },
  {
    id: "strip-bookmark-magnet",
    name: "Strip Bookmark Magnet",
    price: "₱3,500",
    tag: "",
    desc: "The beloved bookmark strip upgraded with magnetic backing. A collectible token for every guest.",
    img: packageStripImg,
    detailImg: packageStripImg,
    features: [
      "Photo strip prints with magnet backing",
      "Customized strip layout design",
      "Premium magnet coating",
      "Two strips per session",
      "Unlimited shots during coverage",
      "Props included",
      "On-site printing",
    ],
    recommended: ["Birthdays","Weddings","Debut","Corporate Events"],
    outputType: "Strip",
    ismagnet: true,
  },
  {
    id: "strip-message-nonmagnet",
    name: "Strip with Message",
    price: "₱3,000",
    tag: "",
    desc: "Personalized photo strips featuring a heartfelt message from the celebrant, elegantly printed and packed.",
    img: packageMessageImg,
    detailImg: packageMessageImg,
    features: [
      "Photo strip prints with custom message",
      "Celebrant-personalized message area",
      "Customized strip layout design",
      "Two strips per session",
      "Unlimited shots during coverage",
      "Props included",
      "On-site printing",
    ],
    recommended: ["Birthdays","Debut","Weddings","Graduations"],
    outputType: "Strip",
    ismagnet: false,
  },
  {
    id: "strip-message-magnet",
    name: "Strip with Message Magnet",
    price: "₱3,500",
    tag: "BESTSELLER",
    desc: "Everything you love about the message strip — now with premium magnetic finish for lasting memories.",
    img: packageMessageImg,
    detailImg: packageMessageImg,
    features: [
      "Photo strip prints with custom message",
      "Celebrant-personalized message area",
      "Premium magnet coating",
      "Customized strip layout design",
      "Two strips per session",
      "Unlimited shots during coverage",
      "Props included",
      "On-site printing",
    ],
    recommended: ["Weddings","Debut","Anniversaries","Special Occasions"],
    outputType: "Strip",
    ismagnet: true,
  },
  {
    id: "polaroid-standee",
    name: "Polaroid Standee",
    price: "₱3,800",
    tag: "NEW",
    desc: "A 3×4 Polaroid frame package with high-quality 4R prints and a free customized layout.",
    img: packagePolaroidImg,
    detailImg: packagePolaroidImg,
    features: [
      "2 hours unlimited shots",
      "3×4 Polaroid frame",
      "2 shots per session",
      "High-quality 4R prints",
      "Non-fade and waterproof",
      "Free customized layout",
      "Freebies: 5 pcs ref magnet",
    ],
    recommended: ["Birthdays","Debut","Weddings","Special Occasions"],
    outputType: "Polaroid",
    ismagnet: false,
  },
  {
    id: "polaroid-standee-magnet",
    name: "Polaroid Standee Magnet",
    price: "₱4,800",
    tag: "NEW",
    desc: "The magnetic version of the Polaroid Standee package for a lasting event keepsake.",
    img: packagePolaroidImg,
    detailImg: packagePolaroidImg,
    features: [
      "2 hours unlimited shots",
      "3×4 Polaroid frame with magnetic finish",
      "2 shots per session",
      "High-quality 4R prints",
      "Non-fade and waterproof",
      "Free customized layout",
      "Freebies: 5 pcs ref magnet",
    ],
    recommended: ["Birthdays","Debut","Weddings","Special Occasions"],
    outputType: "Polaroid",
    ismagnet: true,
  },
];

const ADDONS = [
  { name: "1 Hour Stop Time",        price: "₱600",   desc: "Pause the clock — the booth stays set up but stops shooting for 1 hour mid-event.", icon: "⏸" },
  { name: "1 Hour Extension Standee", price: "₱1,000", desc: "Extend your standee package coverage by a full hour to keep the fun going.", icon: "⏱" },
  { name: "1 Hour Extension Magnet",  price: "₱1,500", desc: "Extend your magnet package coverage by a full hour for more memorable shots.", icon: "🧲" },
];

const NAV = ["Home","Packages","Layouts","Samples","How It Works","Feedback","FAQ"];

/* ─── sketch SVGs (matching homepage style) ─── */
function SketchX({ size = 60, opacity = 0.2 }: { size?: number; opacity?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" style={{ opacity }}>
      <line x1="5" y1="5" x2="55" y2="55"/><line x1="55" y1="5" x2="5" y2="55"/>
      <line x1="8" y1="3" x2="57" y2="52"/><line x1="3" y1="8" x2="52" y2="57"/>
    </svg>
  );
}
function SketchStar({ size = 40, opacity = 0.25 }: { size?: number; opacity?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" style={{ opacity }}>
      <line x1="20" y1="2" x2="20" y2="38"/><line x1="2" y1="20" x2="38" y2="20"/>
      <line x1="7" y1="7" x2="33" y2="33"/><line x1="33" y1="7" x2="7" y2="33"/>
    </svg>
  );
}

/* ─── detail panel / modal ─── */
function DetailPanel({ pkg, onClose }: { pkg: Package; onClose: () => void }) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", handler); };
  }, [onClose]);

  return (
    <div
      style={{ position:"fixed", inset:0, zIndex:500, display:"flex", alignItems:"stretch" }}
      onClick={onClose}
    >
      {/* backdrop */}
      <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.75)", backdropFilter:"blur(6px)" }}/>

      {/* panel */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          position:"absolute", top:0, right:0, bottom:0,
          width:"min(640px, 100vw)",
          background:"#111010",
          borderLeft:"1px solid rgba(255,255,255,0.1)",
          overflowY:"auto",
          display:"flex", flexDirection:"column",
          animation:"slideIn 0.3s ease",
        }}
      >
        <style>{`
          @keyframes slideIn { from { transform: translateX(100%); opacity:0; } to { transform: translateX(0); opacity:1; } }
        `}</style>

        {/* Close */}
        <button
          onClick={onClose}
          style={{ position:"sticky", top:0, zIndex:10, alignSelf:"flex-end", background:"rgba(17,16,16,0.95)", border:"none", color:"rgba(255,255,255,0.6)", cursor:"pointer", padding:"1rem 1.25rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.75rem", letterSpacing:"0.15em", display:"flex", alignItems:"center", gap:"0.5rem", width:"100%", justifyContent:"flex-end", borderBottom:"1px solid rgba(255,255,255,0.07)" }}
          onMouseEnter={e => (e.currentTarget.style.color="#fff")}
          onMouseLeave={e => (e.currentTarget.style.color="rgba(255,255,255,0.6)")}
        >
          ESC · CLOSE
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>

        {/* Hero image */}
        <div style={{ position:"relative", height:320, flexShrink:0, overflow:"hidden" }}>
          <img src={pkg.detailImg} alt={pkg.name} style={{ width:"100%", height:"100%", objectFit:"cover", filter:"brightness(0.65) contrast(1.05)" }}/>
          <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top, #111010 0%, transparent 55%)" }}/>
          {pkg.tag && (
            <div style={{ position:"absolute", top:16, left:16, background:"#fff", color:"#111", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.65rem", letterSpacing:"0.15em", padding:"4px 12px" }}>{pkg.tag}</div>
          )}
          {/* output type badge */}
          <div style={{ position:"absolute", top:16, right:16, border:"1px solid rgba(255,255,255,0.35)", color:"rgba(255,255,255,0.7)", fontFamily:"'Space Mono',monospace", fontSize:"0.55rem", letterSpacing:"0.15em", padding:"4px 10px" }}>
            {pkg.outputType}{pkg.ismagnet ? " · MAGNET" : ""}
          </div>
        </div>

        {/* Content */}
        <div style={{ padding:"2rem", flex:1 }}>
          {/* Name + price */}
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"1rem", gap:"1rem" }}>
            <h2 style={{ fontFamily:"'Anton',sans-serif", fontSize:"2.25rem", lineHeight:0.9, letterSpacing:"0.02em" }}>{pkg.name}</h2>
            <div style={{ textAlign:"right", flexShrink:0 }}>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.35)", marginBottom:2 }}>STARTS AT</div>
              <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"2.25rem", lineHeight:1 }}>{pkg.price}</div>
            </div>
          </div>

          <p style={{ color:"rgba(255,255,255,0.5)", fontSize:"0.925rem", lineHeight:1.7, marginBottom:"2rem", borderBottom:"1px solid rgba(255,255,255,0.08)", paddingBottom:"2rem" }}>
            {pkg.desc}
          </p>

          {/* What's included */}
          <div style={{ marginBottom:"2rem" }}>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.18em", color:"rgba(255,255,255,0.35)", marginBottom:"1rem" }}>WHAT'S INCLUDED</div>
            <div style={{ display:"flex", flexDirection:"column", gap:"0.6rem" }}>
              {pkg.features.map(f => (
                <div key={f} style={{ display:"flex", alignItems:"flex-start", gap:"0.75rem" }}>
                  <div style={{ width:16, height:16, border:"1px solid rgba(255,255,255,0.3)", borderRadius:0, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, marginTop:2 }}>
                    <svg width="9" height="9" viewBox="0 0 10 10"><path d="M1.5 5L4 7.5 8.5 2.5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </div>
                  <span style={{ color:"rgba(255,255,255,0.7)", fontSize:"0.875rem", lineHeight:1.5 }}>{f}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended for */}
          <div style={{ marginBottom:"2.5rem" }}>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.18em", color:"rgba(255,255,255,0.35)", marginBottom:"0.9rem" }}>RECOMMENDED FOR</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:"0.4rem" }}>
              {pkg.recommended.map(r => (
                <span key={r} style={{ border:"1px solid rgba(255,255,255,0.15)", color:"rgba(255,255,255,0.6)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:600, fontSize:"0.8rem", letterSpacing:"0.1em", padding:"0.25rem 0.75rem" }}>
                  {r}
                </span>
              ))}
            </div>
          </div>

          {/* CTA */}
          <a
            href="#book"
            onClick={onClose}
            style={{ display:"block", textAlign:"center", background:"#fff", color:"#111", padding:"1rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"1rem", letterSpacing:"0.2em", textDecoration:"none", transition:"all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.background="#111"; e.currentTarget.style.color="#fff"; e.currentTarget.style.outline="2px solid #fff"; }}
            onMouseLeave={e => { e.currentTarget.style.background="#fff"; e.currentTarget.style.color="#111"; e.currentTarget.style.outline="none"; }}
          >
            BOOK THIS PACKAGE
          </a>

          {/* small note */}
          <p style={{ textAlign:"center", marginTop:"0.75rem", fontFamily:"'Space Mono',monospace", fontSize:"0.52rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.2)" }}>
            Confirmation within 24hrs via Viber or SMS
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─── Package card ─── */
function PkgCard({ pkg, onSelect }: { pkg: Package; onSelect: () => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ background:"#111010", border:"1px solid rgba(255,255,255,0.07)", display:"flex", flexDirection:"column", overflow:"hidden", cursor:"pointer", transition:"transform 0.25s, box-shadow 0.25s", transform: hovered ? "translateY(-5px)" : "translateY(0)", boxShadow: hovered ? "0 20px 60px rgba(0,0,0,0.6)" : "0 2px 12px rgba(0,0,0,0.4)" }}
    >
      {/* image */}
      <div style={{ position:"relative", height:240, overflow:"hidden", flexShrink:0 }}>
        <img
          src={pkg.img}
          alt={`${pkg.name} sample output`}
          style={{ width:"100%", height:"100%", objectFit:"cover", filter:"brightness(0.7) contrast(1.05)", transition:"transform 0.4s", transform: hovered ? "scale(1.06)" : "scale(1)" }}
        />
        <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top, rgba(17,16,16,0.95) 0%, transparent 50%)" }}/>

        {/* Output type label top-left */}
        <div style={{ position:"absolute", top:12, left:12, fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.55)", border:"1px solid rgba(255,255,255,0.2)", padding:"3px 8px" }}>
          {pkg.outputType}{pkg.ismagnet ? " · MAGNET" : " · STANDEE"}
        </div>

        {/* Badge top-right */}
        {pkg.tag && (
          <div style={{ position:"absolute", top:12, right:12, background:"#fff", color:"#111", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.62rem", letterSpacing:"0.14em", padding:"3px 10px" }}>
            {pkg.tag}
          </div>
        )}
      </div>

      {/* body */}
      <div style={{ padding:"1.5rem", display:"flex", flexDirection:"column", flex:1 }}>
        <h3 style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"1.4rem", letterSpacing:"0.04em", marginBottom:"0.4rem" }}>{pkg.name}</h3>
        <p style={{ color:"rgba(255,255,255,0.45)", fontSize:"0.85rem", lineHeight:1.6, marginBottom:"1.25rem", flex:1 }}>{pkg.desc}</p>

        {/* features preview */}
        <div style={{ marginBottom:"1.4rem", display:"flex", flexDirection:"column", gap:"0.4rem" }}>
          {pkg.features.slice(0, 4).map(f => (
            <div key={f} style={{ display:"flex", alignItems:"center", gap:"0.6rem" }}>
              <div style={{ width:3, height:3, background:"rgba(255,255,255,0.4)", borderRadius:"50%", flexShrink:0 }}/>
              <span style={{ color:"rgba(255,255,255,0.4)", fontSize:"0.78rem", lineHeight:1.4 }}>{f}</span>
            </div>
          ))}
          {pkg.features.length > 4 && (
            <div style={{ color:"rgba(255,255,255,0.25)", fontSize:"0.72rem", fontFamily:"'Space Mono',monospace", letterSpacing:"0.08em", marginTop:2 }}>
              +{pkg.features.length - 4} more included
            </div>
          )}
        </div>

        {/* price + cta */}
        <div style={{ borderTop:"1px solid rgba(255,255,255,0.08)", paddingTop:"1.25rem", display:"flex", alignItems:"center", justifyContent:"space-between", gap:"0.75rem" }}>
          <div>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.3)", marginBottom:2 }}>PRICE</div>
            <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"2rem", lineHeight:1 }}>{pkg.price}</div>
          </div>
          <button
            onClick={onSelect}
            style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.75rem", letterSpacing:"0.14em", background:"#fff", color:"#111", border:"none", padding:"0.6rem 1.1rem", cursor:"pointer", transition:"all 0.2s", whiteSpace:"nowrap" }}
            onMouseEnter={e => { e.currentTarget.style.background="#111"; e.currentTarget.style.color="#fff"; e.currentTarget.style.outline="1.5px solid #fff"; }}
            onMouseLeave={e => { e.currentTarget.style.background="#fff"; e.currentTarget.style.color="#111"; e.currentTarget.style.outline="none"; }}
          >
            VIEW DETAILS
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Main page ─── */
export default function PackagesPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selected, setSelected] = useState<Package | null>(null);

  return (
    <div style={{ background:"#111010", color:"#f0ece3", minHeight:"100vh", overflowX:"hidden" }}>

      {/* ══════ HEADER ══════ */}
      <header style={{ position:"sticky", top:0, zIndex:200, background:"rgba(17,16,16,0.93)", backdropFilter:"blur(14px)", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
        <div style={{ maxWidth:1280, margin:"0 auto", padding:"0 1.5rem", display:"flex", alignItems:"center", justifyContent:"space-between", height:70 }}>
          <button onClick={() => onNavigate("home")} style={{ background:"none", border:"none", cursor:"pointer", padding:0, display:"flex", alignItems:"center" }}>
            <img src={logoImg} alt="Perfect Shots Photobooth PH" style={{ height:48, width:"auto", objectFit:"contain" }}/>
          </button>

          <nav className="hidden lg:flex" style={{ display:"flex", gap:"1.5rem", alignItems:"center" }}>
            {NAV.map(l => (
              <button
                key={l}
                onClick={() => { if(l==="Home") onNavigate("home"); if(l==="Layouts") onNavigate("layouts"); if(l==="Samples") onNavigate("samples"); }}
                style={{ background:"none", border:"none", fontSize:"0.72rem", letterSpacing:"0.1em", color: l === "Packages" ? "#fff" : "rgba(255,255,255,0.5)", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:500, padding:0, position:"relative" }}
              >
                {l.toUpperCase()}
                {l === "Packages" && <div style={{ position:"absolute", bottom:-3, left:0, right:0, height:1.5, background:"#fff" }}/>}
              </button>
            ))}
          </nav>

          <div style={{ display:"flex", alignItems:"center", gap:"0.75rem" }}>
            <a href="#book-cta"
              style={{ background:"#fff", color:"#111", padding:"0.5rem 1.4rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.82rem", letterSpacing:"0.15em", textDecoration:"none" }}>
              BOOK NOW
            </a>
            <button className="lg:hidden" onClick={() => setMenuOpen(o => !o)}
              style={{ background:"none", border:"none", color:"#fff", cursor:"pointer", padding:4 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {menuOpen ? <path d="M18 6L6 18M6 6l12 12"/> : <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>}
              </svg>
            </button>
          </div>
        </div>
        {menuOpen && (
          <div style={{ background:"#0e0e0e", borderTop:"1px solid rgba(255,255,255,0.06)", padding:"1rem 1.5rem 1.5rem" }}>
            {NAV.map(l => (
              <button key={l} onClick={() => { setMenuOpen(false); if(l==="Home") onNavigate("home"); if(l==="Layouts") onNavigate("layouts"); }}
                style={{ display:"block", width:"100%", textAlign:"left", background:"none", border:"none", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"1.4rem", letterSpacing:"0.1em", color: l==="Packages" ? "#fff" : "rgba(255,255,255,0.55)", cursor:"pointer", padding:"0.6rem 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* ══════ PAGE HERO ══════ */}
      <section
        className="halftone-bg"
        style={{ position:"relative", overflow:"hidden", padding:"6rem 1.5rem 5rem", textAlign:"center" }}
      >
        {/* sketch decos */}
        <div style={{ position:"absolute", top:"15%", left:"4%",  pointerEvents:"none" }}><SketchX size={70} opacity={0.14}/></div>
        <div style={{ position:"absolute", top:"20%", right:"5%", pointerEvents:"none" }}><SketchStar size={50} opacity={0.18}/></div>
        <div style={{ position:"absolute", bottom:"10%", left:"8%", pointerEvents:"none" }}><SketchX size={45} opacity={0.12}/></div>
        <div style={{ position:"absolute", bottom:"8%", right:"6%", pointerEvents:"none" }}><SketchStar size={38} opacity={0.16}/></div>

        {/* ghost bg */}
        <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", fontFamily:"'Anton',sans-serif", fontSize:"clamp(6rem,18vw,16rem)", color:"rgba(255,255,255,0.018)", lineHeight:1, whiteSpace:"nowrap", pointerEvents:"none", userSelect:"none" }}>
          PACKAGES
        </div>

        <div style={{ position:"relative", zIndex:1 }}>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.22em", color:"rgba(255,255,255,0.4)", marginBottom:"1.25rem" }}>
            PERFECT SHOTS PHOTOBOOTH PH · PACKAGES
          </div>
          <h1 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(3rem,9vw,7.5rem)", lineHeight:0.88, letterSpacing:"0.02em", marginBottom:"1.5rem" }}>
            CHOOSE YOUR{" "}
            <span style={{ WebkitTextStroke:"2px #fff", color:"transparent" }}>SHOT.</span>
          </h1>
          <p style={{ color:"rgba(255,255,255,0.45)", fontSize:"1.05rem", lineHeight:1.65, maxWidth:520, margin:"0 auto 2.5rem" }}>
            Simple packages. Fun memories. Something for every celebration.
          </p>

          {/* quick stats */}
          <div style={{ display:"inline-flex", gap:0, border:"1px solid rgba(255,255,255,0.1)", overflow:"hidden", flexWrap:"wrap", justifyContent:"center" }}>
            {[
              { n:"6", l:"Packages" },
              { n:"₱2,500", l:"Starting At" },
              { n:"Free", l:"Transport" },
              { n:"24H", l:"Confirmation" },
            ].map((s, i) => (
              <div key={i} style={{ padding:"1rem 1.75rem", borderRight: i<3 ? "1px solid rgba(255,255,255,0.1)" : "none", textAlign:"center" }}>
                <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.5rem", lineHeight:1 }}>{s.n}</div>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.13em", color:"rgba(255,255,255,0.35)", marginTop:3 }}>{s.l.toUpperCase()}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ MARQUEE ══════ */}
      <div style={{ background:"#fff", padding:"0.6rem 0", overflow:"hidden" }}>
        <div className="marquee-track">
          {Array.from({length:8}).map((_,i)=>(
            <span key={i} style={{ fontFamily:"'Anton',sans-serif", fontSize:"0.8rem", letterSpacing:"0.18em", color:"#111", marginRight:"2rem", whiteSpace:"nowrap" }}>
              ✦ 4R STANDEE &nbsp;·&nbsp; 4R MAGNET &nbsp;·&nbsp; STRIP BOOKMARK &nbsp;·&nbsp; STRIP WITH MESSAGE &nbsp;·&nbsp; FREE TRANSPORT
            </span>
          ))}
        </div>
      </div>

      {/* ══════ PACKAGE GRID ══════ */}
      <section id="packages" className="crosshatch-bg" style={{ padding:"6rem 1.5rem" }}>
        <div style={{ maxWidth:1280, margin:"0 auto" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:"3.5rem", flexWrap:"wrap", gap:"1rem" }}>
            <div>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.58rem", letterSpacing:"0.22em", color:"rgba(255,255,255,0.35)", marginBottom:"0.75rem" }}>
                ALL PACKAGES INCLUDE SETUP · PROPS · ON-SITE PRINTING
              </div>
              <h2 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(2.5rem,5vw,4rem)", lineHeight:0.9, letterSpacing:"0.02em" }}>
                6 PACKAGES.<br/>
                <span style={{ WebkitTextStroke:"1.5px #fff", color:"transparent" }}>ALL-IN.</span>
              </h2>
            </div>
            <div style={{ display:"flex", gap:"0.5rem", alignItems:"center" }}>
              <div style={{ width:8, height:8, background:"#fff", borderRadius:"50%" }}/>
              <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(255,255,255,0.4)" }}>Click any card to see full details</span>
            </div>
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(320px,1fr))", gap:"1.25px", background:"rgba(255,255,255,0.05)" }}>
            {PACKAGES.map(pkg => (
              <PkgCard key={pkg.id} pkg={pkg} onSelect={() => setSelected(pkg)}/>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ COMPARISON TABLE ══════ */}
      <section style={{ padding:"6rem 1.5rem", background:"#0d0d0d", overflowX:"auto" }}>
        <div style={{ maxWidth:1280, margin:"0 auto" }}>
          <div style={{ marginBottom:"3rem" }}>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.22em", color:"rgba(255,255,255,0.35)", marginBottom:"0.75rem" }}>COMPARE · AT A GLANCE</div>
            <h2 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(2rem,5vw,3.5rem)", lineHeight:0.9 }}>
              SIDE BY <span style={{ WebkitTextStroke:"1.5px #fff", color:"transparent" }}>SIDE.</span>
            </h2>
          </div>

          <div style={{ overflowX:"auto", WebkitOverflowScrolling:"touch" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", minWidth:700 }}>
              <thead>
                <tr style={{ borderBottom:"2px solid rgba(255,255,255,0.12)" }}>
                  <th style={{ textAlign:"left", padding:"0.75rem 1rem", fontFamily:"'Space Mono',monospace", fontSize:"0.55rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.35)", fontWeight:400 }}>PACKAGE</th>
                  <th style={{ textAlign:"center", padding:"0.75rem 1rem", fontFamily:"'Space Mono',monospace", fontSize:"0.55rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.35)", fontWeight:400 }}>PRICE</th>
                  <th style={{ textAlign:"center", padding:"0.75rem 1rem", fontFamily:"'Space Mono',monospace", fontSize:"0.55rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.35)", fontWeight:400 }}>OUTPUT</th>
                  <th style={{ textAlign:"center", padding:"0.75rem 1rem", fontFamily:"'Space Mono',monospace", fontSize:"0.55rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.35)", fontWeight:400 }}>MAGNET</th>
                  <th style={{ textAlign:"center", padding:"0.75rem 1rem", fontFamily:"'Space Mono',monospace", fontSize:"0.55rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.35)", fontWeight:400 }}>CUSTOM MSG</th>
                  <th style={{ textAlign:"center", padding:"0.75rem 1rem", fontFamily:"'Space Mono',monospace", fontSize:"0.55rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.35)", fontWeight:400 }}>DETAILS</th>
                </tr>
              </thead>
              <tbody>
                {PACKAGES.map((pkg, i) => (
                  <tr key={pkg.id} style={{ borderBottom:"1px solid rgba(255,255,255,0.06)", background: i%2===0 ? "transparent" : "rgba(255,255,255,0.015)" }}>
                    <td style={{ padding:"1rem", verticalAlign:"middle" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:"0.75rem" }}>
                        <img src={pkg.img} alt="" style={{ width:44, height:44, objectFit:"cover", flexShrink:0, filter:"brightness(0.75)" }}/>
                        <div>
                          <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"1rem", letterSpacing:"0.04em" }}>{pkg.name}</div>
                          {pkg.tag && <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.35)", marginTop:2 }}>{pkg.tag}</div>}
                        </div>
                      </div>
                    </td>
                    <td style={{ textAlign:"center", padding:"1rem", fontFamily:"'Anton',sans-serif", fontSize:"1.25rem" }}>{pkg.price}</td>
                    <td style={{ textAlign:"center", padding:"1rem" }}>
                      <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.85rem", letterSpacing:"0.08em", border:"1px solid rgba(255,255,255,0.2)", padding:"2px 10px", color:"rgba(255,255,255,0.6)" }}>{pkg.outputType}</span>
                    </td>
                    <td style={{ textAlign:"center", padding:"1rem" }}>
                      {pkg.ismagnet
                        ? <svg width="18" height="18" viewBox="0 0 20 20" fill="white"><path d="M16.7 3.3C15.1 1.7 13 .8 10.8.8c-4.6 0-8.3 3.7-8.3 8.3 0 2.2.9 4.3 2.4 5.8l1.4-1.4c-1.1-1.1-1.8-2.7-1.8-4.4 0-3.4 2.8-6.3 6.3-6.3 1.7 0 3.3.7 4.4 1.8l1.5-1.3zm-1.4 1.4L13.9 6.1C13.1 5.4 12 5 10.8 5c-3.2 0-5.8 2.6-5.8 5.8 0 1.2.4 2.3 1.1 3.1l1.4-1.4c-.5-.5-.8-1.1-.8-1.7 0-1.7 1.4-3.1 3.1-3.1.6 0 1.2.2 1.7.6l-1.4 1.4H14V5.6l1.3-1.3-.2.4z"/></svg>
                        : <span style={{ color:"rgba(255,255,255,0.2)", fontSize:"1rem" }}>—</span>
                      }
                    </td>
                    <td style={{ textAlign:"center", padding:"1rem" }}>
                      {pkg.name.includes("Message")
                        ? <svg width="18" height="18" viewBox="0 0 20 20" fill="white"><path d="M16.7 3.3C15.1 1.7 13 .8 10.8.8c-4.6 0-8.3 3.7-8.3 8.3 0 2.2.9 4.3 2.4 5.8l1.4-1.4c-1.1-1.1-1.8-2.7-1.8-4.4 0-3.4 2.8-6.3 6.3-6.3 1.7 0 3.3.7 4.4 1.8l1.5-1.3zm-1.4 1.4L13.9 6.1C13.1 5.4 12 5 10.8 5c-3.2 0-5.8 2.6-5.8 5.8 0 1.2.4 2.3 1.1 3.1l1.4-1.4c-.5-.5-.8-1.1-.8-1.7 0-1.7 1.4-3.1 3.1-3.1.6 0 1.2.2 1.7.6l-1.4 1.4H14V5.6l1.3-1.3-.2.4z"/></svg>
                        : <span style={{ color:"rgba(255,255,255,0.2)", fontSize:"1rem" }}>—</span>
                      }
                    </td>
                    <td style={{ textAlign:"center", padding:"1rem" }}>
                      <button onClick={() => setSelected(pkg)}
                        style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.7rem", letterSpacing:"0.12em", border:"1px solid rgba(255,255,255,0.2)", background:"none", color:"rgba(255,255,255,0.6)", padding:"0.4rem 0.8rem", cursor:"pointer", transition:"all 0.2s" }}
                        onMouseEnter={e => { e.currentTarget.style.background="#fff"; e.currentTarget.style.color="#111"; }}
                        onMouseLeave={e => { e.currentTarget.style.background="none"; e.currentTarget.style.color="rgba(255,255,255,0.6)"; }}>
                        VIEW
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ══════ ADD-ONS ══════ */}
      <section id="addons" className="stripe-bg" style={{ padding:"6rem 1.5rem" }}>
        <div style={{ maxWidth:1280, margin:"0 auto" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:"3.5rem", flexWrap:"wrap", gap:"1rem" }}>
            <div>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.22em", color:"rgba(255,255,255,0.35)", marginBottom:"0.75rem" }}>EXTRAS · ADD-ONS</div>
              <h2 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(2.5rem,6vw,5rem)", lineHeight:0.9, letterSpacing:"0.02em" }}>
                MAKE IT{" "}
                <span style={{ WebkitTextStroke:"2px #fff", color:"transparent" }}>EXTRA.</span>
              </h2>
            </div>
            <div style={{ maxWidth:280 }}>
              <p style={{ color:"rgba(255,255,255,0.4)", fontSize:"0.875rem", lineHeight:1.65 }}>
                Add-ons can be selected during booking. Mix and match to build the perfect package.
              </p>
            </div>
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(280px,1fr))", gap:"1.25px", background:"rgba(255,255,255,0.06)" }}>
            {ADDONS.map((addon, i) => (
              <div key={i} style={{ background:"#111010", padding:"2.5rem" }}>
                <div style={{ fontSize:"2rem", marginBottom:"1rem" }}>{addon.icon}</div>
                <h3 style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"1.35rem", letterSpacing:"0.04em", marginBottom:"0.5rem" }}>{addon.name}</h3>
                <p style={{ color:"rgba(255,255,255,0.4)", fontSize:"0.875rem", lineHeight:1.65, marginBottom:"1.5rem" }}>{addon.desc}</p>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                  <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"2rem" }}>{addon.price}</div>
                  <div style={{ border:"1px solid rgba(255,255,255,0.15)", padding:"4px 12px", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.4)" }}>ADD-ON</div>
                </div>
              </div>
            ))}
          </div>

          {/* note */}
          <div style={{ marginTop:"2rem", display:"flex", alignItems:"center", gap:"0.75rem" }}>
            <div style={{ width:4, height:4, background:"rgba(255,255,255,0.3)", borderRadius:"50%", flexShrink:0 }}/>
            <p style={{ color:"rgba(255,255,255,0.3)", fontSize:"0.825rem", fontStyle:"italic" }}>
              Add-ons can be selected during booking. Final pricing will be confirmed by our team.
            </p>
          </div>
        </div>
      </section>

      {/* ══════ FAQ MINI ══════ */}
      <section style={{ padding:"5rem 1.5rem", background:"#0d0d0d" }}>
        <div style={{ maxWidth:900, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:"3rem" }}>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.22em", color:"rgba(255,255,255,0.35)", marginBottom:"0.75rem" }}>QUICK ANSWERS</div>
            <h2 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(2rem,5vw,3.5rem)", lineHeight:0.9 }}>PACKAGE FAQ.</h2>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.5rem" }} className="faq-mini-grid">
            {[
              { q:"What's the coverage duration?",    a:"Standard coverage lasts 3–4 hours depending on your chosen package. Extensions are available as add-ons." },
              { q:"Are props included?",               a:"Yes! All packages come with a curated set of props. You can also bring your own to match your event theme." },
              { q:"Can I customize the layout?",       a:"Absolutely. Send us your design ideas, celebrant photos, and event details — our team handles the rest." },
              { q:"Do you print on-site?",             a:"Yes. Our booth prints directly at your event so guests can take home their photos right away." },
            ].map((item) => (
              <div key={item.q} style={{ border:"1px solid rgba(255,255,255,0.07)", padding:"1.5rem" }}>
                <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"1rem", letterSpacing:"0.04em", marginBottom:"0.6rem" }}>{item.q}</div>
                <p style={{ color:"rgba(255,255,255,0.4)", fontSize:"0.875rem", lineHeight:1.65 }}>{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ CTA ══════ */}
      <section id="book-cta" className="halftone-bg" style={{ padding:"8rem 1.5rem", background:"#0d0d0d", position:"relative", overflow:"hidden", borderTop:"1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ position:"absolute", top:"12%", left:"5%",  pointerEvents:"none" }}><SketchX size={80} opacity={0.1}/></div>
        <div style={{ position:"absolute", bottom:"12%", right:"5%", pointerEvents:"none" }}><SketchX size={64} opacity={0.1}/></div>
        <div style={{ position:"absolute", top:"20%", right:"10%", pointerEvents:"none" }}><SketchStar size={48} opacity={0.13}/></div>
        <div style={{ position:"absolute", bottom:"20%", left:"10%", pointerEvents:"none" }}><SketchStar size={38} opacity={0.13}/></div>
        <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", fontFamily:"'Anton',sans-serif", fontSize:"clamp(5rem,16vw,14rem)", color:"rgba(255,255,255,0.018)", lineHeight:1, whiteSpace:"nowrap", pointerEvents:"none", userSelect:"none" }}>READY</div>

        <div style={{ maxWidth:760, margin:"0 auto", textAlign:"center", position:"relative", zIndex:1 }}>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.25em", color:"rgba(255,255,255,0.3)", marginBottom:"1.5rem" }}>✦ PICK YOUR PACKAGE · LOCK IN YOUR DATE ✦</div>
          <h2 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(3.5rem,10vw,8.5rem)", lineHeight:0.88, letterSpacing:"0.01em", marginBottom:"2.5rem" }}>
            READY TO<br/>
            <span style={{ background:"#fff", color:"#111", padding:"0 0.08em" }}>BOOK?</span>
          </h2>
          <p style={{ color:"rgba(255,255,255,0.4)", fontSize:"0.975rem", lineHeight:1.65, maxWidth:420, margin:"0 auto 2.5rem" }}>
            Our team confirms your booking within 24 hours via Viber or SMS. No guesswork, just good shots.
          </p>
          <div style={{ display:"flex", gap:"0.75rem", justifyContent:"center", flexWrap:"wrap" }}>
            <a href="#"
              style={{ display:"inline-block", background:"#fff", color:"#111", padding:"1rem 2.75rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"1rem", letterSpacing:"0.2em", textDecoration:"none", transition:"all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.background="#111"; e.currentTarget.style.color="#fff"; e.currentTarget.style.outline="2px solid #fff"; }}
              onMouseLeave={e => { e.currentTarget.style.background="#fff"; e.currentTarget.style.color="#111"; e.currentTarget.style.outline="none"; }}>
              BOOK NOW
            </a>
            <button onClick={() => onNavigate("home")}
              style={{ display:"inline-block", border:"1.5px solid rgba(255,255,255,0.3)", color:"rgba(255,255,255,0.7)", padding:"1rem 2.25rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"1rem", letterSpacing:"0.18em", background:"none", cursor:"pointer", transition:"border-color 0.2s, color 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor="#fff"; e.currentTarget.style.color="#fff"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.3)"; e.currentTarget.style.color="rgba(255,255,255,0.7)"; }}>
              BACK TO HOME
            </button>
          </div>
        </div>
      </section>

      {/* ══════ FOOTER MINI ══════ */}
      <footer style={{ background:"#080808", borderTop:"1px solid rgba(255,255,255,0.05)", padding:"2rem 1.5rem" }}>
        <div style={{ maxWidth:1280, margin:"0 auto", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:"1rem" }}>
          <img src={logoImg} alt="Perfect Shots Photobooth PH" style={{ height:40, width:"auto", objectFit:"contain" }}/>
          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.52rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.18)" }}>
            © 2024 PERFECT SHOTS PHOTOBOOTH PH · EST. 2022
          </span>
          <div style={{ display:"flex", gap:"1.25rem" }}>
            {["Terms","Privacy","FAQ"].map(l => (
              <a key={l} href="#" style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.25)", textDecoration:"none" }}>{l.toUpperCase()}</a>
            ))}
          </div>
        </div>
      </footer>

      {/* ══════ DETAIL PANEL ══════ */}
      {selected && <DetailPanel pkg={selected} onClose={() => setSelected(null)}/>}

      {/* ══════ RESPONSIVE ══════ */}
      <style>{`
        @media (max-width: 820px) {
          .faq-mini-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
