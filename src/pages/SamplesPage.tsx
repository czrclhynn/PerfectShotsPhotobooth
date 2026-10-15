import { useState, useEffect, useCallback, useRef } from "react";
import logoImg from "@/imports/image-2.png";

/* ─── image helper ─── */
const u = (id: string, w = 700, h = 900) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format`;

/* ─── output types ─── */
type OutputType = "4R" | "Strip" | "Magnet" | "Standee";
type EventType  = "Birthday" | "Debut" | "Wedding" | "Graduation" | "Group";

interface Sample {
  id: string;
  src: string;
  thumb: string;
  output: OutputType;
  event: EventType;
  label: string;
  aspect: "portrait" | "landscape" | "square" | "tall";
}

/* ─── gallery data — 28 items ─── */
const SAMPLES: Sample[] = [
  // Wedding
  { id:"w1", src: u("1596457221755-b96bc3a6df18",1200,1800), thumb: u("1596457221755-b96bc3a6df18",600,900),   output:"4R",      event:"Wedding",    label:"Wedding 4R Print",        aspect:"tall" },
  { id:"w2", src: u("1721401870202-8e2264ecced2",1200,1800), thumb: u("1721401870202-8e2264ecced2",600,900),   output:"Strip",   event:"Wedding",    label:"Wedding Strip",            aspect:"tall" },
  { id:"w3", src: u("1624727828618-ee42ef2ec5cf",1200,800),  thumb: u("1624727828618-ee42ef2ec5cf",600,400),  output:"Magnet",  event:"Wedding",    label:"Wedding Magnet",           aspect:"landscape" },
  { id:"w4", src: u("1596457221755-b96bc3a6df18",800,1200),  thumb: u("1596457221755-b96bc3a6df18",500,750),  output:"Standee", event:"Wedding",    label:"Wedding Standee",          aspect:"portrait" },

  // Debut
  { id:"d1", src: u("1583070012333-6cc68114bedf",1000,1500), thumb: u("1583070012333-6cc68114bedf",500,750),  output:"4R",      event:"Debut",      label:"Debut 4R — Lace Gown",    aspect:"tall" },
  { id:"d2", src: u("1604812651800-d14f7949aa12",800,1200),  thumb: u("1604812651800-d14f7949aa12",500,750),  output:"Strip",   event:"Debut",      label:"Debut Strip",             aspect:"portrait" },
  { id:"d3", src: u("1771019973254-2e5fe9c51db7",900,1200),  thumb: u("1771019973254-2e5fe9c51db7",500,670),  output:"Magnet",  event:"Debut",      label:"Debut Magnet",            aspect:"portrait" },
  { id:"d4", src: u("1633926947455-5e779c3de5c6",800,1200),  thumb: u("1633926947455-5e779c3de5c6",500,750),  output:"4R",      event:"Debut",      label:"Debut 4R — Veil",         aspect:"portrait" },
  { id:"d5", src: u("1549277786-e864938007ad",800,1200),     thumb: u("1549277786-e864938007ad",500,750),     output:"Standee", event:"Debut",      label:"Debut Standee",           aspect:"portrait" },
  { id:"d6", src: u("1550478869-1f9d247b6980",800,1200),     thumb: u("1550478869-1f9d247b6980",500,750),     output:"Strip",   event:"Debut",      label:"Debut Strip — Portrait",  aspect:"portrait" },

  // Birthday
  { id:"b1", src: u("1758275557598-00d4d4b78ef0",1200,800),  thumb: u("1758275557598-00d4d4b78ef0",600,400),  output:"4R",      event:"Birthday",   label:"Birthday 4R",             aspect:"landscape" },
  { id:"b2", src: u("1758275557663-3f43f43d2a45",900,1200),  thumb: u("1758275557663-3f43f43d2a45",500,670),  output:"Strip",   event:"Birthday",   label:"Birthday Strip",          aspect:"portrait" },
  { id:"b3", src: u("1758275557764-0fc337d4b747",900,900),   thumb: u("1758275557764-0fc337d4b747",500,500),  output:"Magnet",  event:"Birthday",   label:"Birthday Magnet",         aspect:"square" },
  { id:"b4", src: u("1758275557588-12e336174500",1200,800),  thumb: u("1758275557588-12e336174500",600,400),  output:"Standee", event:"Birthday",   label:"Birthday Standee",        aspect:"landscape" },
  { id:"b5", src: u("1504196606672-aef5c9cefc92",800,1200),  thumb: u("1504196606672-aef5c9cefc92",500,750),  output:"4R",      event:"Birthday",   label:"Birthday 4R — Balloon",   aspect:"portrait" },
  { id:"b6", src: u("1531566199621-dc7f0969b1e4",800,1200),  thumb: u("1531566199621-dc7f0969b1e4",500,750),  output:"Strip",   event:"Birthday",   label:"Birthday Strip — Pastel", aspect:"portrait" },
  { id:"b7", src: u("1607991097055-7ff2829b0d6d",800,1200),  thumb: u("1607991097055-7ff2829b0d6d",500,750),  output:"Magnet",  event:"Birthday",   label:"Birthday Magnet — HBD",   aspect:"portrait" },

  // Group / Friends
  { id:"g1", src: u("1568680328385-4d5d41a69eee",1200,800),  thumb: u("1568680328385-4d5d41a69eee",600,400),  output:"4R",      event:"Group",      label:"Group 4R Shot",           aspect:"landscape" },
  { id:"g2", src: u("1599318011235-904154a09c36",1200,800),  thumb: u("1599318011235-904154a09c36",600,400),  output:"Strip",   event:"Group",      label:"Group Strip",             aspect:"landscape" },
  { id:"g3", src: u("1581900015930-55d5bab38c99",1200,800),  thumb: u("1581900015930-55d5bab38c99",600,400),  output:"Magnet",  event:"Group",      label:"Group Magnet",            aspect:"landscape" },
  { id:"g4", src: u("1581740013926-5fea72b8e72a",1200,800),  thumb: u("1581740013926-5fea72b8e72a",600,400),  output:"Standee", event:"Group",      label:"Group Standee",           aspect:"landscape" },
  { id:"g5", src: u("1581740775952-8b0c23849f87",1200,800),  thumb: u("1581740775952-8b0c23849f87",600,400),  output:"4R",      event:"Group",      label:"Group 4R — Lying Down",   aspect:"landscape" },
  { id:"g6", src: u("1726864055959-edb5bbb633e7",1200,800),  thumb: u("1726864055959-edb5bbb633e7",600,400),  output:"Strip",   event:"Group",      label:"Group Strip — Fun Poses", aspect:"landscape" },

  // Graduation
  { id:"gr1", src: u("1618355776464-8666794d2520",800,1200), thumb: u("1618355776464-8666794d2520",500,750),  output:"4R",      event:"Graduation", label:"Grad 4R — Cap & Gown",    aspect:"portrait" },
  { id:"gr2", src: u("1624727828618-ee42ef2ec5cf",800,1200), thumb: u("1624727828618-ee42ef2ec5cf",500,750),  output:"Strip",   event:"Graduation", label:"Grad Strip",              aspect:"portrait" },
  { id:"gr3", src: u("1621376225372-c86f16f47a09",800,1200), thumb: u("1621376225372-c86f16f47a09",500,750),  output:"Magnet",  event:"Graduation", label:"Grad Magnet",             aspect:"portrait" },
  { id:"gr4", src: u("1619279302118-43033660826a",800,1200), thumb: u("1619279302118-43033660826a",500,750),  output:"Standee", event:"Graduation", label:"Grad Standee",            aspect:"portrait" },
  { id:"gr5", src: u("1591604442449-ecc9943efabf",800,1200), thumb: u("1591604442449-ecc9943efabf",500,750),  output:"4R",      event:"Graduation", label:"Grad 4R — Bride Portrait",aspect:"portrait" },
];

const FILTERS: Array<"ALL" | OutputType> = ["ALL","4R","Strip","Magnet","Standee"];
const NAV = ["Home","Packages","Layouts","Samples","How It Works","Feedback","FAQ"];

const EVENT_COLORS: Record<EventType, string> = {
  Birthday:   "rgba(252,139,180,0.18)",
  Debut:      "rgba(190,155,255,0.18)",
  Wedding:    "rgba(200,200,200,0.15)",
  Graduation: "rgba(100,180,255,0.18)",
  Group:      "rgba(100,220,160,0.18)",
};

/* ─── sketch decorations ─── */
function SketchX({ size=60, opacity=0.2 }: { size?:number; opacity?:number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" style={{ opacity }}>
      <line x1="5" y1="5" x2="55" y2="55"/><line x1="55" y1="5" x2="5" y2="55"/>
      <line x1="8" y1="3" x2="57" y2="52"/><line x1="3" y1="8" x2="52" y2="57"/>
    </svg>
  );
}
function SketchStar({ size=40, opacity=0.25 }: { size?:number; opacity?:number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" style={{ opacity }}>
      <line x1="20" y1="2" x2="20" y2="38"/><line x1="2" y1="20" x2="38" y2="20"/>
      <line x1="7" y1="7" x2="33" y2="33"/><line x1="33" y1="7" x2="7" y2="33"/>
    </svg>
  );
}

/* ─── lightbox ─── */
function Lightbox({ items, index, onClose, onNav }: {
  items: Sample[];
  index: number;
  onClose: () => void;
  onNav: (i: number) => void;
}) {
  const item = items[index];

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape")     onClose();
      if (e.key === "ArrowRight") onNav(Math.min(index + 1, items.length - 1));
      if (e.key === "ArrowLeft")  onNav(Math.max(index - 1, 0));
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [index, items.length, onClose, onNav]);

  return (
    <div
      style={{ position:"fixed", inset:0, zIndex:600, display:"flex", alignItems:"center", justifyContent:"center" }}
      onClick={onClose}
    >
      {/* backdrop */}
      <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.92)", backdropFilter:"blur(12px)" }}/>

      {/* prev / next hit zones */}
      {index > 0 && (
        <button
          onClick={e => { e.stopPropagation(); onNav(index - 1); }}
          style={{ position:"absolute", left:0, top:0, bottom:0, width:"15%", background:"none", border:"none", cursor:"pointer", zIndex:2, display:"flex", alignItems:"center", justifyContent:"flex-start", paddingLeft:"1.5rem" }}
        >
          <div style={{ width:44, height:44, border:"1.5px solid rgba(255,255,255,0.3)", display:"flex", alignItems:"center", justifyContent:"center", transition:"border-color 0.2s" }}
            onMouseEnter={e => (e.currentTarget.style.borderColor="#fff")}
            onMouseLeave={e => (e.currentTarget.style.borderColor="rgba(255,255,255,0.3)")}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
          </div>
        </button>
      )}
      {index < items.length - 1 && (
        <button
          onClick={e => { e.stopPropagation(); onNav(index + 1); }}
          style={{ position:"absolute", right:0, top:0, bottom:0, width:"15%", background:"none", border:"none", cursor:"pointer", zIndex:2, display:"flex", alignItems:"center", justifyContent:"flex-end", paddingRight:"1.5rem" }}
        >
          <div style={{ width:44, height:44, border:"1.5px solid rgba(255,255,255,0.3)", display:"flex", alignItems:"center", justifyContent:"center", transition:"border-color 0.2s" }}
            onMouseEnter={e => (e.currentTarget.style.borderColor="#fff")}
            onMouseLeave={e => (e.currentTarget.style.borderColor="rgba(255,255,255,0.3)")}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
          </div>
        </button>
      )}

      {/* close */}
      <button
        onClick={onClose}
        style={{ position:"absolute", top:"1.5rem", right:"1.5rem", zIndex:10, background:"none", border:"1.5px solid rgba(255,255,255,0.3)", color:"rgba(255,255,255,0.7)", cursor:"pointer", width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.2s" }}
        onMouseEnter={e => { e.currentTarget.style.borderColor="#fff"; e.currentTarget.style.color="#fff"; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.3)"; e.currentTarget.style.color="rgba(255,255,255,0.7)"; }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
      </button>

      {/* counter */}
      <div style={{ position:"absolute", top:"1.5rem", left:"1.5rem", fontFamily:"'Space Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.2em", color:"rgba(255,255,255,0.35)" }}>
        {index + 1} / {items.length}
      </div>

      {/* main content */}
      <div
        onClick={e => e.stopPropagation()}
        style={{ position:"relative", zIndex:3, display:"flex", flexDirection:"column", alignItems:"center", gap:"1.25rem", maxWidth:"min(90vw, 900px)", width:"100%", padding:"0 1rem" }}
      >
        {/* image frame — photo-print style */}
        <div
          style={{
            background:"#fff",
            padding: item.output === "Strip" ? "8px 8px" : "10px 10px 40px 10px",
            boxShadow:"0 20px 80px rgba(0,0,0,0.9), 0 4px 20px rgba(0,0,0,0.6)",
            maxWidth: item.output === "Strip" ? 280 : "100%",
            width:"100%",
            animation:"lbIn 0.28s ease",
          }}
        >
          <style>{`@keyframes lbIn { from { opacity:0; transform:scale(0.94); } to { opacity:1; transform:scale(1); } }`}</style>
          {item.output === "Strip" ? (
            /* Strip — 3 stacked crops */
            <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
              {[0,1,2].map(n => (
                <img key={n} src={item.src} alt={item.label}
                  style={{ width:"100%", height:160, objectFit:"cover", objectPosition:`center ${n * 50}%`, display:"block", filter:"brightness(0.92) contrast(1.05)" }}/>
              ))}
              <div style={{ textAlign:"center", padding:"8px 0 2px", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.18em", color:"#444" }}>
                PERFECT SHOTS PHOTOBOOTH PH
              </div>
            </div>
          ) : (
            <div style={{ position:"relative" }}>
              <img src={item.src} alt={item.label}
                style={{ width:"100%", maxHeight:"65vh", objectFit:"cover", display:"block", filter:"brightness(0.9) contrast(1.05)" }}/>
              {item.output !== "4R" && (
                <div style={{ textAlign:"center", padding:"8px 0 0", fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.15em", color:"#444" }}>
                  PERFECT SHOTS PHOTOBOOTH PH
                </div>
              )}
            </div>
          )}
        </div>

        {/* metadata row */}
        <div style={{ display:"flex", alignItems:"center", gap:"0.75rem", flexWrap:"wrap", justifyContent:"center" }}>
          <span style={{ border:"1.5px solid #fff", color:"#fff", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.82rem", letterSpacing:"0.18em", padding:"4px 14px" }}>
            {item.output}
          </span>
          <span style={{ border:"1px solid rgba(255,255,255,0.25)", color:"rgba(255,255,255,0.6)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:600, fontSize:"0.78rem", letterSpacing:"0.14em", padding:"4px 14px" }}>
            {item.event}
          </span>
          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.55rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.35)" }}>
            {item.label}
          </span>
        </div>

        {/* keyboard hint */}
        <div style={{ display:"flex", gap:"0.5rem", alignItems:"center" }}>
          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.2)" }}>← → to navigate · ESC to close</span>
        </div>
      </div>
    </div>
  );
}

/* ─── gallery item card ─── */
function GalleryItem({ sample, index, onClick }: { sample: Sample; index: number; onClick: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const [hovered, setHovered] = useState(false);

  const aspectMap = {
    portrait:  "2 / 3",
    tall:      "3 / 4",
    landscape: "4 / 3",
    square:    "1 / 1",
  };

  return (
    <div
      className="gallery-item"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      style={{
        position:"relative",
        overflow:"hidden",
        cursor:"pointer",
        aspectRatio: aspectMap[sample.aspect],
        background:"#1a1a1a",
        border:"1px solid rgba(255,255,255,0.05)",
        breakInside:"avoid",
        marginBottom: "0.6rem",
        transition:"transform 0.25s, box-shadow 0.25s",
        transform: hovered ? "scale(1.015)" : "scale(1)",
        boxShadow: hovered ? "0 12px 40px rgba(0,0,0,0.7)" : "0 2px 8px rgba(0,0,0,0.4)",
      }}
    >
      {/* placeholder shimmer */}
      {!loaded && (
        <div style={{ position:"absolute", inset:0, background:"linear-gradient(90deg,#1a1a1a 25%,#222 50%,#1a1a1a 75%)", backgroundSize:"200% 100%", animation:"shimmer 1.5s infinite" }}/>
      )}
      <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>

      <img
        src={sample.thumb}
        alt={sample.label}
        onLoad={() => setLoaded(true)}
        style={{
          width:"100%", height:"100%", objectFit:"cover", display:"block",
          filter:"brightness(0.82) contrast(1.06)",
          transition:"transform 0.4s, filter 0.3s",
          transform: hovered ? "scale(1.06)" : "scale(1)",
          filter: hovered ? "brightness(0.6) contrast(1.1)" : "brightness(0.82) contrast(1.06)",
          opacity: loaded ? 1 : 0,
        } as React.CSSProperties}
      />

      {/* always-visible output pill */}
      <div style={{
        position:"absolute", top:10, left:10,
        background:"rgba(17,16,16,0.8)", border:"1px solid rgba(255,255,255,0.18)",
        fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.14em",
        color:"rgba(255,255,255,0.7)", padding:"3px 8px", backdropFilter:"blur(4px)",
      }}>
        {sample.output}
      </div>

      {/* event dot */}
      <div style={{
        position:"absolute", top:10, right:10,
        background: EVENT_COLORS[sample.event],
        border:"1px solid rgba(255,255,255,0.15)",
        backdropFilter:"blur(4px)",
        fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.1em",
        color:"rgba(255,255,255,0.65)", padding:"3px 8px",
      }}>
        {sample.event.toUpperCase()}
      </div>

      {/* hover overlay */}
      <div style={{
        position:"absolute", inset:0,
        display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
        gap:"0.5rem",
        opacity: hovered ? 1 : 0,
        transition:"opacity 0.25s",
        background:"rgba(0,0,0,0.25)",
      }}>
        <div style={{ width:44, height:44, border:"2px solid rgba(255,255,255,0.9)", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
        </div>
        <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.18em", color:"rgba(255,255,255,0.9)" }}>VIEW</span>
      </div>
    </div>
  );
}

/* ─── main page ─── */
export default function SamplesPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [menuOpen, setMenuOpen]           = useState(false);
  const [filter, setFilter]               = useState<"ALL" | OutputType>("ALL");
  const [eventFilter, setEventFilter]     = useState<EventType | "ALL">("ALL");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [visibleCount, setVisibleCount]   = useState(16);
  const [isLoadingMore, setLoadingMore]   = useState(false);
  const loaderRef = useRef<HTMLDivElement>(null);

  const filtered = SAMPLES.filter(s => {
    const matchOutput = filter === "ALL" || s.output === filter;
    const matchEvent  = eventFilter === "ALL" || s.event === eventFilter;
    return matchOutput && matchEvent;
  });

  const visible = filtered.slice(0, visibleCount);

  /* infinite scroll */
  useEffect(() => {
    if (!loaderRef.current) return;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && visibleCount < filtered.length) {
        setLoadingMore(true);
        setTimeout(() => { setVisibleCount(n => n + 8); setLoadingMore(false); }, 400);
      }
    }, { threshold: 0.1 });
    obs.observe(loaderRef.current);
    return () => obs.disconnect();
  }, [visibleCount, filtered.length]);

  /* reset count when filter changes */
  useEffect(() => { setVisibleCount(16); }, [filter, eventFilter]);

  const openLightbox = useCallback((idx: number) => setLightboxIndex(idx), []);
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const navLightbox   = useCallback((i: number) => setLightboxIndex(i), []);

  const EVENT_FILTERS: Array<EventType | "ALL"> = ["ALL","Birthday","Debut","Wedding","Graduation","Group"];

  return (
    <div style={{ background:"#111010", color:"#f0ece3", minHeight:"100vh", overflowX:"hidden" }}>

      {/* ══════ HEADER ══════ */}
      <header style={{ position:"sticky", top:0, zIndex:200, background:"rgba(17,16,16,0.93)", backdropFilter:"blur(14px)", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
        <div style={{ maxWidth:1280, margin:"0 auto", padding:"0 1.5rem", display:"flex", alignItems:"center", justifyContent:"space-between", height:70 }}>
          <button onClick={() => onNavigate("home")} style={{ background:"none", border:"none", cursor:"pointer", padding:0 }}>
            <img src={logoImg} alt="Perfect Shots Photobooth PH" style={{ height:48, width:"auto", objectFit:"contain" }}/>
          </button>

          <nav className="hidden lg:flex" style={{ display:"flex", gap:"1.5rem", alignItems:"center" }}>
            {NAV.map(l => (
              <button key={l}
                onClick={() => { if(l==="Home") onNavigate("home"); if(l==="Packages") onNavigate("packages"); if(l==="Layouts") onNavigate("layouts"); }}
                style={{ background:"none", border:"none", fontSize:"0.72rem", letterSpacing:"0.1em", color: l==="Samples" ? "#fff" : "rgba(255,255,255,0.5)", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:500, padding:0, position:"relative" }}>
                {l.toUpperCase()}
                {l==="Samples" && <div style={{ position:"absolute", bottom:-4, left:0, right:0, height:1.5, background:"#fff" }}/>}
              </button>
            ))}
          </nav>

          <div style={{ display:"flex", alignItems:"center", gap:"0.75rem" }}>
            <a href="#samples-cta" style={{ background:"#fff", color:"#111", padding:"0.5rem 1.4rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.82rem", letterSpacing:"0.15em", textDecoration:"none" }}>BOOK NOW</a>
            <button className="lg:hidden" onClick={() => setMenuOpen(o=>!o)} style={{ background:"none", border:"none", color:"#fff", cursor:"pointer", padding:4 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {menuOpen ? <path d="M18 6L6 18M6 6l12 12"/> : <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>}
              </svg>
            </button>
          </div>
        </div>
        {menuOpen && (
          <div style={{ background:"#0e0e0e", borderTop:"1px solid rgba(255,255,255,0.06)", padding:"1rem 1.5rem 1.5rem" }}>
            {NAV.map(l => (
              <button key={l} onClick={() => { setMenuOpen(false); if(l==="Home") onNavigate("home"); if(l==="Packages") onNavigate("packages"); if(l==="Layouts") onNavigate("layouts"); }}
                style={{ display:"block", width:"100%", textAlign:"left", background:"none", border:"none", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"1.4rem", letterSpacing:"0.1em", color: l==="Samples"?"#fff":"rgba(255,255,255,0.55)", cursor:"pointer", padding:"0.6rem 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* ══════ HERO ══════ */}
      <section className="halftone-bg" style={{ position:"relative", overflow:"hidden", padding:"6rem 1.5rem 4.5rem", textAlign:"center" }}>
        <div style={{ position:"absolute", top:"14%", left:"4%", pointerEvents:"none" }}><SketchX size={72} opacity={0.13}/></div>
        <div style={{ position:"absolute", top:"18%", right:"5%", pointerEvents:"none" }}><SketchStar size={50} opacity={0.16}/></div>
        <div style={{ position:"absolute", bottom:"8%", left:"8%", pointerEvents:"none" }}><SketchStar size={36} opacity={0.11}/></div>
        <div style={{ position:"absolute", bottom:"10%", right:"5%", pointerEvents:"none" }}><SketchX size={46} opacity={0.11}/></div>
        <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", fontFamily:"'Anton',sans-serif", fontSize:"clamp(4rem,16vw,14rem)", color:"rgba(255,255,255,0.018)", lineHeight:1, whiteSpace:"nowrap", pointerEvents:"none", userSelect:"none" }}>SAMPLES</div>

        <div style={{ position:"relative", zIndex:1 }}>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.22em", color:"rgba(255,255,255,0.4)", marginBottom:"1.25rem" }}>
            PERFECT SHOTS PHOTOBOOTH PH · SAMPLE OUTPUTS
          </div>
          <h1 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(3rem,9vw,7.5rem)", lineHeight:0.88, letterSpacing:"0.02em", marginBottom:"1.25rem" }}>
            SEE THE{" "}
            <span style={{ WebkitTextStroke:"2px #fff", color:"transparent" }}>SHOTS.</span>
          </h1>
          <p style={{ color:"rgba(255,255,255,0.45)", fontSize:"1.05rem", lineHeight:1.65, maxWidth:480, margin:"0 auto 2.5rem" }}>
            Take a look at some of our photobooth outputs — strips, 4R prints, magnets, and standees from real events.
          </p>

          {/* stat row */}
          <div style={{ display:"inline-flex", gap:0, border:"1px solid rgba(255,255,255,0.1)", flexWrap:"wrap", justifyContent:"center" }}>
            {[
              { n: SAMPLES.filter(s=>s.output==="4R").length,      l:"4R Shots" },
              { n: SAMPLES.filter(s=>s.output==="Strip").length,   l:"Strips" },
              { n: SAMPLES.filter(s=>s.output==="Magnet").length,  l:"Magnets" },
              { n: SAMPLES.filter(s=>s.output==="Standee").length, l:"Standees" },
            ].map((s,i) => (
              <div key={i} style={{ padding:"0.85rem 1.5rem", borderRight: i<3 ? "1px solid rgba(255,255,255,0.1)" : "none", textAlign:"center" }}>
                <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.5rem", lineHeight:1 }}>{s.n}</div>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.13em", color:"rgba(255,255,255,0.35)", marginTop:3 }}>{s.l.toUpperCase()}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ MARQUEE ══════ */}
      <div style={{ background:"#fff", padding:"0.55rem 0", overflow:"hidden" }}>
        <div className="marquee-track">
          {Array.from({length:8}).map((_,i)=>(
            <span key={i} style={{ fontFamily:"'Anton',sans-serif", fontSize:"0.78rem", letterSpacing:"0.18em", color:"#111", marginRight:"2rem", whiteSpace:"nowrap" }}>
              ✦ 4R PRINTS &nbsp;·&nbsp; PHOTO STRIPS &nbsp;·&nbsp; MAGNETS &nbsp;·&nbsp; STANDEES &nbsp;·&nbsp; BIRTHDAYS &nbsp;·&nbsp; DEBUT &nbsp;·&nbsp; WEDDINGS &nbsp;·&nbsp; GRADUATIONS
            </span>
          ))}
        </div>
      </div>

      {/* ══════ FILTER BAR ══════ */}
      <section className="crosshatch-bg" style={{ padding:"4rem 1.5rem 0" }}>
        <div style={{ maxWidth:1280, margin:"0 auto" }}>

          {/* Output type filters */}
          <div style={{ display:"flex", flexWrap:"wrap", gap:"0.4rem", marginBottom:"1rem", alignItems:"center" }}>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.54rem", letterSpacing:"0.16em", color:"rgba(255,255,255,0.3)", marginRight:"0.25rem" }}>OUTPUT:</span>
            {FILTERS.map(f => (
              <button key={f} onClick={() => setFilter(f)}
                style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.85rem", letterSpacing:"0.12em", padding:"0.5rem 1.25rem", border:"1px solid", borderColor: filter===f ? "#fff" : "rgba(255,255,255,0.14)", background: filter===f ? "#fff" : "none", color: filter===f ? "#111" : "rgba(255,255,255,0.5)", cursor:"pointer", transition:"all 0.2s" }}>
                {f}
              </button>
            ))}
          </div>

          {/* Event type filters */}
          <div style={{ display:"flex", flexWrap:"wrap", gap:"0.35rem", marginBottom:"3rem", alignItems:"center" }}>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.54rem", letterSpacing:"0.16em", color:"rgba(255,255,255,0.3)", marginRight:"0.25rem" }}>EVENT:</span>
            {EVENT_FILTERS.map(f => (
              <button key={f} onClick={() => setEventFilter(f)}
                style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:600, fontSize:"0.8rem", letterSpacing:"0.1em", padding:"0.38rem 1rem", border:"1px solid", borderColor: eventFilter===f ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.1)", background: eventFilter===f ? "rgba(255,255,255,0.08)" : "none", color: eventFilter===f ? "#fff" : "rgba(255,255,255,0.4)", cursor:"pointer", transition:"all 0.2s" }}>
                {f}
              </button>
            ))}
            {/* result count */}
            <span style={{ marginLeft:"auto", fontFamily:"'Space Mono',monospace", fontSize:"0.52rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.25)" }}>
              {filtered.length} SHOT{filtered.length !== 1 ? "S" : ""}
            </span>
          </div>

          {/* ── MASONRY GRID ── */}
          {visible.length > 0 ? (
            <div style={{ columns:"4 200px", gap:"0.6rem" }}>
              {visible.map((s, i) => (
                <GalleryItem key={s.id} sample={s} index={i}
                  onClick={() => openLightbox(i)}/>
              ))}
            </div>
          ) : (
            <div style={{ textAlign:"center", padding:"6rem 2rem" }}>
              <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"3rem", color:"rgba(255,255,255,0.08)", marginBottom:"1rem" }}>NO SHOTS FOUND</div>
              <p style={{ color:"rgba(255,255,255,0.3)", fontSize:"0.9rem", marginBottom:"1.5rem" }}>Try a different filter combination.</p>
              <button onClick={() => { setFilter("ALL"); setEventFilter("ALL"); }}
                style={{ background:"#fff", color:"#111", padding:"0.7rem 1.75rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.82rem", letterSpacing:"0.15em", border:"none", cursor:"pointer" }}>
                SHOW ALL
              </button>
            </div>
          )}

          {/* infinite scroll sentinel */}
          {visibleCount < filtered.length && (
            <div ref={loaderRef} style={{ textAlign:"center", padding:"3rem 0 2rem" }}>
              {isLoadingMore ? (
                <div style={{ display:"inline-flex", gap:6, alignItems:"center" }}>
                  {[0,1,2].map(i=>(
                    <div key={i} style={{ width:6, height:6, borderRadius:"50%", background:"rgba(255,255,255,0.3)", animation:`bounce 0.9s ${i*0.18}s infinite ease-in-out` }}/>
                  ))}
                  <style>{`@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}`}</style>
                </div>
              ) : (
                <button onClick={() => setVisibleCount(n => n + 8)}
                  style={{ background:"none", border:"1.5px solid rgba(255,255,255,0.2)", color:"rgba(255,255,255,0.55)", padding:"0.75rem 2rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.85rem", letterSpacing:"0.15em", cursor:"pointer", transition:"all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor="#fff"; e.currentTarget.style.color="#fff"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.2)"; e.currentTarget.style.color="rgba(255,255,255,0.55)"; }}>
                  LOAD MORE — {filtered.length - visibleCount} remaining
                </button>
              )}
            </div>
          )}

          {/* showing all indicator */}
          {visibleCount >= filtered.length && filtered.length > 0 && (
            <div style={{ textAlign:"center", padding:"2.5rem 0", fontFamily:"'Space Mono',monospace", fontSize:"0.52rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.2)" }}>
              ✦ ALL {filtered.length} SHOTS SHOWN ✦
            </div>
          )}
        </div>
      </section>

      {/* ══════ COLLAGE FEATURE ROW ══════ */}
      <section style={{ padding:"5rem 1.5rem", background:"#0d0d0d", overflow:"hidden" }}>
        <div style={{ maxWidth:1280, margin:"0 auto" }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:"1.25px", background:"rgba(255,255,255,0.05)" }} className="collage-row">
            {[
              { src: u("1568680328385-4d5d41a69eee",700,500), label:"Group 4R", tag:"4R" },
              { src: u("1604812651800-d14f7949aa12",500,750), label:"Debut Strip", tag:"Strip" },
              { src: u("1596457221755-b96bc3a6df18",500,750), label:"Wedding Magnet", tag:"Magnet" },
              { src: u("1618355776464-8666794d2520",500,750), label:"Grad Standee", tag:"Standee" },
            ].map((c,i) => (
              <div key={i} style={{ position:"relative", overflow:"hidden", aspectRatio:"3/4", background:"#1a1a1a" }}>
                <img src={c.src} alt={c.label} style={{ width:"100%", height:"100%", objectFit:"cover", filter:"brightness(0.65) contrast(1.05)" }}/>
                <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)" }}/>
                <div style={{ position:"absolute", bottom:14, left:14 }}>
                  <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.45)", marginBottom:4 }}>{c.tag}</div>
                  <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"1.1rem" }}>{c.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ CTA ══════ */}
      <section id="samples-cta" className="halftone-bg" style={{ padding:"8rem 1.5rem", background:"#0d0d0d", position:"relative", overflow:"hidden", borderTop:"1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ position:"absolute", top:"10%", left:"5%",  pointerEvents:"none" }}><SketchX size={80} opacity={0.1}/></div>
        <div style={{ position:"absolute", bottom:"12%", right:"5%", pointerEvents:"none" }}><SketchX size={62} opacity={0.1}/></div>
        <div style={{ position:"absolute", top:"22%", right:"9%", pointerEvents:"none" }}><SketchStar size={46} opacity={0.12}/></div>
        <div style={{ position:"absolute", bottom:"22%", left:"9%", pointerEvents:"none" }}><SketchStar size={38} opacity={0.12}/></div>
        <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", fontFamily:"'Anton',sans-serif", fontSize:"clamp(4rem,14vw,13rem)", color:"rgba(255,255,255,0.018)", lineHeight:1, whiteSpace:"nowrap", pointerEvents:"none", userSelect:"none" }}>LIKE IT?</div>

        <div style={{ maxWidth:820, margin:"0 auto", textAlign:"center", position:"relative", zIndex:1 }}>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.25em", color:"rgba(255,255,255,0.3)", marginBottom:"1.5rem" }}>
            ✦ REAL OUTPUTS · REAL EVENTS ✦
          </div>

          <h2 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(3rem,10vw,8.5rem)", lineHeight:0.88, letterSpacing:"0.01em", marginBottom:"1.5rem" }}>
            LIKE WHAT<br/>
            <span style={{ WebkitTextStroke:"2px #fff", color:"transparent" }}>YOU SEE?</span>
          </h2>

          <p style={{ color:"rgba(255,255,255,0.4)", fontSize:"1rem", lineHeight:1.65, maxWidth:460, margin:"0 auto 2.75rem" }}>
            Get prints this good at your next event. We'll set up, shoot, and print — you just show up and have fun.
          </p>

          <div style={{ display:"flex", gap:"0.75rem", justifyContent:"center", flexWrap:"wrap" }}>
            <a href="#"
              style={{ display:"inline-block", background:"#fff", color:"#111", padding:"1.1rem 3rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"1rem", letterSpacing:"0.2em", textDecoration:"none", transition:"all 0.25s" }}
              onMouseEnter={e => { e.currentTarget.style.background="#111"; e.currentTarget.style.color="#fff"; e.currentTarget.style.outline="2px solid #fff"; }}
              onMouseLeave={e => { e.currentTarget.style.background="#fff"; e.currentTarget.style.color="#111"; e.currentTarget.style.outline="none"; }}>
              BOOK YOUR PHOTOBOOTH
            </a>
            <button onClick={() => onNavigate("packages")}
              style={{ display:"inline-block", border:"1.5px solid rgba(255,255,255,0.3)", color:"rgba(255,255,255,0.7)", padding:"1.1rem 2.25rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"1rem", letterSpacing:"0.18em", background:"none", cursor:"pointer", transition:"all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor="#fff"; e.currentTarget.style.color="#fff"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.3)"; e.currentTarget.style.color="rgba(255,255,255,0.7)"; }}>
              VIEW PACKAGES
            </button>
          </div>

          {/* price note */}
          <div style={{ marginTop:"2.5rem", display:"flex", justifyContent:"center", alignItems:"center", gap:"0.5rem" }}>
            <div style={{ width:4, height:4, background:"rgba(255,255,255,0.25)", borderRadius:"50%" }}/>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.55rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.25)" }}>PHOTOBOOTH STARTS AT ₱2,500 · FREE TRANSPORT AVAILABLE</span>
            <div style={{ width:4, height:4, background:"rgba(255,255,255,0.25)", borderRadius:"50%" }}/>
          </div>
        </div>
      </section>

      {/* ══════ FOOTER MINI ══════ */}
      <footer style={{ background:"#080808", borderTop:"1px solid rgba(255,255,255,0.05)", padding:"2rem 1.5rem" }}>
        <div style={{ maxWidth:1280, margin:"0 auto", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:"1rem" }}>
          <img src={logoImg} alt="Perfect Shots Photobooth PH" style={{ height:40, width:"auto", objectFit:"contain" }}/>
          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.52rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.18)" }}>© 2024 PERFECT SHOTS PHOTOBOOTH PH · EST. 2022</span>
          <div style={{ display:"flex", gap:"1.25rem" }}>
            {["Terms","Privacy","FAQ"].map(l => <a key={l} href="#" style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.22)", textDecoration:"none" }}>{l.toUpperCase()}</a>)}
          </div>
        </div>
      </footer>

      {/* ══════ LIGHTBOX ══════ */}
      {lightboxIndex !== null && (
        <Lightbox
          items={visible}
          index={lightboxIndex}
          onClose={closeLightbox}
          onNav={navLightbox}
        />
      )}

      <style>{`
        @media (max-width: 900px) {
          .collage-row { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 500px) {
          .collage-row { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </div>
  );
}
