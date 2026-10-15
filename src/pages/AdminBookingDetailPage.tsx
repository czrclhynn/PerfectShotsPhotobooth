import { useState } from "react";
import logoImg from "@/imports/image-2.png";

/* ── types ── */
type BookingStatus = "pending" | "under_review" | "confirmed" | "completed" | "cancelled" | "requires_changes" | "no_show";
type NavItem = { id: string; label: string; icon: React.ReactNode; section?: string };

const STATUS_CFG: Record<BookingStatus, { label: string; color: string; bg: string; border: string; dot: string }> = {
  pending:          { label:"Pending",          color:"rgba(255,200,80,0.95)",  bg:"rgba(255,200,80,0.08)",  border:"rgba(255,200,80,0.25)",  dot:"rgba(255,200,80,0.9)"   },
  under_review:     { label:"Under Review",     color:"rgba(100,180,255,0.95)", bg:"rgba(100,180,255,0.08)", border:"rgba(100,180,255,0.25)", dot:"rgba(100,180,255,0.9)"  },
  confirmed:        { label:"Confirmed",        color:"rgba(100,210,130,0.95)", bg:"rgba(100,210,130,0.08)", border:"rgba(100,210,130,0.25)", dot:"rgba(100,210,130,0.9)"  },
  completed:        { label:"Completed",        color:"rgba(240,236,227,0.65)", bg:"rgba(240,236,227,0.04)", border:"rgba(240,236,227,0.15)", dot:"rgba(240,236,227,0.55)" },
  cancelled:        { label:"Cancelled",        color:"rgba(255,90,70,0.9)",    bg:"rgba(255,90,70,0.06)",   border:"rgba(255,90,70,0.22)",   dot:"rgba(255,90,70,0.85)"   },
  requires_changes: { label:"Requires Changes", color:"rgba(255,150,60,0.95)",  bg:"rgba(255,150,60,0.07)",  border:"rgba(255,150,60,0.25)",  dot:"rgba(255,150,60,0.9)"   },
  no_show:          { label:"No Show",          color:"rgba(180,100,255,0.9)",  bg:"rgba(180,100,255,0.07)", border:"rgba(180,100,255,0.22)", dot:"rgba(180,100,255,0.85)" },
};

/* ── icon ── */
function Icon({ id, size = 16, color = "currentColor" }: { id: string; size?: number; color?: string }) {
  const p = { fill:"none" as const, stroke:color, strokeWidth:1.5, width:size, height:size, viewBox:"0 0 24 24", style:{display:"block" as const} };
  switch (id) {
    case "dashboard":  return <svg {...p}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>;
    case "bookings":   return <svg {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>;
    case "calendar":   return <svg {...p}><rect x="3" y="4" width="18" height="18"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
    case "packages":   return <svg {...p}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27,6.96 12,12.01 20.73,6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>;
    case "addons":     return <svg {...p}><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>;
    case "layouts":    return <svg {...p}><rect x="3" y="3" width="18" height="18"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>;
    case "samples":    return <svg {...p}><rect x="3" y="3" width="18" height="18"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21,15 16,10 5,21"/></svg>;
    case "feedback":   return <svg {...p}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
    case "areas":      return <svg {...p}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>;
    case "blocked":    return <svg {...p}><circle cx="12" cy="12" r="9"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>;
    case "reports":    return <svg {...p}><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
    case "terms":      return <svg {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>;
    case "accounts":   return <svg {...p}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
    case "settings":   return <svg {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>;
    case "chevron-r":  return <svg {...p}><polyline points="9,18 15,12 9,6"/></svg>;
    case "chevron-l":  return <svg {...p}><polyline points="15,18 9,12 15,6"/></svg>;
    case "check":      return <svg {...p}><polyline points="20,6 9,17 4,12"/></svg>;
    case "x":          return <svg {...p}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
    case "edit":       return <svg {...p}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
    case "logout":     return <svg {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
    case "menu":       return <svg {...p}><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
    case "user":       return <svg {...p}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
    case "map":        return <svg {...p}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>;
    case "truck":      return <svg {...p}><rect x="1" y="3" width="15" height="13"/><polygon points="16,8 20,8 23,11 23,16 16,16 16,8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>;
    case "note":       return <svg {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="13" y1="17" x2="8" y2="17"/></svg>;
    case "clock":      return <svg {...p}><circle cx="12" cy="12" r="9"/><polyline points="12,7 12,12 16,14"/></svg>;
    case "photo":      return <svg {...p}><rect x="3" y="3" width="18" height="18"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21,15 16,10 5,21"/></svg>;
    case "tag":        return <svg {...p}><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>;
    case "link":       return <svg {...p}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>;
    case "plus":       return <svg {...p}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
    case "send":       return <svg {...p}><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22,2 15,22 11,13 2,9"/></svg>;
    case "alert":      return <svg {...p}><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>;
    default:           return <svg {...p}><circle cx="12" cy="12" r="9"/></svg>;
  }
}

/* ── sidebar nav items ── */
const NAV_ITEMS: NavItem[] = [
  { id:"dashboard", label:"Dashboard",         icon:<Icon id="dashboard" size={15}/>, section:"Main" },
  { id:"bookings",  label:"Bookings",          icon:<Icon id="bookings"  size={15}/> },
  { id:"calendar",  label:"Calendar",          icon:<Icon id="calendar"  size={15}/> },
  { id:"packages",  label:"Packages",          icon:<Icon id="packages"  size={15}/> },
  { id:"addons",    label:"Add-ons",           icon:<Icon id="addons"    size={15}/> },
  { id:"layouts",   label:"Layouts",           icon:<Icon id="layouts"   size={15}/>, section:"Content" },
  { id:"samples",   label:"Sample Outputs",    icon:<Icon id="samples"   size={15}/> },
  { id:"feedback",  label:"Feedback",          icon:<Icon id="feedback"  size={15}/> },
  { id:"areas",     label:"Service Areas",     icon:<Icon id="areas"     size={15}/>, section:"Operations" },
  { id:"blocked",   label:"Blocked Schedules", icon:<Icon id="blocked"   size={15}/> },
  { id:"reports",   label:"Reports",           icon:<Icon id="reports"   size={15}/> },
  { id:"terms",     label:"Terms & Conditions",icon:<Icon id="terms"     size={15}/>, section:"Admin" },
  { id:"accounts",  label:"Admin Accounts",    icon:<Icon id="accounts"  size={15}/> },
  { id:"settings",  label:"Settings",          icon:<Icon id="settings"  size={15}/> },
];

/* ── mock booking data ── */
const BOOKING = {
  ref: "PS-20260930-0001",
  status: "under_review" as BookingStatus,
  submittedAt: "August 25, 2026 · 9:41 AM",
  client: { name:"Rhona Gabiana", contact:"+63 917 123 4567", email:"rhona.gabiana@gmail.com" },
  event: { celebrant:"Rhona Mae Gabiana", age:18, type:"Debut", theme:"Enchanted Garden", notes:"Please prepare some floral props if possible. We have a white and sage green color motif." },
  schedule: { date:"September 30, 2026", startTime:"5:30 PM", endTime:"7:30 PM", totalHours:2 },
  pkg: { name:"Strip w/ Msg Magnet", price:3500 },
  addons: [
    { name:"Extra Prints (20 pcs)", price:400 },
    { name:"Guestbook Add-on",      price:300 },
  ],
  layout: { name:"Enchanted Bloom Strip", isCustom:false },
  photos: [
    "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&h=200&fit=crop",
    "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=200&h=200&fit=crop",
    "https://images.unsplash.com/photo-1488716820095-cbe80883c496?w=200&h=200&fit=crop",
  ],
  location: { address:"The Grand Ballroom, Solaire Resort, Entertainment City, Parañaque, 1701 Metro Manila", mapsUrl:"https://maps.google.com" },
  transport: { systemSuggested:"FREE", suggestedFee:0 },
};

interface Note { id: number; text: string; author: string; time: string; }
interface HistoryEntry { status: BookingStatus; label: string; time: string; note?: string; }

/* ── section shell ── */
function Section({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div style={{ background:"#1e2026", border:"1px solid rgba(255,255,255,0.07)", overflow:"hidden" }}>
      <div style={{ padding:"0.85rem 1.2rem", borderBottom:"1px solid rgba(255,255,255,0.06)", display:"flex", alignItems:"center", gap:"0.6rem" }}>
        <Icon id={icon} size={14} color="rgba(240,236,227,0.4)"/>
        <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.16em", color:"rgba(240,236,227,0.55)" }}>{title}</span>
      </div>
      <div style={{ padding:"1.2rem" }}>{children}</div>
    </div>
  );
}

/* ── field ── */
function Field({ label, value, mono = false, accent }: { label: string; value: React.ReactNode; mono?: boolean; accent?: string }) {
  return (
    <div>
      <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.16em", color:"rgba(240,236,227,0.28)", marginBottom:"0.35rem" }}>{label}</div>
      <div style={{ fontFamily: mono ? "'Space Mono',monospace" : "'DM Sans',sans-serif", fontSize: mono ? "0.72rem" : "0.88rem", color: accent || "rgba(240,236,227,0.75)", lineHeight:1.55 }}>{value}</div>
    </div>
  );
}

function Grid2({ children }: { children: React.ReactNode }) {
  return <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.1rem 1.5rem" }}>{children}</div>;
}

/* ── action button ── */
function ActionBtn({ label, color, bg, border, icon, onClick, disabled }: { label: string; color: string; bg: string; border: string; icon: string; onClick: () => void; disabled?: boolean }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onClick} disabled={disabled}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ width:"100%", display:"flex", alignItems:"center", justifyContent:"center", gap:"0.5rem", height:40, background:hov && !disabled ? bg.replace("0.07","0.14").replace("0.06","0.12") : bg, border:`1px solid ${border}`, color:disabled ? "rgba(240,236,227,0.2)" : color, fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.16em", cursor:disabled ? "not-allowed" : "pointer", borderRadius:0, transition:"all 0.15s", opacity:disabled ? 0.4 : 1 }}>
      <Icon id={icon} size={13} color={disabled ? "rgba(240,236,227,0.2)" : color}/>
      {label}
    </button>
  );
}

/* ── confirm modal ── */
function ConfirmModal({ msg, onOk, onCancel }: { msg: string; onOk: () => void; onCancel: () => void }) {
  return (
    <div style={{ position:"fixed", inset:0, zIndex:600, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(0,0,0,0.7)", backdropFilter:"blur(8px)" }}>
      <div style={{ background:"#1e2026", border:"1px solid rgba(255,255,255,0.12)", padding:"2rem", maxWidth:380, width:"90%", boxShadow:"0 32px 80px rgba(0,0,0,0.6)" }}>
        <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.1rem", letterSpacing:"0.08em", marginBottom:"0.75rem" }}>CONFIRM ACTION</div>
        <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", color:"rgba(240,236,227,0.5)", lineHeight:1.65, marginBottom:"1.5rem" }}>{msg}</p>
        <div style={{ display:"flex", gap:"0.6rem" }}>
          <button onClick={onCancel} style={{ flex:1, height:40, background:"transparent", border:"1px solid rgba(255,255,255,0.12)", color:"rgba(240,236,227,0.5)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.76rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.3)";e.currentTarget.style.color="rgba(240,236,227,0.85)";}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.12)";e.currentTarget.style.color="rgba(240,236,227,0.5)";}}>NO</button>
          <button onClick={onOk} style={{ flex:1, height:40, background:"rgba(240,236,227,0.1)", border:"1px solid rgba(240,236,227,0.22)", color:"rgba(240,236,227,0.9)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.76rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
            onMouseEnter={e=>{e.currentTarget.style.background="rgba(240,236,227,0.18)";}}
            onMouseLeave={e=>{e.currentTarget.style.background="rgba(240,236,227,0.1)";}}>YES, CONFIRM</button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════
   MAIN
════════════════════════════════════════ */
export default function AdminBookingDetailPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [activeNav, setActiveNav]   = useState("bookings");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  /* status */
  const [status, setStatus] = useState<BookingStatus>(BOOKING.status);

  /* transport fee */
  const [transportFee, setTransportFee] = useState(String(BOOKING.transport.suggestedFee));

  /* changes textarea */
  const [showChanges, setShowChanges] = useState(false);
  const [changesText, setChangesText] = useState("");

  /* notes */
  const [notes, setNotes] = useState<Note[]>([
    { id:1, text:"Client confirmed white & sage color motif. Need to coordinate with layout team.", author:"Admin", time:"Aug 25, 2026 · 10:02 AM" },
  ]);
  const [noteInput, setNoteInput] = useState("");

  /* status history */
  const [history, setHistory] = useState<HistoryEntry[]>([
    { status:"pending",      label:"Booking Submitted",  time:"Aug 25, 2026 · 9:41 AM", note:"Submitted via website booking form." },
    { status:"under_review", label:"Under Review",       time:"Aug 25, 2026 · 10:05 AM", note:"Booking opened for review." },
  ]);

  /* modal */
  const [modal, setModal] = useState<null|{msg:string;onOk:()=>void}>(null);

  const addonTotal = BOOKING.addons.reduce((s,a) => s + a.price, 0);
  const transport  = parseFloat(transportFee) || 0;
  const total      = BOOKING.pkg.price + addonTotal + transport;

  function applyStatus(next: BookingStatus, note: string) {
    setStatus(next);
    const cfg = STATUS_CFG[next];
    setHistory(h => [...h, { status:next, label:cfg.label, time:new Date().toLocaleDateString("en-PH",{month:"short",day:"numeric",year:"numeric"})+" · just now", note }]);
  }

  function addNote() {
    if (!noteInput.trim()) return;
    setNotes(n => [...n, { id:Date.now(), text:noteInput.trim(), author:"Admin", time:new Date().toLocaleDateString("en-PH",{month:"short",day:"numeric",year:"numeric"})+" · just now" }]);
    setNoteInput("");
  }

  /* ── sidebar ── */
  const SidebarEl = (
    <aside style={{ width:220, background:"#13151a", borderRight:"1px solid rgba(255,255,255,0.06)", display:"flex", flexDirection:"column", height:"100%", flexShrink:0, overflow:"hidden" }}>
      <div style={{ padding:"1.25rem 1.25rem 1rem", borderBottom:"1px solid rgba(255,255,255,0.05)", display:"flex", alignItems:"center", gap:"0.65rem" }}>
        <div style={{ width:32, height:32, border:"1px solid rgba(255,255,255,0.1)", display:"flex", alignItems:"center", justifyContent:"center" }}>
          <img src={logoImg} alt="" style={{ width:24, height:24, objectFit:"contain" }}/>
        </div>
        <div>
          <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.12em", color:"rgba(240,236,227,0.8)", lineHeight:1.1 }}>PERFECT SHOTS</div>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.25)" }}>ADMIN PANEL</div>
        </div>
      </div>
      <nav style={{ flex:1, overflowY:"auto", padding:"0.75rem 0", scrollbarWidth:"none" as const }}>
        {NAV_ITEMS.map(item => {
          const active = activeNav === item.id;
          return (
            <div key={item.id}>
              {item.section && <div style={{ padding:"0.75rem 1.25rem 0.35rem", fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.16em", color:"rgba(240,236,227,0.2)" }}>{item.section.toUpperCase()}</div>}
              <button onClick={() => { setActiveNav(item.id); setSidebarOpen(false); if (item.id==="dashboard") onNavigate("admin-dashboard"); if (item.id==="bookings") onNavigate("admin-bookings"); if (item.id==="calendar") onNavigate("admin-calendar"); if (item.id==="packages") onNavigate("admin-packages"); }}
                style={{ width:"100%", display:"flex", alignItems:"center", gap:"0.65rem", padding:"0.58rem 1.25rem", background:active?"rgba(240,236,227,0.07)":"transparent", border:"none", borderLeft:active?"2px solid rgba(240,236,227,0.5)":"2px solid transparent", color:active?"rgba(240,236,227,0.9)":"rgba(240,236,227,0.38)", cursor:"pointer", textAlign:"left" as const, transition:"all 0.15s" }}
                onMouseEnter={e=>{if(!active){e.currentTarget.style.background="rgba(255,255,255,0.03)";e.currentTarget.style.color="rgba(240,236,227,0.65)";}}}
                onMouseLeave={e=>{if(!active){e.currentTarget.style.background="transparent";e.currentTarget.style.color="rgba(240,236,227,0.38)";}}}
              >
                <span style={{ flexShrink:0, opacity:active?1:0.6 }}>{item.icon}</span>
                <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", fontWeight:500 }}>{item.label}</span>
              </button>
            </div>
          );
        })}
      </nav>
      <div style={{ padding:"0.75rem 1.25rem", borderTop:"1px solid rgba(255,255,255,0.05)" }}>
        <button onClick={() => onNavigate("admin")} style={{ width:"100%", display:"flex", alignItems:"center", gap:"0.65rem", padding:"0.55rem 0", background:"none", border:"none", color:"rgba(240,236,227,0.28)", cursor:"pointer", transition:"color 0.15s" }}
          onMouseEnter={e=>{e.currentTarget.style.color="rgba(255,90,70,0.7)";}} onMouseLeave={e=>{e.currentTarget.style.color="rgba(240,236,227,0.28)";}}>
          <Icon id="logout" size={14}/><span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem" }}>Sign Out</span>
        </button>
      </div>
    </aside>
  );

  const sc = STATUS_CFG[status];

  return (
    <div style={{ display:"flex", height:"100vh", background:"#16181c", color:"#f0ece3", overflow:"hidden" }}>

      {/* desktop sidebar */}
      <div className="bd-sidebar" style={{ height:"100vh", display:"flex", flexDirection:"column" }}>{SidebarEl}</div>

      {/* mobile sidebar overlay */}
      {sidebarOpen && (
        <div style={{ position:"fixed", inset:0, zIndex:300, display:"flex" }}>
          <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.6)", backdropFilter:"blur(4px)" }} onClick={() => setSidebarOpen(false)}/>
          <div style={{ position:"relative", zIndex:1, width:220, height:"100%", display:"flex", flexDirection:"column" }}>{SidebarEl}</div>
        </div>
      )}

      {/* right panel */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", minWidth:0, overflow:"hidden" }}>

        {/* topbar */}
        <header style={{ height:58, background:"#1a1c21", borderBottom:"1px solid rgba(255,255,255,0.06)", display:"flex", alignItems:"center", padding:"0 1.5rem", gap:"1rem", flexShrink:0 }}>
          <button className="bd-menu" onClick={() => setSidebarOpen(true)} style={{ display:"none", background:"none", border:"none", color:"rgba(255,255,255,0.5)", cursor:"pointer", padding:4 }}><Icon id="menu" size={18}/></button>
          <div style={{ display:"flex", alignItems:"center", gap:"0.4rem" }}>
            <button onClick={()=>onNavigate("admin-dashboard")} style={{ background:"none", border:"none", fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.25)", cursor:"pointer", padding:0, transition:"color 0.15s" }}
              onMouseEnter={e=>{e.currentTarget.style.color="rgba(255,255,255,0.55)";}} onMouseLeave={e=>{e.currentTarget.style.color="rgba(255,255,255,0.25)";}}>ADMIN</button>
            <Icon id="chevron-r" size={10} color="rgba(255,255,255,0.15)"/>
            <button onClick={()=>onNavigate("admin-bookings")} style={{ background:"none", border:"none", fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.25)", cursor:"pointer", padding:0, transition:"color 0.15s" }}
              onMouseEnter={e=>{e.currentTarget.style.color="rgba(255,255,255,0.55)";}} onMouseLeave={e=>{e.currentTarget.style.color="rgba(255,255,255,0.25)";}}>BOOKINGS</button>
            <Icon id="chevron-r" size={10} color="rgba(255,255,255,0.15)"/>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.55)" }}>{BOOKING.ref}</span>
          </div>
          <div style={{ flex:1 }}/>
          <button onClick={()=>onNavigate("admin-bookings")} style={{ display:"flex", alignItems:"center", gap:"0.4rem", height:34, padding:"0 1rem", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", color:"rgba(240,236,227,0.5)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.72rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0 }}>
            <Icon id="chevron-l" size={12}/>BACK TO BOOKINGS
          </button>
          <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", padding:"0.35rem 0.75rem 0.35rem 0.4rem", border:"1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ width:26, height:26, background:"rgba(240,236,227,0.12)", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ fontFamily:"'Anton',sans-serif", fontSize:"0.7rem" }}>A</span>
            </div>
            <span className="bd-pname" style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", color:"rgba(240,236,227,0.6)" }}>Admin</span>
          </div>
        </header>

        {/* scrollable main */}
        <main style={{ flex:1, overflowY:"auto", scrollbarWidth:"thin", scrollbarColor:"rgba(255,255,255,0.08) transparent" }}>
          <div style={{ padding:"1.75rem", maxWidth:1300, margin:"0 auto" }}>

            {/* ── HEADER ── */}
            <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:"1rem", marginBottom:"1.75rem", flexWrap:"wrap" }}>
              <div>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.18em", color:"rgba(240,236,227,0.28)", marginBottom:"0.4rem" }}>BOOKING DETAILS</div>
                <h1 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(1.5rem,2.5vw,2.2rem)", letterSpacing:"0.08em", margin:"0 0 0.6rem" }}>{BOOKING.ref}</h1>
                {/* large status badge */}
                <div style={{ display:"inline-flex", alignItems:"center", gap:"0.55rem", padding:"0.45rem 1rem", background:sc.bg, border:`1px solid ${sc.border}` }}>
                  <span style={{ width:8, height:8, borderRadius:"50%", background:sc.dot, boxShadow:`0 0 6px ${sc.dot}` }}/>
                  <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.95rem", letterSpacing:"0.16em", color:sc.color }}>{sc.label.toUpperCase()}</span>
                </div>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.2)", marginTop:"0.6rem" }}>SUBMITTED {BOOKING.submittedAt.toUpperCase()}</div>
              </div>
            </div>

            {/* ── TWO-COLUMN LAYOUT ── */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 320px", gap:"1.25rem", alignItems:"start" }}>

              {/* LEFT — sections */}
              <div style={{ display:"flex", flexDirection:"column", gap:"1.25rem" }}>

                {/* CLIENT DETAILS */}
                <Section title="CLIENT DETAILS" icon="user">
                  <Grid2>
                    <Field label="CLIENT NAME"    value={BOOKING.client.name}/>
                    <Field label="CONTACT NUMBER" value={BOOKING.client.contact} mono/>
                    <Field label="EMAIL ADDRESS"  value={BOOKING.client.email}/>
                  </Grid2>
                </Section>

                {/* EVENT DETAILS */}
                <Section title="EVENT DETAILS" icon="tag">
                  <Grid2>
                    <Field label="CELEBRANT"  value={BOOKING.event.celebrant}/>
                    <Field label="AGE"        value={`${BOOKING.event.age} years old`}/>
                    <Field label="EVENT TYPE" value={BOOKING.event.type}/>
                    <Field label="THEME"      value={BOOKING.event.theme}/>
                  </Grid2>
                  {BOOKING.event.notes && (
                    <div style={{ marginTop:"1rem", padding:"0.85rem 1rem", background:"rgba(255,200,80,0.04)", border:"1px solid rgba(255,200,80,0.12)" }}>
                      <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.16em", color:"rgba(255,200,80,0.5)", marginBottom:"0.4rem" }}>CLIENT NOTES</div>
                      <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", color:"rgba(240,236,227,0.55)", lineHeight:1.65, margin:0 }}>{BOOKING.event.notes}</p>
                    </div>
                  )}
                </Section>

                {/* SCHEDULE */}
                <Section title="SCHEDULE" icon="clock">
                  <Grid2>
                    <Field label="EVENT DATE"   value={BOOKING.schedule.date}/>
                    <Field label="TOTAL HOURS"  value={`${BOOKING.schedule.totalHours} hours`}/>
                    <Field label="START TIME"   value={BOOKING.schedule.startTime} mono/>
                    <Field label="END TIME"     value={BOOKING.schedule.endTime}   mono/>
                  </Grid2>
                </Section>

                {/* PACKAGE */}
                <Section title="PACKAGE" icon="packages">
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"0.85rem 1rem", background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)" }}>
                    <div>
                      <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"1.05rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.85)" }}>{BOOKING.pkg.name}</div>
                      <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.3)", marginTop:"0.2rem" }}>BASE PACKAGE</div>
                    </div>
                    <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.2rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.8)" }}>₱{BOOKING.pkg.price.toLocaleString("en-PH")}</div>
                  </div>
                </Section>

                {/* ADD-ONS */}
                <Section title="ADD-ONS" icon="addons">
                  {BOOKING.addons.length === 0 ? (
                    <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(240,236,227,0.28)", margin:0 }}>No add-ons selected.</p>
                  ) : (
                    <div style={{ display:"flex", flexDirection:"column", gap:"0.5rem" }}>
                      {BOOKING.addons.map((a, i) => (
                        <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"0.65rem 0.85rem", background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)" }}>
                          <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", color:"rgba(240,236,227,0.65)" }}>{a.name}</span>
                          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.58rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.5)" }}>+₱{a.price.toLocaleString("en-PH")}</span>
                        </div>
                      ))}
                      <div style={{ display:"flex", justifyContent:"flex-end", padding:"0.45rem 0.85rem 0", borderTop:"1px solid rgba(255,255,255,0.06)", marginTop:"0.25rem" }}>
                        <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.52rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.4)" }}>ADD-ONS TOTAL: ₱{addonTotal.toLocaleString("en-PH")}</span>
                      </div>
                    </div>
                  )}
                </Section>

                {/* LAYOUT */}
                <Section title="LAYOUT" icon="layouts">
                  <div style={{ display:"flex", gap:"1.25rem", alignItems:"flex-start", flexWrap:"wrap" }}>
                    <div style={{ flex:1, minWidth:200 }}>
                      <Field label="SELECTED LAYOUT" value={BOOKING.layout.name}/>
                      {BOOKING.layout.isCustom && (
                        <div style={{ marginTop:"0.75rem", padding:"0.65rem 0.85rem", background:"rgba(255,200,80,0.05)", border:"1px solid rgba(255,200,80,0.15)" }}>
                          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.14em", color:"rgba(255,200,80,0.6)", marginBottom:"0.3rem" }}>CUSTOM LAYOUT UPLOADED</div>
                          <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(240,236,227,0.55)" }}>custom_layout_rhona.png</div>
                        </div>
                      )}
                    </div>
                    {/* layout preview */}
                    <div style={{ width:120, flexShrink:0 }}>
                      <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.16em", color:"rgba(240,236,227,0.28)", marginBottom:"0.5rem" }}>PREVIEW</div>
                      <div style={{ width:120, height:180, background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:"0.35rem" }}>
                        <Icon id="layouts" size={22} color="rgba(255,255,255,0.12)"/>
                        <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.36rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.18)", textAlign:"center" }}>LAYOUT PREVIEW</span>
                      </div>
                    </div>
                  </div>
                </Section>

                {/* CELEBRANT PHOTOS */}
                <Section title="CELEBRANT PHOTOS" icon="photo">
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(100px,1fr))", gap:"0.65rem" }}>
                    {BOOKING.photos.map((url, i) => (
                      <div key={i} style={{ aspectRatio:"1", overflow:"hidden", border:"1px solid rgba(255,255,255,0.08)" }}>
                        <img src={url} alt={`Photo ${i+1}`} style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }}/>
                      </div>
                    ))}
                    {BOOKING.photos.length === 0 && (
                      <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(240,236,227,0.28)" }}>No photos uploaded.</p>
                    )}
                  </div>
                </Section>

                {/* LOCATION */}
                <Section title="LOCATION" icon="map">
                  <Field label="EVENT ADDRESS" value={BOOKING.location.address}/>
                  <a href={BOOKING.location.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ display:"inline-flex", alignItems:"center", gap:"0.4rem", marginTop:"0.85rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.72rem", letterSpacing:"0.14em", color:"rgba(100,180,255,0.8)", textDecoration:"none", transition:"color 0.15s" }}
                    onMouseEnter={e=>{e.currentTarget.style.color="rgba(100,180,255,1)";}} onMouseLeave={e=>{e.currentTarget.style.color="rgba(100,180,255,0.8)";}}>
                    <Icon id="link" size={12} color="rgba(100,180,255,0.8)"/> VIEW ON GOOGLE MAPS
                  </a>
                </Section>

                {/* TRANSPORTATION */}
                <Section title="TRANSPORTATION" icon="truck">
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1rem" }}>
                    <div>
                      <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.16em", color:"rgba(240,236,227,0.28)", marginBottom:"0.35rem" }}>SYSTEM SUGGESTED</div>
                      <div style={{ display:"inline-flex", alignItems:"center", gap:"0.45rem", padding:"0.45rem 0.85rem", background:BOOKING.transport.systemSuggested==="FREE"?"rgba(100,210,130,0.08)":"rgba(255,200,80,0.08)", border:`1px solid ${BOOKING.transport.systemSuggested==="FREE"?"rgba(100,210,130,0.2)":"rgba(255,200,80,0.2)"}` }}>
                        <Icon id="truck" size={13} color={BOOKING.transport.systemSuggested==="FREE"?"rgba(100,210,130,0.8)":"rgba(255,200,80,0.8)"}/>
                        <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.85rem", letterSpacing:"0.12em", color:BOOKING.transport.systemSuggested==="FREE"?"rgba(100,210,130,0.9)":"rgba(255,200,80,0.9)" }}>{BOOKING.transport.systemSuggested}</span>
                      </div>
                    </div>
                    <div>
                      <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.16em", color:"rgba(255,200,80,0.6)", marginBottom:"0.35rem" }}>ADMIN FINAL TRANSPORT FEE</div>
                      <div style={{ display:"flex", alignItems:"center", gap:"0.35rem" }}>
                        <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.7rem", color:"rgba(240,236,227,0.45)" }}>₱</span>
                        <input type="number" min="0" value={transportFee} onChange={e => setTransportFee(e.target.value)}
                          style={{ width:120, height:38, background:"rgba(255,200,80,0.05)", border:"1px solid rgba(255,200,80,0.3)", color:"rgba(240,236,227,0.85)", fontFamily:"'Space Mono',monospace", fontSize:"0.78rem", padding:"0 0.65rem", outline:"none", borderRadius:0, transition:"border-color 0.15s" }}
                          onFocus={e=>{e.target.style.borderColor="rgba(255,200,80,0.7)";}} onBlur={e=>{e.target.style.borderColor="rgba(255,200,80,0.3)";}}/>
                      </div>
                      <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.36rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.2)", marginTop:"0.35rem" }}>0 = FREE · UPDATES TOTAL LIVE</div>
                    </div>
                  </div>
                </Section>

                {/* INTERNAL NOTES */}
                <div style={{ background:"#1e2026", border:"1px solid rgba(255,200,80,0.15)", overflow:"hidden" }}>
                  <div style={{ padding:"0.85rem 1.2rem", borderBottom:"1px solid rgba(255,200,80,0.1)", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:"0.6rem" }}>
                      <Icon id="note" size={14} color="rgba(255,200,80,0.5)"/>
                      <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.16em", color:"rgba(255,200,80,0.7)" }}>INTERNAL NOTES</span>
                    </div>
                    <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.36rem", letterSpacing:"0.12em", color:"rgba(255,200,80,0.4)", padding:"0.15rem 0.5rem", border:"1px solid rgba(255,200,80,0.2)", background:"rgba(255,200,80,0.05)" }}>ADMIN ONLY · NOT VISIBLE TO CLIENT</span>
                  </div>
                  <div style={{ padding:"1.2rem" }}>
                    {notes.map(n => (
                      <div key={n.id} style={{ marginBottom:"0.85rem", padding:"0.75rem 0.9rem", background:"rgba(255,200,80,0.03)", border:"1px solid rgba(255,200,80,0.08)", borderLeft:"2px solid rgba(255,200,80,0.3)" }}>
                        <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", color:"rgba(240,236,227,0.65)", lineHeight:1.6, margin:"0 0 0.5rem" }}>{n.text}</p>
                        <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.22)" }}>{n.author.toUpperCase()} · {n.time.toUpperCase()}</div>
                      </div>
                    ))}
                    <div style={{ display:"flex", gap:"0.6rem", marginTop:"0.5rem" }}>
                      <textarea value={noteInput} onChange={e => setNoteInput(e.target.value)}
                        onKeyDown={e => { if (e.key==="Enter" && (e.metaKey || e.ctrlKey)) addNote(); }}
                        placeholder="Add an internal note... (⌘+Enter to submit)"
                        rows={2}
                        style={{ flex:1, background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)", color:"rgba(240,236,227,0.75)", fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", padding:"0.65rem 0.85rem", outline:"none", resize:"vertical", borderRadius:0, transition:"border-color 0.15s" }}
                        onFocus={e=>{e.target.style.borderColor="rgba(255,200,80,0.3)";}} onBlur={e=>{e.target.style.borderColor="rgba(255,255,255,0.08)";}}/>
                      <button onClick={addNote} style={{ alignSelf:"flex-end", display:"flex", alignItems:"center", gap:"0.4rem", height:38, padding:"0 1rem", background:"rgba(255,200,80,0.1)", border:"1px solid rgba(255,200,80,0.25)", color:"rgba(255,200,80,0.85)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.7rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
                        onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,200,80,0.18)";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,200,80,0.1)";}}>
                        <Icon id="plus" size={12} color="rgba(255,200,80,0.85)"/> ADD NOTE
                      </button>
                    </div>
                  </div>
                </div>

                {/* STATUS HISTORY */}
                <Section title="STATUS HISTORY" icon="clock">
                  <div style={{ position:"relative", paddingLeft:"1.5rem" }}>
                    <div style={{ position:"absolute", left:"7px", top:8, bottom:8, width:1, background:"rgba(255,255,255,0.08)" }}/>
                    {history.map((h, i) => {
                      const hc = STATUS_CFG[h.status];
                      return (
                        <div key={i} style={{ position:"relative", paddingBottom: i<history.length-1 ? "1.25rem" : 0 }}>
                          <div style={{ position:"absolute", left:"-1.5rem", top:4, width:15, height:15, borderRadius:"50%", background:"#1e2026", border:`2px solid ${hc.dot}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                            <div style={{ width:5, height:5, borderRadius:"50%", background:hc.dot }}/>
                          </div>
                          <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.85rem", letterSpacing:"0.08em", color:hc.color }}>{h.label}</div>
                          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.28)", margin:"0.2rem 0" }}>{h.time.toUpperCase()}</div>
                          {h.note && <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", color:"rgba(240,236,227,0.4)", margin:0, lineHeight:1.5 }}>{h.note}</p>}
                        </div>
                      );
                    })}
                  </div>
                </Section>

              </div>{/* end left */}

              {/* RIGHT — sticky panel */}
              <div style={{ display:"flex", flexDirection:"column", gap:"1.25rem", position:"sticky", top:"1.75rem" }}>

                {/* ADMIN ACTIONS */}
                <div style={{ background:"#1e2026", border:"1px solid rgba(255,255,255,0.07)" }}>
                  <div style={{ padding:"0.85rem 1.2rem", borderBottom:"1px solid rgba(255,255,255,0.06)", display:"flex", alignItems:"center", gap:"0.6rem" }}>
                    <Icon id="settings" size={14} color="rgba(240,236,227,0.4)"/>
                    <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.16em", color:"rgba(240,236,227,0.55)" }}>ADMIN ACTIONS</span>
                  </div>
                  <div style={{ padding:"1rem", display:"flex", flexDirection:"column", gap:"0.5rem" }}>
                    <ActionBtn label="CONFIRM BOOKING"  icon="check" color="rgba(100,210,130,0.9)" bg="rgba(100,210,130,0.07)"  border="rgba(100,210,130,0.22)"  disabled={status==="confirmed"||status==="completed"||status==="cancelled"}
                      onClick={()=>setModal({msg:`Confirm this booking for ${BOOKING.client.name}?`,onOk:()=>{applyStatus("confirmed","Booking confirmed by admin.");setModal(null);}})}/>
                    <ActionBtn label="REQUEST CHANGES"  icon="edit"  color="rgba(255,150,60,0.9)"  bg="rgba(255,150,60,0.07)"   border="rgba(255,150,60,0.22)"   disabled={status==="cancelled"||status==="completed"}
                      onClick={()=>setShowChanges(v=>!v)}/>
                    {showChanges && (
                      <div style={{ display:"flex", flexDirection:"column", gap:"0.5rem", padding:"0.75rem", background:"rgba(255,150,60,0.04)", border:"1px solid rgba(255,150,60,0.15)" }}>
                        <textarea rows={3} value={changesText} onChange={e=>setChangesText(e.target.value)} placeholder="Describe required changes..."
                          style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)", color:"rgba(240,236,227,0.75)", fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", padding:"0.55rem 0.75rem", outline:"none", resize:"vertical", borderRadius:0 }}/>
                        <button onClick={()=>{applyStatus("requires_changes",changesText||"Changes requested.");setShowChanges(false);setChangesText("");}} style={{ height:36, background:"rgba(255,150,60,0.12)", border:"1px solid rgba(255,150,60,0.3)", color:"rgba(255,150,60,0.9)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.68rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, display:"flex", alignItems:"center", justifyContent:"center", gap:"0.4rem" }}>
                          <Icon id="send" size={11} color="rgba(255,150,60,0.9)"/> SEND REQUEST
                        </button>
                      </div>
                    )}
                    <ActionBtn label="CANCEL BOOKING"   icon="x"     color="rgba(255,90,70,0.9)"   bg="rgba(255,90,70,0.06)"    border="rgba(255,90,70,0.2)"     disabled={status==="completed"||status==="cancelled"}
                      onClick={()=>setModal({msg:`Cancel this booking for ${BOOKING.client.name}? This action is difficult to reverse.`,onOk:()=>{applyStatus("cancelled","Booking cancelled by admin.");setModal(null);}})}/>
                    <div style={{ height:1, background:"rgba(255,255,255,0.06)", margin:"0.25rem 0" }}/>
                    <ActionBtn label="MARK COMPLETED"   icon="check"  color="rgba(240,236,227,0.65)" bg="rgba(240,236,227,0.04)"  border="rgba(240,236,227,0.12)"  disabled={status!=="confirmed"}
                      onClick={()=>setModal({msg:"Mark this booking as completed?",onOk:()=>{applyStatus("completed","Booking marked as completed.");setModal(null);}})}/>
                    <ActionBtn label="MARK NO-SHOW"     icon="alert"  color="rgba(180,100,255,0.85)" bg="rgba(180,100,255,0.06)"  border="rgba(180,100,255,0.2)"   disabled={status!=="confirmed"}
                      onClick={()=>setModal({msg:"Mark this client as a no-show? This cannot be undone.",onOk:()=>{applyStatus("no_show","Client marked as no-show.");setModal(null);}})}/>
                  </div>
                </div>

                {/* PRICE SUMMARY */}
                <div style={{ background:"#1e2026", border:"1px solid rgba(255,255,255,0.07)" }}>
                  <div style={{ padding:"0.85rem 1.2rem", borderBottom:"1px solid rgba(255,255,255,0.06)", display:"flex", alignItems:"center", gap:"0.6rem" }}>
                    <Icon id="tag" size={14} color="rgba(240,236,227,0.4)"/>
                    <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.16em", color:"rgba(240,236,227,0.55)" }}>PRICE SUMMARY</span>
                  </div>
                  <div style={{ padding:"1rem" }}>
                    {[
                      { label:"Package", val:`₱${BOOKING.pkg.price.toLocaleString("en-PH")}` },
                      { label:"Add-ons", val: addonTotal > 0 ? `₱${addonTotal.toLocaleString("en-PH")}` : "—" },
                      { label:"Transportation", val: transport > 0 ? `₱${transport.toLocaleString("en-PH")}` : "FREE", accent: transport > 0 ? undefined : "rgba(100,210,130,0.8)" },
                    ].map(r => (
                      <div key={r.label} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"0.5rem 0", borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                        <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.83rem", color:"rgba(240,236,227,0.45)" }}>{r.label}</span>
                        <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.58rem", letterSpacing:"0.06em", color:r.accent||"rgba(240,236,227,0.55)" }}>{r.val}</span>
                      </div>
                    ))}
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"0.85rem 0 0", marginTop:"0.25rem" }}>
                      <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.78rem", letterSpacing:"0.14em", color:"rgba(240,236,227,0.45)" }}>ESTIMATED TOTAL</span>
                      <span style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.35rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.9)" }}>₱{total.toLocaleString("en-PH")}</span>
                    </div>
                    <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.36rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.2)", textAlign:"right", marginTop:"0.3rem" }}>UPDATES WHEN TRANSPORT FEE CHANGES</div>
                  </div>
                </div>

              </div>{/* end right */}

            </div>{/* end grid */}
            <div style={{ height:"2rem" }}/>
          </div>
        </main>
      </div>

      {modal && <ConfirmModal msg={modal.msg} onOk={modal.onOk} onCancel={()=>setModal(null)}/>}

      <style>{`
        textarea::placeholder,input::placeholder{color:rgba(240,236,227,0.2);}
        textarea,input{border-radius:0!important;-webkit-appearance:none;appearance:none;}
        ::-webkit-scrollbar{width:4px;height:4px;}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.08);}
        .bd-sidebar{display:flex;}
        @media(max-width:960px){.bd-sidebar{display:none!important;}.bd-menu{display:flex!important;}.bd-pname{display:none;}}
        @media(max-width:780px){
          .bd-two-col{grid-template-columns:1fr!important;}
        }
      `}</style>
    </div>
  );
}
