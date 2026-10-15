import { useState, useRef, useEffect } from "react";
import logoImg from "@/imports/image-2.png";

/* ─── image helper ─── */
const u = (id: string, w = 600, h = 800) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format`;

/* ─── layout mock previews
   Each card renders a CSS-composed "photobooth layout" frame
   over the photo, simulating a printed strip/4R layout design ─── */
const PHOTOS = {
  pinkDress:    u("1652500439315-2330a8ba744a", 480, 640),
  birthday:     u("1654636035344-7c9751b78633", 480, 640),
  cake:         u("1521310137449-68ce7d967620", 480, 640),
  debutWhite:   u("1604812651800-d14f7949aa12", 480, 700),
  debutLace:    u("1583070012333-6cc68114bedf", 480, 700),
  debutOrnate:  u("1771019973254-2e5fe9c51db7", 480, 700),
  debutVeil:    u("1633926947455-5e779c3de5c6", 480, 700),
  gradSmile:    u("1618355776464-8666794d2520", 480, 640),
  gradBlue:     u("1624727828618-ee42ef2ec5cf", 480, 640),
  gradGown:     u("1621376225372-c86f16f47a09", 480, 640),
  sunflower:    u("1596363969621-c4f16f8e4df1", 480, 640),
  floral:       u("1679321600318-d2cd6fdaea8f", 480, 640),
  sunflower2:   u("1618667066353-06982fc2ea72", 480, 640),
  floralYellow: u("1708992426493-f1d05f240ccc", 480, 640),
  corporate1:   u("1542744173-8e7e53415bb0", 480, 640),
  corporate2:   u("1515169067868-5387ec356754", 480, 640),
  redHair:      u("1779378106780-3016bc3c7915", 480, 640),
  minimal:      u("1763551229559-a16b9376c60c", 480, 640),
  wedding:      u("1596457221755-b96bc3a6df18", 480, 700),
  couple:       u("1721401870202-8e2264ecced2", 480, 700),
};

/* ─── categories ─── */
const CATS = ["All","Birthday","Debut","Wedding","Graduation","Minimal","Floral","Modern","Cute","Corporate"];

/* ─── layout theme palette for mock frame overlays ─── */
const PALETTES: Record<string, { bg: string; accent: string; text: string; border: string }> = {
  pink:    { bg:"#fce7f0", accent:"#e91e8c", text:"#6b0032", border:"#f4afd0" },
  gold:    { bg:"#fdf6e3", accent:"#b8860b", text:"#5a3e00", border:"#d4af37" },
  sage:    { bg:"#eef4ee", accent:"#4a7c59", text:"#2d4a35", border:"#8ab89a" },
  lavender:{ bg:"#f3eef9", accent:"#7c4dbd", text:"#3d1f6e", border:"#c4a8e8" },
  peach:   { bg:"#fff0e8", accent:"#d2691e", text:"#7a3a10", border:"#f4b895" },
  slate:   { bg:"#f0f4f8", accent:"#334e68", text:"#1a2e42", border:"#a0b4c8" },
  mint:    { bg:"#e8faf4", accent:"#20a87a", text:"#0d5c42", border:"#80d8ba" },
  cream:   { bg:"#faf8f3", accent:"#8b7355", text:"#4a3c28", border:"#d4c4a8" },
  coral:   { bg:"#fff0ed", accent:"#e05a3a", text:"#7a2010", border:"#f4a898" },
  navy:    { bg:"#f0f2f8", accent:"#1a2a6c", text:"#0d1a42", border:"#8898cc" },
};

/* ─── layout card data ─── */
interface Layout {
  id: string;
  name: string;
  category: string;
  tags: string[];
  photo: string;
  palette: keyof typeof PALETTES;
  outputType: "4R" | "Strip";
  style: "sunflower" | "roses" | "arch" | "stars" | "minimal" | "grid" | "ribbon" | "balloon" | "script" | "geo";
}

const LAYOUTS: Layout[] = [
  // Birthday
  { id:"b1", name:"Sweet Sixteen", category:"Birthday", tags:["Birthday","Cute"], photo:PHOTOS.pinkDress, palette:"pink", outputType:"4R", style:"balloon" },
  { id:"b2", name:"Golden Birthday", category:"Birthday", tags:["Birthday","Modern"], photo:PHOTOS.birthday, palette:"gold", outputType:"Strip", style:"stars" },
  { id:"b3", name:"Celebrate You", category:"Birthday", tags:["Birthday","Floral"], photo:PHOTOS.cake, palette:"peach", outputType:"4R", style:"roses" },
  // Debut
  { id:"d1", name:"Dama de Honor", category:"Debut", tags:["Debut","Floral"], photo:PHOTOS.debutWhite, palette:"lavender", outputType:"4R", style:"arch" },
  { id:"d2", name:"Eighteen Roses", category:"Debut", tags:["Debut","Minimal"], photo:PHOTOS.debutLace, palette:"cream", outputType:"Strip", style:"roses" },
  { id:"d3", name:"Grand Debut", category:"Debut", tags:["Debut","Modern"], photo:PHOTOS.debutOrnate, palette:"gold", outputType:"4R", style:"ribbon" },
  { id:"d4", name:"Angel White", category:"Debut", tags:["Debut","Minimal"], photo:PHOTOS.debutVeil, palette:"sage", outputType:"Strip", style:"minimal" },
  // Wedding
  { id:"w1", name:"Forever & Always", category:"Wedding", tags:["Wedding","Floral"], photo:PHOTOS.wedding, palette:"cream", outputType:"4R", style:"arch" },
  { id:"w2", name:"Mr. & Mrs.", category:"Wedding", tags:["Wedding","Minimal"], photo:PHOTOS.couple, palette:"slate", outputType:"Strip", style:"minimal" },
  // Graduation
  { id:"g1", name:"Cap & Gown", category:"Graduation", tags:["Graduation","Modern"], photo:PHOTOS.gradSmile, palette:"navy", outputType:"4R", style:"ribbon" },
  { id:"g2", name:"Thesis Complete", category:"Graduation", tags:["Graduation","Minimal"], photo:PHOTOS.gradBlue, palette:"slate", outputType:"Strip", style:"geo" },
  { id:"g3", name:"Class of 2025", category:"Graduation", tags:["Graduation","Modern"], photo:PHOTOS.gradGown, palette:"gold", outputType:"4R", style:"script" },
  // Floral
  { id:"f1", name:"Sunflower Fields", category:"Floral", tags:["Floral","Birthday","Cute"], photo:PHOTOS.sunflower, palette:"peach", outputType:"4R", style:"sunflower" },
  { id:"f2", name:"Garden Party", category:"Floral", tags:["Floral","Debut"], photo:PHOTOS.floral, palette:"lavender", outputType:"Strip", style:"roses" },
  { id:"f3", name:"Bloom & Bliss", category:"Floral", tags:["Floral","Wedding"], photo:PHOTOS.sunflower2, palette:"sage", outputType:"4R", style:"arch" },
  { id:"f4", name:"Yellow Petal", category:"Floral", tags:["Floral","Birthday"], photo:PHOTOS.floralYellow, palette:"peach", outputType:"Strip", style:"sunflower" },
  // Minimal
  { id:"m1", name:"Clean Slate", category:"Minimal", tags:["Minimal","Corporate","Modern"], photo:PHOTOS.redHair, palette:"cream", outputType:"4R", style:"minimal" },
  { id:"m2", name:"Less Is More", category:"Minimal", tags:["Minimal","Wedding"], photo:PHOTOS.minimal, palette:"slate", outputType:"Strip", style:"geo" },
  // Modern
  { id:"mo1", name:"Neon Nights", category:"Modern", tags:["Modern","Birthday"], photo:PHOTOS.corporate2, palette:"coral", outputType:"4R", style:"geo" },
  // Cute
  { id:"cu1", name:"Pastel Dream", category:"Cute", tags:["Cute","Birthday","Debut"], photo:PHOTOS.pinkDress, palette:"mint", outputType:"Strip", style:"balloon" },
  { id:"cu2", name:"Sweet Treats", category:"Cute", tags:["Cute","Birthday"], photo:PHOTOS.cake, palette:"pink", outputType:"4R", style:"stars" },
  // Corporate
  { id:"co1", name:"Pro Summit",   category:"Corporate", tags:["Corporate","Modern"], photo:PHOTOS.corporate1, palette:"navy", outputType:"4R", style:"geo" },
  { id:"co2", name:"Team Builder", category:"Corporate", tags:["Corporate","Minimal"], photo:PHOTOS.corporate2, palette:"slate", outputType:"Strip", style:"minimal" },
];

const NAV = ["Home","Packages","Layouts","Samples","How It Works","Feedback","FAQ"];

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

/* ─── layout frame overlay SVGs ─── */
function FrameOverlay({ style, palette }: { style: Layout["style"]; palette: typeof PALETTES[string] }) {
  const s = palette;
  switch (style) {
    case "sunflower": return (
      <svg viewBox="0 0 300 400" style={{ position:"absolute", inset:0, width:"100%", height:"100%" }} preserveAspectRatio="xMidYMid slice">
        <rect x="0" y="0" width="300" height="400" fill={s.bg} opacity="0.18"/>
        <rect x="8" y="8" width="284" height="384" fill="none" stroke={s.border} strokeWidth="2.5"/>
        <rect x="14" y="14" width="272" height="372" fill="none" stroke={s.border} strokeWidth="1" strokeDasharray="4 3"/>
        {/* sunflower corners */}
        {[[12,12],[288,12],[12,388],[288,388]].map(([cx,cy],i)=>(
          <g key={i} transform={`translate(${cx},${cy})`}>
            <circle r="10" fill={s.accent} opacity="0.7"/>
            {[0,45,90,135,180,225,270,315].map((a,j)=>(
              <ellipse key={j} rx="5" ry="2" fill={s.accent} opacity="0.5"
                transform={`rotate(${a}) translate(12,0)`}/>
            ))}
          </g>
        ))}
        {/* bottom text band */}
        <rect x="0" y="356" width="300" height="44" fill={s.bg} opacity="0.85"/>
        <line x1="0" y1="356" x2="300" y2="356" stroke={s.border} strokeWidth="1.5"/>
        <text x="150" y="374" textAnchor="middle" fill={s.accent} fontSize="9" fontFamily="serif" letterSpacing="3" opacity="0.9">✦ PERFECT SHOTS ✦</text>
        <text x="150" y="390" textAnchor="middle" fill={s.text} fontSize="7" fontFamily="sans-serif" letterSpacing="2" opacity="0.6">PHOTOBOOTH PH</text>
      </svg>
    );
    case "roses": return (
      <svg viewBox="0 0 300 400" style={{ position:"absolute", inset:0, width:"100%", height:"100%" }} preserveAspectRatio="xMidYMid slice">
        <rect x="0" y="0" width="300" height="400" fill={s.bg} opacity="0.15"/>
        <rect x="10" y="10" width="280" height="380" fill="none" stroke={s.border} strokeWidth="2"/>
        {/* rose motifs top */}
        {[40,100,160,220,270].map((x,i)=>(
          <g key={i} transform={`translate(${x},18)`}>
            <circle r="7" fill={s.accent} opacity="0.6"/>
            <circle r="4" fill={s.bg} opacity="0.8"/>
            <circle r="2" fill={s.accent} opacity="0.9"/>
          </g>
        ))}
        {/* rose motifs bottom */}
        {[40,100,160,220,270].map((x,i)=>(
          <g key={i} transform={`translate(${x},382)`}>
            <circle r="7" fill={s.accent} opacity="0.6"/>
            <circle r="4" fill={s.bg} opacity="0.8"/>
            <circle r="2" fill={s.accent} opacity="0.9"/>
          </g>
        ))}
        <rect x="0" y="358" width="300" height="42" fill={s.bg} opacity="0.88"/>
        <line x1="20" y1="358" x2="280" y2="358" stroke={s.border} strokeWidth="1"/>
        <text x="150" y="376" textAnchor="middle" fill={s.accent} fontSize="9" fontFamily="serif" letterSpacing="3" opacity="0.9">✦ PERFECT SHOTS ✦</text>
        <text x="150" y="393" textAnchor="middle" fill={s.text} fontSize="7" fontFamily="sans-serif" letterSpacing="2" opacity="0.6">PHOTOBOOTH PH</text>
      </svg>
    );
    case "arch": return (
      <svg viewBox="0 0 300 400" style={{ position:"absolute", inset:0, width:"100%", height:"100%" }} preserveAspectRatio="xMidYMid slice">
        <rect x="0" y="0" width="300" height="400" fill={s.bg} opacity="0.12"/>
        {/* arch top frame */}
        <path d="M10,200 L10,380 L290,380 L290,200 Q290,10 150,10 Q10,10 10,200 Z" fill="none" stroke={s.border} strokeWidth="2.5"/>
        <path d="M20,205 L20,370 L280,370 L280,205 Q280,26 150,26 Q20,26 20,205 Z" fill="none" stroke={s.border} strokeWidth="1" strokeDasharray="5 3"/>
        <rect x="0" y="352" width="300" height="48" fill={s.bg} opacity="0.9"/>
        <line x1="30" y1="352" x2="270" y2="352" stroke={s.border} strokeWidth="1"/>
        <text x="150" y="370" textAnchor="middle" fill={s.accent} fontSize="9" fontFamily="serif" letterSpacing="3" opacity="0.9">✦ PERFECT SHOTS ✦</text>
        <text x="150" y="388" textAnchor="middle" fill={s.text} fontSize="7" fontFamily="sans-serif" letterSpacing="2" opacity="0.6">PHOTOBOOTH PH</text>
      </svg>
    );
    case "stars": return (
      <svg viewBox="0 0 300 400" style={{ position:"absolute", inset:0, width:"100%", height:"100%" }} preserveAspectRatio="xMidYMid slice">
        <rect x="0" y="0" width="300" height="400" fill={s.bg} opacity="0.14"/>
        <rect x="8" y="8" width="284" height="384" fill="none" stroke={s.border} strokeWidth="2"/>
        {/* stars scattered */}
        {[[25,25],[275,25],[25,375],[275,375],[150,20],[150,380],[20,150],[280,150],[20,250],[280,250]].map(([x,y],i)=>(
          <text key={i} x={x} y={y} textAnchor="middle" fill={s.accent} fontSize="12" opacity="0.6">★</text>
        ))}
        <rect x="0" y="356" width="300" height="44" fill={s.bg} opacity="0.88"/>
        <line x1="0" y1="356" x2="300" y2="356" stroke={s.border} strokeWidth="1.5"/>
        <text x="150" y="374" textAnchor="middle" fill={s.accent} fontSize="9" fontFamily="serif" letterSpacing="3" opacity="0.9">✦ PERFECT SHOTS ✦</text>
        <text x="150" y="391" textAnchor="middle" fill={s.text} fontSize="7" fontFamily="sans-serif" letterSpacing="2" opacity="0.6">PHOTOBOOTH PH</text>
      </svg>
    );
    case "minimal": return (
      <svg viewBox="0 0 300 400" style={{ position:"absolute", inset:0, width:"100%", height:"100%" }} preserveAspectRatio="xMidYMid slice">
        <rect x="0" y="0" width="300" height="400" fill={s.bg} opacity="0.1"/>
        <rect x="16" y="16" width="268" height="368" fill="none" stroke={s.border} strokeWidth="1.5"/>
        <line x1="16" y1="360" x2="284" y2="360" stroke={s.border} strokeWidth="1"/>
        <rect x="0" y="358" width="300" height="42" fill={s.bg} opacity="0.9"/>
        <text x="150" y="374" textAnchor="middle" fill={s.accent} fontSize="8" fontFamily="sans-serif" letterSpacing="4" opacity="0.8">PERFECT SHOTS</text>
        <text x="150" y="390" textAnchor="middle" fill={s.text} fontSize="6.5" fontFamily="sans-serif" letterSpacing="3" opacity="0.55">PHOTOBOOTH PH</text>
      </svg>
    );
    case "ribbon": return (
      <svg viewBox="0 0 300 400" style={{ position:"absolute", inset:0, width:"100%", height:"100%" }} preserveAspectRatio="xMidYMid slice">
        <rect x="0" y="0" width="300" height="400" fill={s.bg} opacity="0.13"/>
        <rect x="8" y="8" width="284" height="384" fill="none" stroke={s.border} strokeWidth="2.5"/>
        {/* ribbon banner top */}
        <path d="M30,8 L270,8 L280,24 L270,40 L30,40 L20,24 Z" fill={s.accent} opacity="0.22"/>
        <line x1="30" y1="8" x2="270" y2="8" stroke={s.accent} strokeWidth="2.5" opacity="0.6"/>
        <line x1="8" y1="40" x2="292" y2="40" stroke={s.border} strokeWidth="1"/>
        {/* ribbon bottom */}
        <rect x="0" y="354" width="300" height="46" fill={s.bg} opacity="0.9"/>
        <line x1="8" y1="354" x2="292" y2="354" stroke={s.border} strokeWidth="1"/>
        <path d="M30,392 L270,392 L280,376 L270,360 L30,360 L20,376 Z" fill={s.accent} opacity="0.18"/>
        <text x="150" y="381" textAnchor="middle" fill={s.accent} fontSize="9" fontFamily="serif" letterSpacing="3" opacity="0.9">✦ PERFECT SHOTS ✦</text>
        <text x="150" y="395" textAnchor="middle" fill={s.text} fontSize="6.5" fontFamily="sans-serif" letterSpacing="2" opacity="0.55">PHOTOBOOTH PH</text>
      </svg>
    );
    case "balloon": return (
      <svg viewBox="0 0 300 400" style={{ position:"absolute", inset:0, width:"100%", height:"100%" }} preserveAspectRatio="xMidYMid slice">
        <rect x="0" y="0" width="300" height="400" fill={s.bg} opacity="0.15"/>
        <rect x="10" y="10" width="280" height="380" fill="none" stroke={s.border} strokeWidth="2"/>
        {/* balloons top corners */}
        {[[30,30],[80,20],[270,30],[220,20]].map(([cx,cy],i)=>(
          <g key={i}>
            <ellipse cx={cx} cy={cy} rx="12" ry="15" fill={i%2===0?s.accent:s.border} opacity="0.55"/>
            <line x1={cx} y1={cy+15} x2={cx+(i<2?5:-5)} y2={cy+30} stroke={s.border} strokeWidth="0.8" opacity="0.6"/>
          </g>
        ))}
        <rect x="0" y="354" width="300" height="46" fill={s.bg} opacity="0.9"/>
        <line x1="0" y1="354" x2="300" y2="354" stroke={s.border} strokeWidth="1.5"/>
        <text x="150" y="374" textAnchor="middle" fill={s.accent} fontSize="9" fontFamily="serif" letterSpacing="3" opacity="0.9">✦ PERFECT SHOTS ✦</text>
        <text x="150" y="391" textAnchor="middle" fill={s.text} fontSize="7" fontFamily="sans-serif" letterSpacing="2" opacity="0.6">PHOTOBOOTH PH</text>
      </svg>
    );
    case "script": return (
      <svg viewBox="0 0 300 400" style={{ position:"absolute", inset:0, width:"100%", height:"100%" }} preserveAspectRatio="xMidYMid slice">
        <rect x="0" y="0" width="300" height="400" fill={s.bg} opacity="0.12"/>
        <rect x="10" y="10" width="280" height="380" fill="none" stroke={s.border} strokeWidth="2"/>
        <rect x="0" y="0" width="300" height="42" fill={s.bg} opacity="0.85"/>
        <line x1="10" y1="42" x2="290" y2="42" stroke={s.border} strokeWidth="1"/>
        <text x="150" y="16" textAnchor="middle" fill={s.accent} fontSize="11" fontFamily="Georgia, serif" fontStyle="italic" letterSpacing="1" opacity="0.85">Perfect Shots</text>
        <text x="150" y="32" textAnchor="middle" fill={s.text} fontSize="7" fontFamily="sans-serif" letterSpacing="3" opacity="0.55">PHOTOBOOTH PH</text>
        <rect x="0" y="356" width="300" height="44" fill={s.bg} opacity="0.9"/>
        <line x1="10" y1="356" x2="290" y2="356" stroke={s.border} strokeWidth="1"/>
        <text x="150" y="376" textAnchor="middle" fill={s.accent} fontSize="8" fontFamily="sans-serif" letterSpacing="3" opacity="0.7">✦ MEMORIES MADE HERE ✦</text>
        <text x="150" y="392" textAnchor="middle" fill={s.text} fontSize="6.5" fontFamily="sans-serif" letterSpacing="2" opacity="0.45">perfectshots.ph</text>
      </svg>
    );
    case "geo": return (
      <svg viewBox="0 0 300 400" style={{ position:"absolute", inset:0, width:"100%", height:"100%" }} preserveAspectRatio="xMidYMid slice">
        <rect x="0" y="0" width="300" height="400" fill={s.bg} opacity="0.12"/>
        {/* geometric corner cuts */}
        <polygon points="0,0 40,0 0,40" fill={s.accent} opacity="0.3"/>
        <polygon points="300,0 260,0 300,40" fill={s.accent} opacity="0.3"/>
        <polygon points="0,400 40,400 0,360" fill={s.accent} opacity="0.3"/>
        <polygon points="300,400 260,400 300,360" fill={s.accent} opacity="0.3"/>
        <rect x="12" y="12" width="276" height="376" fill="none" stroke={s.border} strokeWidth="1.5"/>
        <rect x="0" y="352" width="300" height="48" fill={s.bg} opacity="0.9"/>
        <line x1="12" y1="352" x2="288" y2="352" stroke={s.border} strokeWidth="1.5"/>
        <text x="150" y="372" textAnchor="middle" fill={s.accent} fontSize="9" fontFamily="sans-serif" letterSpacing="4" opacity="0.85">PERFECT SHOTS</text>
        <text x="150" y="390" textAnchor="middle" fill={s.text} fontSize="6.5" fontFamily="sans-serif" letterSpacing="3" opacity="0.5">PHOTOBOOTH PH</text>
      </svg>
    );
    default: return null;
  }
}

/* ─── strip frame (3 stacked photos) ─── */
function StripFrame({ photo, palette }: { photo: string; palette: typeof PALETTES[string] }) {
  return (
    <svg viewBox="0 0 120 400" style={{ position:"absolute", inset:0, width:"100%", height:"100%" }} preserveAspectRatio="xMidYMid slice">
      <rect x="0" y="0" width="120" height="400" fill={palette.bg} opacity="0.18"/>
      <rect x="4" y="4" width="112" height="392" fill="none" stroke={palette.border} strokeWidth="1.5"/>
      {/* three strip slots */}
      {[8, 138, 268].map((y, i) => (
        <rect key={i} x="8" y={y} width="104" height="120" fill={palette.border} opacity="0.15" rx="1"/>
      ))}
      {/* bottom branding */}
      <rect x="0" y="364" width="120" height="36" fill={palette.bg} opacity="0.9"/>
      <text x="60" y="379" textAnchor="middle" fill={palette.accent} fontSize="6" fontFamily="sans-serif" letterSpacing="2" opacity="0.8">PERFECT SHOTS</text>
      <text x="60" y="392" textAnchor="middle" fill={palette.text} fontSize="5" fontFamily="sans-serif" letterSpacing="1.5" opacity="0.5">PHOTOBOOTH PH</text>
    </svg>
  );
}

/* ─── layout card ─── */
function LayoutCard({ layout, onSelect }: { layout: Layout; onSelect: () => void }) {
  const [hovered, setHovered] = useState(false);
  const p = PALETTES[layout.palette];
  const isStrip = layout.outputType === "Strip";

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background:"#111010",
        border:"1px solid rgba(255,255,255,0.07)",
        overflow:"hidden",
        cursor:"pointer",
        display:"flex",
        flexDirection:"column",
        transition:"transform 0.25s, box-shadow 0.25s",
        transform: hovered ? "translateY(-6px)" : "translateY(0)",
        boxShadow: hovered ? "0 20px 60px rgba(0,0,0,0.65)" : "0 2px 12px rgba(0,0,0,0.4)",
      }}
    >
      {/* Preview */}
      <div style={{ position:"relative", background:"#1a1a1a", overflow:"hidden", aspectRatio: isStrip ? "9/16" : "3/4" }}>
        {/* photo fill */}
        <img
          src={layout.photo}
          alt={`${layout.name} layout preview`}
          style={{
            position:"absolute", inset:0, width:"100%", height:"100%",
            objectFit:"cover",
            filter:`brightness(0.82) contrast(1.04) saturate(0.9)`,
            transition:"transform 0.4s",
            transform: hovered ? "scale(1.04)" : "scale(1)",
          }}
        />
        {/* frame overlay */}
        <div style={{ position:"absolute", inset:0 }}>
          {isStrip
            ? <StripFrame photo={layout.photo} palette={p}/>
            : <FrameOverlay style={layout.style} palette={p}/>
          }
        </div>
        {/* Output type pill */}
        <div style={{ position:"absolute", top:10, left:10, background:"rgba(17,16,16,0.82)", border:"1px solid rgba(255,255,255,0.18)", fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.7)", padding:"3px 8px", backdropFilter:"blur(4px)" }}>
          {layout.outputType}
        </div>
        {/* Hover overlay */}
        <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.55)", display:"flex", alignItems:"center", justifyContent:"center", opacity: hovered ? 1 : 0, transition:"opacity 0.25s" }}>
          <button
            onClick={onSelect}
            style={{ background:"#fff", color:"#111", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.82rem", letterSpacing:"0.18em", padding:"0.65rem 1.5rem", border:"none", cursor:"pointer" }}
          >
            SELECT LAYOUT
          </button>
        </div>
      </div>

      {/* Info row */}
      <div style={{ padding:"1rem 1.1rem", display:"flex", alignItems:"center", justifyContent:"space-between", gap:"0.5rem" }}>
        <div>
          <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"1.05rem", letterSpacing:"0.04em", lineHeight:1.1 }}>{layout.name}</div>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.52rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.35)", marginTop:4 }}>{layout.category}</div>
        </div>
        <button
          onClick={onSelect}
          style={{ flexShrink:0, background:"none", border:"1px solid rgba(255,255,255,0.18)", color:"rgba(255,255,255,0.55)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.65rem", letterSpacing:"0.13em", padding:"0.35rem 0.7rem", cursor:"pointer", transition:"all 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.background="#fff"; e.currentTarget.style.color="#111"; e.currentTarget.style.borderColor="#fff"; }}
          onMouseLeave={e => { e.currentTarget.style.background="none"; e.currentTarget.style.color="rgba(255,255,255,0.55)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.18)"; }}
        >
          SELECT
        </button>
      </div>
    </div>
  );
}

/* ─── layout detail modal ─── */
function LayoutModal({ layout, onClose }: { layout: Layout; onClose: () => void }) {
  const p = PALETTES[layout.palette];
  const isStrip = layout.outputType === "Strip";

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", fn);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", fn); };
  }, [onClose]);

  return (
    <div style={{ position:"fixed", inset:0, zIndex:500, display:"flex", alignItems:"center", justifyContent:"center", padding:"1.5rem" }} onClick={onClose}>
      <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.8)", backdropFilter:"blur(8px)" }}/>
      <div
        onClick={e => e.stopPropagation()}
        style={{ position:"relative", background:"#111010", border:"1px solid rgba(255,255,255,0.1)", maxWidth:780, width:"100%", maxHeight:"92vh", overflowY:"auto", display:"grid", gridTemplateColumns:"1fr 1fr", animation:"fadeUp 0.3s ease" }}
      >
        <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }`}</style>

        {/* Left: preview */}
        <div style={{ position:"relative", background:"#1a1a1a", minHeight:380, overflow:"hidden" }}>
          <img src={layout.photo} alt={layout.name} style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover", filter:"brightness(0.8) contrast(1.04)" }}/>
          <div style={{ position:"absolute", inset:0 }}>
            {isStrip ? <StripFrame photo={layout.photo} palette={p}/> : <FrameOverlay style={layout.style} palette={p}/>}
          </div>
          <div style={{ position:"absolute", top:12, left:12, background:"rgba(17,16,16,0.85)", border:"1px solid rgba(255,255,255,0.18)", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.7)", padding:"4px 9px" }}>
            {layout.outputType} LAYOUT
          </div>
        </div>

        {/* Right: info */}
        <div style={{ padding:"2rem", display:"flex", flexDirection:"column", justifyContent:"space-between" }}>
          <div>
            {/* close */}
            <button onClick={onClose} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.4)", cursor:"pointer", fontFamily:"'Space Mono',monospace", fontSize:"0.55rem", letterSpacing:"0.15em", padding:0, marginBottom:"1.5rem", display:"flex", alignItems:"center", gap:6 }}
              onMouseEnter={e => (e.currentTarget.style.color="#fff")}
              onMouseLeave={e => (e.currentTarget.style.color="rgba(255,255,255,0.4)")}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
              ESC · CLOSE
            </button>

            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.52rem", letterSpacing:"0.16em", color:"rgba(255,255,255,0.35)", marginBottom:"0.5rem" }}>{layout.category}</div>
            <h2 style={{ fontFamily:"'Anton',sans-serif", fontSize:"2rem", lineHeight:0.9, letterSpacing:"0.02em", marginBottom:"1.25rem" }}>{layout.name}</h2>

            {/* tags */}
            <div style={{ display:"flex", flexWrap:"wrap", gap:"0.4rem", marginBottom:"1.5rem" }}>
              {layout.tags.map(t => (
                <span key={t} style={{ border:"1px solid rgba(255,255,255,0.12)", color:"rgba(255,255,255,0.5)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:600, fontSize:"0.72rem", letterSpacing:"0.1em", padding:"2px 10px" }}>{t}</span>
              ))}
            </div>

            <div style={{ borderTop:"1px solid rgba(255,255,255,0.07)", paddingTop:"1.25rem", marginBottom:"1.25rem" }}>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.52rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.3)", marginBottom:"0.75rem" }}>LAYOUT DETAILS</div>
              {[
                { l:"Output type", v: layout.outputType === "Strip" ? "Photo strip (bookmark size)" : "4R print (5.4\" × 8.6\")" },
                { l:"Frame style", v: layout.style.charAt(0).toUpperCase() + layout.style.slice(1) },
                { l:"Color palette", v: layout.palette.charAt(0).toUpperCase() + layout.palette.slice(1) },
                { l:"Customizable", v: "Name, date, event details, celebrant photo" },
              ].map(row => (
                <div key={row.l} style={{ display:"flex", justifyContent:"space-between", gap:"0.5rem", marginBottom:"0.6rem" }}>
                  <span style={{ color:"rgba(255,255,255,0.3)", fontSize:"0.78rem" }}>{row.l}</span>
                  <span style={{ color:"rgba(255,255,255,0.7)", fontSize:"0.78rem", textAlign:"right" }}>{row.v}</span>
                </div>
              ))}
            </div>

            <p style={{ color:"rgba(255,255,255,0.35)", fontSize:"0.8rem", lineHeight:1.65, marginBottom:"1.5rem" }}>
              All layout details — celebrant name, event date, quote or message — are customized by our team before printing. No design skills required on your end.
            </p>
          </div>

          <div style={{ display:"flex", flexDirection:"column", gap:"0.6rem" }}>
            <button style={{ background:"#fff", color:"#111", padding:"0.9rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.9rem", letterSpacing:"0.18em", border:"none", cursor:"pointer", transition:"all 0.2s", width:"100%" }}
              onMouseEnter={e => { e.currentTarget.style.background="#111"; e.currentTarget.style.color="#fff"; e.currentTarget.style.outline="2px solid #fff"; }}
              onMouseLeave={e => { e.currentTarget.style.background="#fff"; e.currentTarget.style.color="#111"; e.currentTarget.style.outline="none"; }}>
              SELECT THIS LAYOUT
            </button>
            <button onClick={onClose} style={{ background:"none", border:"1px solid rgba(255,255,255,0.15)", color:"rgba(255,255,255,0.5)", padding:"0.75rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.82rem", letterSpacing:"0.15em", cursor:"pointer", transition:"all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.4)"; e.currentTarget.style.color="#fff"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.15)"; e.currentTarget.style.color="rgba(255,255,255,0.5)"; }}>
              BROWSE MORE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── main page ─── */
export default function LayoutsPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [menuOpen, setMenuOpen]   = useState(false);
  const [activeFilter, setFilter] = useState("All");
  const [selected, setSelected]   = useState<Layout | null>(null);
  const [searchQuery, setSearch]  = useState("");
  const gridRef = useRef<HTMLDivElement>(null);

  const filtered = LAYOUTS.filter(l => {
    const matchCat   = activeFilter === "All" || l.tags.includes(activeFilter) || l.category === activeFilter;
    const matchQuery = searchQuery === "" || l.name.toLowerCase().includes(searchQuery.toLowerCase()) || l.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQuery;
  });

  function handleFilterChange(cat: string) {
    setFilter(cat);
    setTimeout(() => gridRef.current?.scrollIntoView({ behavior:"smooth", block:"nearest" }), 50);
  }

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
              <button key={l} onClick={() => { if(l==="Home") onNavigate("home"); if(l==="Packages") onNavigate("packages"); if(l==="Samples") onNavigate("samples"); }}
                style={{ background:"none", border:"none", fontSize:"0.72rem", letterSpacing:"0.1em", color: l==="Layouts" ? "#fff" : "rgba(255,255,255,0.5)", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:500, padding:0, position:"relative" }}>
                {l.toUpperCase()}
                {l==="Layouts" && <div style={{ position:"absolute", bottom:-4, left:0, right:0, height:1.5, background:"#fff" }}/>}
              </button>
            ))}
          </nav>

          <div style={{ display:"flex", alignItems:"center", gap:"0.75rem" }}>
            <a href="#book-layout" style={{ background:"#fff", color:"#111", padding:"0.5rem 1.4rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.82rem", letterSpacing:"0.15em", textDecoration:"none" }}>BOOK NOW</a>
            <button className="lg:hidden" onClick={() => setMenuOpen(o => !o)} style={{ background:"none", border:"none", color:"#fff", cursor:"pointer", padding:4 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {menuOpen ? <path d="M18 6L6 18M6 6l12 12"/> : <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>}
              </svg>
            </button>
          </div>
        </div>
        {menuOpen && (
          <div style={{ background:"#0e0e0e", borderTop:"1px solid rgba(255,255,255,0.06)", padding:"1rem 1.5rem 1.5rem" }}>
            {NAV.map(l => (
              <button key={l} onClick={() => { setMenuOpen(false); if(l==="Home") onNavigate("home"); if(l==="Packages") onNavigate("packages"); }}
                style={{ display:"block", width:"100%", textAlign:"left", background:"none", border:"none", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"1.4rem", letterSpacing:"0.1em", color: l==="Layouts"?"#fff":"rgba(255,255,255,0.55)", cursor:"pointer", padding:"0.6rem 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* ══════ HERO ══════ */}
      <section className="halftone-bg" style={{ position:"relative", overflow:"hidden", padding:"6rem 1.5rem 5rem", textAlign:"center" }}>
        <div style={{ position:"absolute", top:"12%", left:"4%",  pointerEvents:"none" }}><SketchX size={70} opacity={0.13}/></div>
        <div style={{ position:"absolute", top:"18%", right:"5%", pointerEvents:"none" }}><SketchStar size={52} opacity={0.16}/></div>
        <div style={{ position:"absolute", bottom:"8%",  left:"7%",  pointerEvents:"none" }}><SketchStar size={38} opacity={0.12}/></div>
        <div style={{ position:"absolute", bottom:"10%", right:"4%", pointerEvents:"none" }}><SketchX size={48} opacity={0.12}/></div>

        <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", fontFamily:"'Anton',sans-serif", fontSize:"clamp(5rem,17vw,15rem)", color:"rgba(255,255,255,0.018)", lineHeight:1, whiteSpace:"nowrap", pointerEvents:"none", userSelect:"none" }}>LAYOUTS</div>

        <div style={{ position:"relative", zIndex:1, maxWidth:760, margin:"0 auto" }}>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.22em", color:"rgba(255,255,255,0.4)", marginBottom:"1.25rem" }}>
            PERFECT SHOTS PHOTOBOOTH PH · LAYOUT GALLERY
          </div>
          <h1 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(3rem,9vw,7.5rem)", lineHeight:0.88, letterSpacing:"0.02em", marginBottom:"1.5rem" }}>
            YOUR LAYOUT.<br/>
            <span style={{ WebkitTextStroke:"2px #fff", color:"transparent" }}>YOUR STYLE.</span>
          </h1>
          <p style={{ color:"rgba(255,255,255,0.45)", fontSize:"1.05rem", lineHeight:1.65, maxWidth:480, margin:"0 auto 2.5rem" }}>
            Choose one of our existing designs or send us your own preferred layout.
          </p>

          {/* search bar */}
          <div style={{ maxWidth:400, margin:"0 auto", position:"relative" }}>
            <input
              type="text"
              placeholder="Search layouts..."
              value={searchQuery}
              onChange={e => setSearch(e.target.value)}
              style={{ width:"100%", background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.14)", color:"#f0ece3", fontFamily:"'DM Sans',sans-serif", fontSize:"0.875rem", padding:"0.75rem 2.75rem 0.75rem 1rem", outline:"none", backdropFilter:"blur(4px)" }}
            />
            <svg style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", opacity:0.35 }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          </div>
        </div>
      </section>

      {/* ══════ MARQUEE ══════ */}
      <div style={{ background:"#fff", padding:"0.6rem 0", overflow:"hidden" }}>
        <div className="marquee-track">
          {Array.from({length:8}).map((_,i) => (
            <span key={i} style={{ fontFamily:"'Anton',sans-serif", fontSize:"0.8rem", letterSpacing:"0.18em", color:"#111", marginRight:"2rem", whiteSpace:"nowrap" }}>
              ✦ BIRTHDAY &nbsp;·&nbsp; DEBUT &nbsp;·&nbsp; WEDDING &nbsp;·&nbsp; GRADUATION &nbsp;·&nbsp; FLORAL &nbsp;·&nbsp; MINIMAL &nbsp;·&nbsp; MODERN &nbsp;·&nbsp; CUTE &nbsp;·&nbsp; CORPORATE
            </span>
          ))}
        </div>
      </div>

      {/* ══════ FILTER + GRID ══════ */}
      <section className="crosshatch-bg" style={{ padding:"5rem 1.5rem 6rem" }}>
        <div style={{ maxWidth:1280, margin:"0 auto" }}>

          {/* filter bar */}
          <div style={{ display:"flex", flexWrap:"wrap", gap:"0.4rem", marginBottom:"3.5rem", alignItems:"center" }}>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.55rem", letterSpacing:"0.16em", color:"rgba(255,255,255,0.3)", marginRight:"0.5rem" }}>FILTER:</span>
            {CATS.map(cat => (
              <button key={cat} onClick={() => handleFilterChange(cat)}
                style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.82rem", letterSpacing:"0.12em", padding:"0.45rem 1.1rem", border:"1px solid", borderColor: activeFilter===cat ? "#fff" : "rgba(255,255,255,0.14)", background: activeFilter===cat ? "#fff" : "none", color: activeFilter===cat ? "#111" : "rgba(255,255,255,0.5)", cursor:"pointer", transition:"all 0.2s" }}>
                {cat}
              </button>
            ))}
            {searchQuery && (
              <button onClick={() => setSearch("")} style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.55rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.4)", background:"none", border:"1px solid rgba(255,255,255,0.1)", padding:"0.45rem 0.9rem", cursor:"pointer", display:"flex", alignItems:"center", gap:5 }}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                CLEAR
              </button>
            )}
            <span style={{ marginLeft:"auto", fontFamily:"'Space Mono',monospace", fontSize:"0.55rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.25)" }}>
              {filtered.length} LAYOUT{filtered.length !== 1 ? "S" : ""}
            </span>
          </div>

          {/* grid */}
          <div ref={gridRef} style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(240px, 1fr))", gap:"1.25px", background:"rgba(255,255,255,0.05)" }}>
            {filtered.length > 0 ? filtered.map(l => (
              <LayoutCard key={l.id} layout={l} onSelect={() => setSelected(l)}/>
            )) : (
              <div style={{ gridColumn:"1/-1", textAlign:"center", padding:"6rem 2rem" }}>
                <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"3rem", color:"rgba(255,255,255,0.08)", marginBottom:"1rem" }}>NO LAYOUTS FOUND</div>
                <p style={{ color:"rgba(255,255,255,0.3)", fontSize:"0.9rem" }}>Try a different filter or search term.</p>
                <button onClick={() => { setFilter("All"); setSearch(""); }} style={{ marginTop:"1.5rem", background:"#fff", color:"#111", padding:"0.7rem 1.75rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.82rem", letterSpacing:"0.15em", border:"none", cursor:"pointer" }}>
                  SHOW ALL
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ══════ UPLOAD YOUR OWN ══════ */}
      <section id="custom-layout" style={{ padding:"6rem 1.5rem", background:"#0d0d0d" }}>
        <div style={{ maxWidth:1280, margin:"0 auto", display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.25px", background:"rgba(255,255,255,0.06)" }} className="custom-grid">

          {/* Upload card */}
          <div style={{ background:"#111010", padding:"3.5rem", position:"relative", overflow:"hidden" }}>
            {/* big ghost number */}
            <div style={{ position:"absolute", top:"-0.15em", right:"-0.05em", fontFamily:"'Anton',sans-serif", fontSize:"clamp(5rem,10vw,9rem)", color:"rgba(255,255,255,0.04)", lineHeight:1, userSelect:"none" }}>01</div>
            <div style={{ position:"relative", zIndex:1 }}>
              {/* icon */}
              <div style={{ width:52, height:52, border:"1.5px solid rgba(255,255,255,0.2)", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:"1.5rem" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" opacity="0.7">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
              </div>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.58rem", letterSpacing:"0.2em", color:"rgba(255,255,255,0.35)", marginBottom:"0.75rem" }}>BRING YOUR OWN</div>
              <h2 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(2rem,4.5vw,3.5rem)", lineHeight:0.9, marginBottom:"1.25rem" }}>
                I ALREADY<br/>HAVE A{" "}
                <span style={{ WebkitTextStroke:"1.5px #fff", color:"transparent" }}>DESIGN.</span>
              </h2>
              <p style={{ color:"rgba(255,255,255,0.45)", fontSize:"0.95rem", lineHeight:1.7, maxWidth:420, marginBottom:"2rem" }}>
                Upload your own preferred photobooth layout during booking. Our team will review it and confirm compatibility with our printing specs — no charge for bringing your own design.
              </p>
              <div style={{ display:"flex", flexWrap:"wrap", gap:"0.6rem", marginBottom:"2.25rem" }}>
                {["JPG","PNG","PDF","PSD","AI"].map(fmt => (
                  <span key={fmt} style={{ border:"1px solid rgba(255,255,255,0.12)", color:"rgba(255,255,255,0.45)", fontFamily:"'Space Mono',monospace", fontSize:"0.55rem", letterSpacing:"0.1em", padding:"4px 10px" }}>{fmt}</span>
                ))}
                <span style={{ color:"rgba(255,255,255,0.25)", fontFamily:"'Space Mono',monospace", fontSize:"0.55rem", letterSpacing:"0.08em", padding:"4px 0" }}>accepted formats</span>
              </div>
              <button style={{ background:"#fff", color:"#111", padding:"0.9rem 2.25rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.9rem", letterSpacing:"0.18em", border:"none", cursor:"pointer", transition:"all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.background="#111"; e.currentTarget.style.color="#fff"; e.currentTarget.style.outline="2px solid #fff"; }}
                onMouseLeave={e => { e.currentTarget.style.background="#fff"; e.currentTarget.style.color="#111"; e.currentTarget.style.outline="none"; }}>
                UPLOAD MY DESIGN
              </button>
            </div>
          </div>

          {/* Text-only card */}
          <div style={{ background:"#161616", padding:"3.5rem", position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", top:"-0.15em", right:"-0.05em", fontFamily:"'Anton',sans-serif", fontSize:"clamp(5rem,10vw,9rem)", color:"rgba(255,255,255,0.04)", lineHeight:1, userSelect:"none" }}>02</div>
            <div style={{ position:"relative", zIndex:1 }}>
              <div style={{ width:52, height:52, border:"1.5px solid rgba(255,255,255,0.2)", display:"flex", alignItems:"center", justifyContent:"center", marginBottom:"1.5rem" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" opacity="0.7">
                  <polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>
                </svg>
              </div>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.58rem", letterSpacing:"0.2em", color:"rgba(255,255,255,0.35)", marginBottom:"0.75rem" }}>NO PHOTO NEEDED</div>
              <h2 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(2rem,4.5vw,3.5rem)", lineHeight:0.9, marginBottom:"1.25rem" }}>
                <span style={{ background:"#fff", color:"#111", padding:"0 0.05em" }}>TEXT-</span><br/>
                <span style={{ WebkitTextStroke:"1.5px #fff", color:"transparent" }}>ONLY?</span>
              </h2>
              <p style={{ color:"rgba(255,255,255,0.45)", fontSize:"0.95rem", lineHeight:1.7, maxWidth:420, marginBottom:"1.25rem" }}>
                No celebrant photo? No problem. We can create a clean, elegant text-based layout using just your event name, date, and message. Great for corporate events or minimalist aesthetics.
              </p>
              {/* sample text-only visual */}
              <div style={{ border:"1px solid rgba(255,255,255,0.1)", padding:"1.25rem", marginBottom:"2rem", fontFamily:"'Barlow Condensed',sans-serif" }}>
                <div style={{ fontSize:"0.6rem", letterSpacing:"0.2em", color:"rgba(255,255,255,0.25)", marginBottom:"0.5rem" }}>TEXT-ONLY LAYOUT PREVIEW</div>
                <div style={{ textAlign:"center", padding:"0.75rem 0", borderTop:"1px solid rgba(255,255,255,0.07)", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
                  <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.25rem", letterSpacing:"0.1em", lineHeight:1.1, color:"rgba(255,255,255,0.8)" }}>MARIA'S 18TH</div>
                  <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.18em", color:"rgba(255,255,255,0.4)", margin:"0.3rem 0" }}>NOVEMBER 12, 2025</div>
                  <div style={{ fontFamily:"Georgia, serif", fontSize:"0.75rem", fontStyle:"italic", color:"rgba(255,255,255,0.5)" }}>"Thank you for celebrating with me"</div>
                  <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.4rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.2)", marginTop:"0.4rem" }}>PERFECT SHOTS PHOTOBOOTH PH</div>
                </div>
              </div>
              <button style={{ background:"none", border:"1.5px solid #fff", color:"#fff", padding:"0.9rem 2.25rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.9rem", letterSpacing:"0.18em", cursor:"pointer", transition:"all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.background="#fff"; e.currentTarget.style.color="#111"; }}
                onMouseLeave={e => { e.currentTarget.style.background="none"; e.currentTarget.style.color="#fff"; }}>
                BOOK WITH TEXT-ONLY DESIGN
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ══════ HOW LAYOUTS WORK ══════ */}
      <section style={{ padding:"5.5rem 1.5rem" }}>
        <div style={{ maxWidth:1280, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:"3.5rem" }}>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.22em", color:"rgba(255,255,255,0.35)", marginBottom:"0.75rem" }}>HOW LAYOUTS WORK</div>
            <h2 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(2rem,5vw,4rem)", lineHeight:0.9 }}>
              WE HANDLE THE{" "}
              <span style={{ WebkitTextStroke:"1.5px #fff", color:"transparent" }}>DESIGN.</span>
            </h2>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(220px,1fr))", gap:0 }}>
            {[
              { n:"01", title:"Pick or Upload",    desc:"Choose a layout from our gallery or send us your own design file." },
              { n:"02", title:"Send Us the Details", desc:"Share the celebrant name, event date, and any message or quote you'd like included." },
              { n:"03", title:"We Customize It",   desc:"Our team personalizes the layout with your details and sends you a proof for review." },
              { n:"04", title:"Approve & Print",   desc:"Once you're happy, we lock it in and print fresh on the day of your event." },
            ].map((s, i) => (
              <div key={s.n} style={{ padding:"2.25rem 1.75rem", borderLeft:"1px solid rgba(255,255,255,0.07)", borderTop:"1px solid rgba(255,255,255,0.07)", position:"relative", overflow:"hidden" }}>
                <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(4.5rem,8vw,7rem)", color:"rgba(255,255,255,0.04)", lineHeight:1, position:"absolute", top:"-0.15em", left:"-0.05em", userSelect:"none" }}>{s.n}</div>
                <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"3rem", color:"rgba(255,255,255,0.1)", lineHeight:1, marginBottom:"0.85rem", position:"relative" }}>{s.n}</div>
                <h3 style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"1.15rem", letterSpacing:"0.05em", marginBottom:"0.65rem" }}>{s.title}</h3>
                <p style={{ color:"rgba(255,255,255,0.4)", fontSize:"0.85rem", lineHeight:1.65 }}>{s.desc}</p>
                {i < 3 && <div style={{ position:"absolute", top:"50%", right:-1, transform:"translateY(-50%)", color:"rgba(255,255,255,0.15)", fontSize:"1.5rem", fontFamily:"'Anton',sans-serif" }}>›</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ CTA ══════ */}
      <section id="book-layout" className="halftone-bg" style={{ padding:"7rem 1.5rem", background:"#0d0d0d", position:"relative", overflow:"hidden", borderTop:"1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ position:"absolute", top:"10%", left:"4%", pointerEvents:"none" }}><SketchX size={80} opacity={0.1}/></div>
        <div style={{ position:"absolute", bottom:"12%", right:"4%", pointerEvents:"none" }}><SketchX size={60} opacity={0.1}/></div>
        <div style={{ position:"absolute", top:"22%", right:"10%", pointerEvents:"none" }}><SketchStar size={48} opacity={0.12}/></div>
        <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-50%)", fontFamily:"'Anton',sans-serif", fontSize:"clamp(5rem,16vw,14rem)", color:"rgba(255,255,255,0.018)", lineHeight:1, whiteSpace:"nowrap", pointerEvents:"none", userSelect:"none" }}>BOOK NOW</div>

        <div style={{ maxWidth:760, margin:"0 auto", textAlign:"center", position:"relative", zIndex:1 }}>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.25em", color:"rgba(255,255,255,0.3)", marginBottom:"1.5rem" }}>✦ LOCK IN YOUR DATE ✦</div>
          <h2 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(3rem,10vw,8rem)", lineHeight:0.88, letterSpacing:"0.01em", marginBottom:"1.75rem" }}>
            READY TO<br/>
            <span style={{ background:"#fff", color:"#111", padding:"0 0.08em" }}>BOOK?</span>
          </h2>
          <p style={{ color:"rgba(255,255,255,0.4)", fontSize:"0.975rem", lineHeight:1.65, maxWidth:440, margin:"0 auto 2.5rem" }}>
            Tell us your preferred layout and we'll take care of the rest. Confirmation within 24 hours.
          </p>
          <div style={{ display:"flex", gap:"0.75rem", justifyContent:"center", flexWrap:"wrap" }}>
            <a href="#" style={{ display:"inline-block", background:"#fff", color:"#111", padding:"1rem 2.75rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"1rem", letterSpacing:"0.2em", textDecoration:"none", transition:"all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.background="#111"; e.currentTarget.style.color="#fff"; e.currentTarget.style.outline="2px solid #fff"; }}
              onMouseLeave={e => { e.currentTarget.style.background="#fff"; e.currentTarget.style.color="#111"; e.currentTarget.style.outline="none"; }}>
              BOOK NOW
            </a>
            <button onClick={() => onNavigate("packages")} style={{ display:"inline-block", border:"1.5px solid rgba(255,255,255,0.3)", color:"rgba(255,255,255,0.7)", padding:"1rem 2.25rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"1rem", letterSpacing:"0.18em", background:"none", cursor:"pointer", transition:"all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor="#fff"; e.currentTarget.style.color="#fff"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.3)"; e.currentTarget.style.color="rgba(255,255,255,0.7)"; }}>
              VIEW PACKAGES
            </button>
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

      {/* ══════ MODAL ══════ */}
      {selected && <LayoutModal layout={selected} onClose={() => setSelected(null)}/>}

      <style>{`
        @media (max-width: 760px) {
          .custom-grid { grid-template-columns: 1fr !important; }
        }
        [data-modal-grid] { grid-template-columns: 1fr !important; }
        @media (max-width: 600px) {
          [style*="gridTemplateColumns: '1fr 1fr'"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
