import { useState, useRef, useEffect } from "react";
import logoImg from "@/imports/image-2.png";

/* ══════════════════════════════════════════
   TYPES
══════════════════════════════════════════ */
type BookingStatus = "pending" | "under_review" | "confirmed" | "completed" | "cancelled" | "requires_changes";
type NavItem = { id: string; label: string; icon: React.ReactNode; section?: string };

/* ══════════════════════════════════════════
   MOCK DATA
══════════════════════════════════════════ */
const RECENT_BOOKINGS = [
  { ref: "PS-20260930-0001", client: "Rhona Gabiana",    event: "Debut",          date: "Aug 30", pkg: "4R Standee",               status: "pending"          as BookingStatus },
  { ref: "PS-20261015-0002", client: "Maricel Santos",   event: "Birthday",       date: "Oct 15", pkg: "Strip w/ Msg Magnet",      status: "confirmed"        as BookingStatus },
  { ref: "PS-20261120-0003", client: "Jessa Reyes",      event: "Wedding",        date: "Nov 20", pkg: "4R Magnet",                status: "requires_changes" as BookingStatus },
  { ref: "PS-20260901-0004", client: "Ben Dela Cruz",    event: "Graduation",     date: "Sep 01", pkg: "Strip Bookmark Standee",   status: "completed"        as BookingStatus },
  { ref: "PS-20261201-0005", client: "Ana Lim",          event: "Anniversary",    date: "Dec 01", pkg: "Strip w/ Msg Non-Magnet",  status: "under_review"     as BookingStatus },
  { ref: "PS-20261010-0006", client: "Carlo Perez",      event: "Corporate",      date: "Oct 10", pkg: "4R Standee",               status: "cancelled"        as BookingStatus },
  { ref: "PS-20261025-0007", client: "Trisha Mendoza",   event: "Debut",          date: "Oct 25", pkg: "4R Magnet",                status: "confirmed"        as BookingStatus },
  { ref: "PS-20261105-0008", client: "Mark & Charize",   event: "Wedding",        date: "Nov 05", pkg: "Strip w/ Msg Magnet",      status: "under_review"     as BookingStatus },
];

const UPCOMING_EVENTS = [
  { ref: "PS-20261015-0002", client: "Maricel Santos",  event: "Birthday",    date: "Oct 15", time: "4:00 PM – 7:00 PM", location: "Quezon City",      status: "confirmed"    as BookingStatus },
  { ref: "PS-20261025-0007", client: "Trisha Mendoza",  event: "Debut",       date: "Oct 25", time: "5:00 PM – 8:00 PM", location: "Valenzuela City",  status: "confirmed"    as BookingStatus },
  { ref: "PS-20261105-0008", client: "Mark & Charize",  event: "Wedding",     date: "Nov 05", time: "4:00 PM – 9:00 PM", location: "Pasig City",       status: "under_review" as BookingStatus },
  { ref: "PS-20261120-0003", client: "Jessa Reyes",     event: "Wedding",     date: "Nov 20", time: "5:00 PM – 8:00 PM", location: "Antipolo",         status: "requires_changes" as BookingStatus },
];

const MONTHLY_DATA = [
  { month: "Apr", bookings: 4 },
  { month: "May", bookings: 6 },
  { month: "Jun", bookings: 8 },
  { month: "Jul", bookings: 11 },
  { month: "Aug", bookings: 9 },
  { month: "Sep", bookings: 14 },
  { month: "Oct", bookings: 12 },
  { month: "Nov", bookings: 7 },
  { month: "Dec", bookings: 3 },
];

const STATS = [
  { label: "Total Bookings",    value: "74",     icon: "calendar",  delta: "+12 this month",      positive: true },
  { label: "Pending Requests",  value: "5",      icon: "clock",     delta: "2 new today",        positive: false },
  { label: "Upcoming Events",   value: "8",      icon: "star",      delta: "Next: Oct 15",       positive: true },
  { label: "Estimated Revenue", value: "₱42,500", icon: "currency", delta: "+₱8,500 vs last mo", positive: true },
];

const QUICK_ACTIONS = [
  { label: "NEW BOOKING",  icon: "plus",    color: "#f0ece3" },
  { label: "BLOCK DATE",   icon: "ban",     color: "rgba(255,90,70,0.85)" },
  { label: "ADD PACKAGE",  icon: "package", color: "rgba(100,180,255,0.85)" },
];

/* ══════════════════════════════════════════
   STATUS BADGE CONFIG
══════════════════════════════════════════ */
const STATUS_CFG: Record<BookingStatus, { label: string; color: string; bg: string; border: string }> = {
  pending:          { label: "Pending",          color: "rgba(255,200,80,0.9)",  bg: "rgba(255,200,80,0.08)",  border: "rgba(255,200,80,0.2)"  },
  under_review:     { label: "Under Review",     color: "rgba(100,180,255,0.9)", bg: "rgba(100,180,255,0.08)", border: "rgba(100,180,255,0.2)" },
  confirmed:        { label: "Confirmed",        color: "rgba(100,210,130,0.9)", bg: "rgba(100,210,130,0.08)", border: "rgba(100,210,130,0.2)" },
  completed:        { label: "Completed",        color: "rgba(240,236,227,0.6)", bg: "rgba(240,236,227,0.04)", border: "rgba(240,236,227,0.12)" },
  cancelled:        { label: "Cancelled",        color: "rgba(255,90,70,0.85)",  bg: "rgba(255,90,70,0.06)",   border: "rgba(255,90,70,0.18)"  },
  requires_changes: { label: "Requires Changes", color: "rgba(255,150,60,0.9)",  bg: "rgba(255,150,60,0.07)",  border: "rgba(255,150,60,0.2)"  },
};

function StatusBadge({ status }: { status: BookingStatus }) {
  const c = STATUS_CFG[status];
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:"0.35rem", padding:"0.22rem 0.55rem", border:`1px solid ${c.border}`, background:c.bg, whiteSpace:"nowrap" }}>
      <span style={{ width:5, height:5, borderRadius:"50%", background:c.color, flexShrink:0 }} />
      <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.08em", color:c.color }}>{c.label}</span>
    </span>
  );
}

/* ══════════════════════════════════════════
   ICONS
══════════════════════════════════════════ */
function Icon({ id, size = 16, color = "currentColor" }: { id: string; size?: number; color?: string }) {
  const s = { display:"block" as const };
  const p = { fill:"none", stroke:color, strokeWidth:1.5, width:size, height:size, viewBox:"0 0 24 24", style:s };
  switch (id) {
    case "dashboard":  return <svg {...p}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>;
    case "bookings":   return <svg {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10,9 9,9 8,9"/></svg>;
    case "calendar":   return <svg {...p}><rect x="3" y="4" width="18" height="18" rx="0"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
    case "packages":   return <svg {...p}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27,6.96 12,12.01 20.73,6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>;
    case "addons":     return <svg {...p}><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>;
    case "layouts":    return <svg {...p}><rect x="3" y="3" width="18" height="18"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>;
    case "samples":    return <svg {...p}><rect x="3" y="3" width="18" height="18" rx="0"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21,15 16,10 5,21"/></svg>;
    case "feedback":   return <svg {...p}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
    case "areas":      return <svg {...p}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>;
    case "blocked":    return <svg {...p}><circle cx="12" cy="12" r="9"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>;
    case "reports":    return <svg {...p}><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
    case "terms":      return <svg {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>;
    case "accounts":   return <svg {...p}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
    case "settings":   return <svg {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>;
    case "search":     return <svg {...p}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
    case "bell":       return <svg {...p}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>;
    case "chevron-r":  return <svg {...p}><polyline points="9,18 15,12 9,6"/></svg>;
    case "clock":      return <svg {...p}><circle cx="12" cy="12" r="9"/><polyline points="12,7 12,12 15,15"/></svg>;
    case "star":       return <svg {...p}><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/></svg>;
    case "check":      return <svg {...p}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22,4 12,14.01 9,11.01"/></svg>;
    case "currency":   return <svg {...p}><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>;
    case "plus":       return <svg {...p}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
    case "ban":        return <svg {...p}><circle cx="12" cy="12" r="9"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>;
    case "package":    return <svg {...p}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>;
    case "layout":     return <svg {...p}><rect x="3" y="3" width="18" height="18"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>;
    case "menu":       return <svg {...p}><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
    case "x":          return <svg {...p}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
    case "logout":     return <svg {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
    default:           return <svg {...p}><circle cx="12" cy="12" r="9"/></svg>;
  }
}

/* ══════════════════════════════════════════
   NAV ITEMS
══════════════════════════════════════════ */
const NAV_ITEMS: NavItem[] = [
  { id:"dashboard",  label:"Dashboard",         icon:<Icon id="dashboard"  size={15}/>, section:"Main" },
  { id:"bookings",   label:"Bookings",           icon:<Icon id="bookings"   size={15}/> },
  { id:"calendar",   label:"Calendar",           icon:<Icon id="calendar"   size={15}/> },
  { id:"packages",   label:"Packages",           icon:<Icon id="packages"   size={15}/>, section:"Services" },
  { id:"addons",     label:"Add-ons",            icon:<Icon id="addons"     size={15}/> },
  { id:"layouts",    label:"Layouts",            icon:<Icon id="layouts"    size={15}/> },
  { id:"samples",    label:"Sample Outputs",     icon:<Icon id="samples"    size={15}/> },
  { id:"feedback",   label:"Feedback",           icon:<Icon id="feedback"   size={15}/>, section:"Operations" },
  { id:"areas",      label:"Service Areas",      icon:<Icon id="areas"      size={15}/> },
  { id:"blocked",    label:"Blocked Schedules",  icon:<Icon id="blocked"    size={15}/> },
  { id:"reports",    label:"Reports",            icon:<Icon id="reports"    size={15}/> },
  { id:"terms",      label:"Terms & Conditions", icon:<Icon id="terms"      size={15}/>, section:"Administration" },
  { id:"accounts",   label:"Admin Accounts",     icon:<Icon id="accounts"   size={15}/> },
  { id:"settings",   label:"Settings",           icon:<Icon id="settings"   size={15}/> },
];

/* ══════════════════════════════════════════
   BAR CHART
══════════════════════════════════════════ */
function BookingsChart() {
  const maxVal = Math.max(...MONTHLY_DATA.map(d => d.bookings));
  const chartH = 80;
  const barW = 22;
  const gap = 8;
  const totalW = MONTHLY_DATA.length * (barW + gap) - gap;
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div style={{ position:"relative" }}>
      <svg width="100%" viewBox={`0 0 ${totalW + 8} ${chartH + 28}`} style={{ display:"block", overflow:"visible" }}>
        {/* baseline */}
        <line x1="0" y1={chartH} x2={totalW + 8} y2={chartH} stroke="rgba(255,255,255,0.06)" strokeWidth="1"/>
        {/* gridlines */}
        {[0.25, 0.5, 0.75].map(pct => (
          <line key={pct} x1="0" y1={chartH - chartH * pct} x2={totalW + 8} y2={chartH - chartH * pct}
            stroke="rgba(255,255,255,0.04)" strokeWidth="1" strokeDasharray="3 3"/>
        ))}

        {MONTHLY_DATA.map((d, i) => {
          const x = i * (barW + gap) + 4;
          const barH = (d.bookings / maxVal) * chartH;
          const y = chartH - barH;
          const isHov = hovered === i;
          const isCurrent = d.month === "Sep";

          return (
            <g key={d.month}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              style={{ cursor:"default" }}>
              {/* bar bg */}
              <rect x={x} y={0} width={barW} height={chartH} fill="rgba(255,255,255,0.015)" rx={0}/>
              {/* bar fill */}
              <rect x={x} y={y} width={barW} height={barH}
                fill={isCurrent ? "rgba(240,236,227,0.75)" : isHov ? "rgba(240,236,227,0.25)" : "rgba(240,236,227,0.12)"}
                rx={0}
                style={{ transition:"fill 0.15s" }}/>
              {/* month label */}
              <text x={x + barW / 2} y={chartH + 14}
                textAnchor="middle"
                fill={isCurrent ? "rgba(240,236,227,0.6)" : "rgba(240,236,227,0.25)"}
                fontSize="7"
                fontFamily="Space Mono, monospace"
                letterSpacing="0.5">
                {d.month.toUpperCase()}
              </text>
              {/* tooltip on hover */}
              {isHov && (
                <g>
                  <rect x={x + barW / 2 - 14} y={y - 22} width={28} height={16} fill="#1e2026" stroke="rgba(255,255,255,0.1)" strokeWidth="1" rx={0}/>
                  <text x={x + barW / 2} y={y - 10} textAnchor="middle" fill="rgba(240,236,227,0.8)" fontSize="8" fontFamily="Space Mono, monospace">{d.bookings}</text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ══════════════════════════════════════════
   STAT CARD
══════════════════════════════════════════ */
function StatCard({ stat, index }: { stat: typeof STATS[0]; index: number }) {
  return (
    <div style={{
      background:"#1e2026",
      border:"1px solid rgba(255,255,255,0.07)",
      padding:"1.25rem 1.25rem 1rem",
      display:"flex",
      flexDirection:"column",
      gap:"0.6rem",
      position:"relative",
      overflow:"hidden",
      animation:`ad-fadein 0.35s ease-out ${index * 0.05}s both`,
      transition:"border-color 0.15s, background 0.15s",
      cursor:"default",
    }}
      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor="rgba(255,255,255,0.15)"; (e.currentTarget as HTMLDivElement).style.background="#21232a"; }}
      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor="rgba(255,255,255,0.07)"; (e.currentTarget as HTMLDivElement).style.background="#1e2026"; }}
    >
      {/* decorative ghost number */}
      <div style={{ position:"absolute", top:-8, right:6, fontFamily:"'Anton',sans-serif", fontSize:"4rem", color:"rgba(255,255,255,0.025)", lineHeight:1, pointerEvents:"none", userSelect:"none" }}>
        {String(index + 1)}
      </div>

      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.14em", color:"rgba(240,236,227,0.35)" }}>
          {stat.label.toUpperCase()}
        </span>
        <div style={{ color:"rgba(240,236,227,0.2)" }}>
          <Icon id={stat.icon} size={14}/>
        </div>
      </div>

      <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(1.5rem,2.5vw,2rem)", letterSpacing:"0.04em", lineHeight:1, color:"#f0ece3" }}>
        {stat.value}
      </div>

      <div style={{ display:"flex", alignItems:"center", gap:"0.35rem" }}>
        <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke={stat.positive ? "rgba(100,210,130,0.7)" : "rgba(255,150,60,0.7)"} strokeWidth="1.5">
          {stat.positive ? <polyline points="1,7 4.5,2 8,7"/> : <polyline points="1,2 4.5,7 8,2"/>}
        </svg>
        <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.72rem", color:"rgba(240,236,227,0.3)" }}>
          {stat.delta}
        </span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════ */
export default function AdminDashboardPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [activeNav, setActiveNav] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [tableFilter, setTableFilter] = useState<BookingStatus | "all">("all");
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  /* close dropdowns on outside click */
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "GOOD MORNING" : hour < 17 ? "GOOD AFTERNOON" : "GOOD EVENING";

  const filteredBookings = RECENT_BOOKINGS.filter(b => tableFilter === "all" || b.status === tableFilter);

  const SIDEBAR_W = 220;
  const TOPBAR_H = 58;

  /* ── SIDEBAR ── */
  const Sidebar = (
    <aside style={{
      width: SIDEBAR_W,
      background:"#13151a",
      borderRight:"1px solid rgba(255,255,255,0.06)",
      display:"flex",
      flexDirection:"column",
      height:"100%",
      overflow:"hidden",
      flexShrink:0,
    }}>
      {/* logo */}
      <div style={{ padding:"1.25rem 1.25rem 1rem", borderBottom:"1px solid rgba(255,255,255,0.05)", display:"flex", alignItems:"center", gap:"0.65rem" }}>
        <div style={{ width:32, height:32, border:"1px solid rgba(255,255,255,0.1)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, background:"rgba(255,255,255,0.02)" }}>
          <img src={logoImg} alt="PS" style={{ width:24, height:24, objectFit:"contain" }}/>
        </div>
        <div>
          <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.12em", color:"rgba(240,236,227,0.8)", lineHeight:1.1 }}>PERFECT SHOTS</div>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.25)" }}>ADMIN PANEL</div>
        </div>
      </div>

      {/* nav */}
      <nav style={{ flex:1, overflowY:"auto", padding:"0.75rem 0", scrollbarWidth:"none" }}>
        {NAV_ITEMS.map((item) => {
          const active = activeNav === item.id;
          const showSection = item.section;
          return (
            <div key={item.id}>
              {showSection && (
                <div style={{ padding:"0.75rem 1.25rem 0.35rem", fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.16em", color:"rgba(240,236,227,0.2)" }}>
                  {showSection.toUpperCase()}
                </div>
              )}
              <button
                onClick={() => { setActiveNav(item.id); setSidebarOpen(false); onNavigate(`admin-${item.id}`); }}
                style={{
                  width:"100%",
                  display:"flex",
                  alignItems:"center",
                  gap:"0.65rem",
                  padding:"0.58rem 1.25rem",
                  background: active ? "rgba(240,236,227,0.07)" : "transparent",
                  border:"none",
                  borderLeft: active ? "2px solid rgba(240,236,227,0.5)" : "2px solid transparent",
                  color: active ? "rgba(240,236,227,0.9)" : "rgba(240,236,227,0.38)",
                  cursor:"pointer",
                  textAlign:"left",
                  transition:"all 0.15s",
                }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background="rgba(255,255,255,0.03)"; e.currentTarget.style.color="rgba(240,236,227,0.65)"; } }}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background="transparent"; e.currentTarget.style.color="rgba(240,236,227,0.38)"; } }}
              >
                <span style={{ flexShrink:0, opacity: active ? 1 : 0.6 }}>{item.icon}</span>
                <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", fontWeight:500 }}>{item.label}</span>
                {item.id === "bookings" && (
                  <span style={{ marginLeft:"auto", background:"rgba(255,200,80,0.12)", border:"1px solid rgba(255,200,80,0.2)", color:"rgba(255,200,80,0.85)", fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.06em", padding:"0.1rem 0.35rem" }}>5</span>
                )}
                {item.id === "feedback" && (
                  <span style={{ marginLeft:"auto", background:"rgba(100,180,255,0.1)", border:"1px solid rgba(100,180,255,0.18)", color:"rgba(100,180,255,0.8)", fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.06em", padding:"0.1rem 0.35rem" }}>3</span>
                )}
              </button>
            </div>
          );
        })}
      </nav>

      {/* logout */}
      <div style={{ padding:"0.75rem 1.25rem", borderTop:"1px solid rgba(255,255,255,0.05)" }}>
        <button
          onClick={() => onNavigate("admin")}
          style={{ width:"100%", display:"flex", alignItems:"center", gap:"0.65rem", padding:"0.55rem 0", background:"none", border:"none", color:"rgba(240,236,227,0.28)", cursor:"pointer", transition:"color 0.15s" }}
          onMouseEnter={e => { e.currentTarget.style.color="rgba(255,90,70,0.7)"; }}
          onMouseLeave={e => { e.currentTarget.style.color="rgba(240,236,227,0.28)"; }}
        >
          <Icon id="logout" size={14}/>
          <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem" }}>Sign Out</span>
        </button>
      </div>
    </aside>
  );

  return (
    <div style={{ display:"flex", height:"100vh", background:"#16181c", color:"#f0ece3", overflow:"hidden", fontFamily:"'DM Sans',sans-serif" }}>

      {/* ── SIDEBAR DESKTOP ── */}
      <div className="ad-sidebar-desktop" style={{ height:"100vh", display:"flex", flexDirection:"column" }}>
        {Sidebar}
      </div>

      {/* ── SIDEBAR MOBILE OVERLAY ── */}
      {sidebarOpen && (
        <div style={{ position:"fixed", inset:0, zIndex:300, display:"flex" }}>
          <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.6)", backdropFilter:"blur(4px)" }} onClick={() => setSidebarOpen(false)}/>
          <div style={{ position:"relative", zIndex:1, width:SIDEBAR_W, height:"100%", display:"flex", flexDirection:"column" }}>
            {Sidebar}
          </div>
        </div>
      )}

      {/* ── RIGHT COLUMN ── */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", minWidth:0, overflow:"hidden" }}>

        {/* ── TOPBAR ── */}
        <header style={{
          height:TOPBAR_H,
          background:"#1a1c21",
          borderBottom:"1px solid rgba(255,255,255,0.06)",
          display:"flex",
          alignItems:"center",
          padding:"0 1.5rem",
          gap:"1rem",
          flexShrink:0,
          zIndex:50,
        }}>
          {/* mobile sidebar toggle */}
          <button className="ad-menu-btn" onClick={() => setSidebarOpen(true)} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.5)", cursor:"pointer", padding:4, display:"none" }}>
            <Icon id="menu" size={18}/>
          </button>

          {/* breadcrumb */}
          <div className="ad-breadcrumb" style={{ display:"flex", alignItems:"center", gap:"0.4rem", marginRight:"0.5rem" }}>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.25)" }}>ADMIN</span>
            <Icon id="chevron-r" size={10} color="rgba(255,255,255,0.15)"/>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.55)" }}>
              {NAV_ITEMS.find(n => n.id === activeNav)?.label.toUpperCase()}
            </span>
          </div>

          {/* search */}
          <div style={{ flex:1, maxWidth:360, position:"relative" }}>
            <div style={{ position:"absolute", left:"0.75rem", top:"50%", transform:"translateY(-50%)", color:"rgba(255,255,255,0.22)", pointerEvents:"none" }}>
              <Icon id="search" size={13}/>
            </div>
            <input
              type="text"
              placeholder="Search bookings, clients, references..."
              value={searchVal}
              onChange={e => setSearchVal(e.target.value)}
              style={{ width:"100%", height:34, background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", color:"#f0ece3", fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", padding:"0 1rem 0 2.25rem", outline:"none", boxSizing:"border-box", borderRadius:0, transition:"border-color 0.15s" }}
              onFocus={e => { e.target.style.borderColor="rgba(255,255,255,0.22)"; }}
              onBlur={e => { e.target.style.borderColor="rgba(255,255,255,0.08)"; }}
            />
          </div>

          <div style={{ flex:1 }}/>

          {/* notifications */}
          <div style={{ position:"relative" }} ref={notifRef}>
            <button
              onClick={() => { setNotifOpen(o => !o); setProfileOpen(false); }}
              style={{ position:"relative", background:"none", border:"1px solid rgba(255,255,255,0.08)", width:34, height:34, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"rgba(255,255,255,0.5)", transition:"border-color 0.15s, color 0.15s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.2)"; e.currentTarget.style.color="rgba(255,255,255,0.85)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.08)"; e.currentTarget.style.color="rgba(255,255,255,0.5)"; }}
            >
              <Icon id="bell" size={14}/>
              <span style={{ position:"absolute", top:6, right:6, width:6, height:6, borderRadius:"50%", background:"rgba(255,200,80,0.9)", border:"1.5px solid #1a1c21" }}/>
            </button>

            {notifOpen && (
              <div style={{ position:"absolute", top:"calc(100% + 6px)", right:0, width:300, background:"#1e2026", border:"1px solid rgba(255,255,255,0.1)", boxShadow:"0 16px 40px rgba(0,0,0,0.5)", zIndex:200, animation:"ad-fadein 0.2s ease-out" }}>
                <div style={{ padding:"0.85rem 1rem", borderBottom:"1px solid rgba(255,255,255,0.07)", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                  <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.78rem", letterSpacing:"0.12em" }}>NOTIFICATIONS</span>
                  <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.4rem", color:"rgba(255,200,80,0.8)", background:"rgba(255,200,80,0.08)", border:"1px solid rgba(255,200,80,0.18)", padding:"0.1rem 0.4rem" }}>3 NEW</span>
                </div>
                {[
                  { msg:"New booking from Rhona Gabiana", time:"2 mins ago", dot:"rgba(255,200,80,0.8)" },
                  { msg:"Requires changes: Jessa Reyes", time:"1 hr ago", dot:"rgba(255,150,60,0.8)" },
                  { msg:"Feedback received from Bea L.", time:"3 hrs ago", dot:"rgba(100,180,255,0.8)" },
                ].map((n, i) => (
                  <div key={i} style={{ padding:"0.75rem 1rem", borderBottom:"1px solid rgba(255,255,255,0.04)", display:"flex", gap:"0.6rem", alignItems:"flex-start", cursor:"pointer", transition:"background 0.15s" }}
                    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background="rgba(255,255,255,0.03)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background="transparent"; }}>
                    <span style={{ width:7, height:7, borderRadius:"50%", background:n.dot, flexShrink:0, marginTop:4 }}/>
                    <div>
                      <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", color:"rgba(240,236,227,0.7)", margin:0, lineHeight:1.45 }}>{n.msg}</p>
                      <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.4rem", color:"rgba(240,236,227,0.25)", margin:"0.25rem 0 0", letterSpacing:"0.08em" }}>{n.time.toUpperCase()}</p>
                    </div>
                  </div>
                ))}
                <div style={{ padding:"0.6rem 1rem" }}>
                  <button style={{ background:"none", border:"none", fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.28)", cursor:"pointer", padding:0 }}>VIEW ALL NOTIFICATIONS</button>
                </div>
              </div>
            )}
          </div>

          {/* profile */}
          <div style={{ position:"relative" }} ref={profileRef}>
            <button
              onClick={() => { setProfileOpen(o => !o); setNotifOpen(false); }}
              style={{ display:"flex", alignItems:"center", gap:"0.6rem", background:"none", border:"1px solid rgba(255,255,255,0.08)", padding:"0.35rem 0.75rem 0.35rem 0.4rem", cursor:"pointer", transition:"border-color 0.15s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.2)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.08)"; }}
            >
              <div style={{ width:26, height:26, background:"rgba(240,236,227,0.12)", border:"1px solid rgba(240,236,227,0.15)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <span style={{ fontFamily:"'Anton',sans-serif", fontSize:"0.7rem", color:"rgba(240,236,227,0.75)", letterSpacing:"0.04em" }}>A</span>
              </div>
              <div className="ad-profile-text">
                <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", color:"rgba(240,236,227,0.75)", fontWeight:500, lineHeight:1.1, whiteSpace:"nowrap" }}>Admin</div>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.08em", color:"rgba(240,236,227,0.28)", whiteSpace:"nowrap" }}>SUPERADMIN</div>
              </div>
              <Icon id="chevron-r" size={10} color="rgba(255,255,255,0.25)"/>
            </button>

            {profileOpen && (
              <div style={{ position:"absolute", top:"calc(100% + 6px)", right:0, width:200, background:"#1e2026", border:"1px solid rgba(255,255,255,0.1)", boxShadow:"0 16px 40px rgba(0,0,0,0.5)", zIndex:200, animation:"ad-fadein 0.2s ease-out" }}>
                <div style={{ padding:"0.85rem 1rem", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
                  <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", color:"rgba(240,236,227,0.8)", fontWeight:600 }}>Admin</div>
                  <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.4rem", color:"rgba(240,236,227,0.3)", letterSpacing:"0.08em" }}>admin@perfectshots.ph</div>
                </div>
                {["Profile Settings","Change Password"].map(l => (
                  <button key={l} style={{ width:"100%", display:"block", padding:"0.6rem 1rem", background:"none", border:"none", fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(240,236,227,0.5)", cursor:"pointer", textAlign:"left", transition:"all 0.15s", borderBottom:"1px solid rgba(255,255,255,0.04)" }}
                    onMouseEnter={e => { e.currentTarget.style.background="rgba(255,255,255,0.03)"; e.currentTarget.style.color="rgba(240,236,227,0.85)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background="transparent"; e.currentTarget.style.color="rgba(240,236,227,0.5)"; }}>
                    {l}
                  </button>
                ))}
                <button onClick={() => onNavigate("admin")} style={{ width:"100%", display:"block", padding:"0.6rem 1rem", background:"none", border:"none", fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(255,90,70,0.65)", cursor:"pointer", textAlign:"left", transition:"all 0.15s" }}
                  onMouseEnter={e => { e.currentTarget.style.color="rgba(255,90,70,0.9)"; }}
                  onMouseLeave={e => { e.currentTarget.style.color="rgba(255,90,70,0.65)"; }}>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </header>

        {/* ── MAIN CONTENT ── */}
        <main style={{ flex:1, overflowY:"auto", padding:"2rem 1.75rem", scrollbarWidth:"thin", scrollbarColor:"rgba(255,255,255,0.1) transparent" }}>

          {/* ── GREETING ── */}
          <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:"1.75rem", gap:"1rem", flexWrap:"wrap" }}>
            <div>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.18em", color:"rgba(240,236,227,0.28)", marginBottom:"0.4rem" }}>
                SEPTEMBER 10, 2026 · ADMIN DASHBOARD
              </div>
              <h1 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(1.6rem,3vw,2.4rem)", letterSpacing:"0.06em", margin:0, lineHeight:1 }}>
                {greeting}, ADMIN.
              </h1>
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(240,236,227,0.38)", margin:"0.65rem 0 0" }}>
                Here&apos;s what&apos;s happening with your photobooth business today.
              </p>
            </div>
            {/* Quick actions */}
            <div style={{ display:"flex", gap:"0.5rem", flexWrap:"wrap" }}>
              {QUICK_ACTIONS.map(qa => (
                <button
                  key={qa.label}
                  onClick={() => {
                    if (qa.label === "NEW BOOKING") onNavigate("booking");
                    if (qa.label === "BLOCK DATE") onNavigate("admin-blocked");
                    if (qa.label === "ADD PACKAGE") onNavigate("admin-packages");
                  }}
                  style={{
                    display:"flex", alignItems:"center", gap:"0.45rem",
                    padding:"0.5rem 0.9rem",
                    background:"rgba(255,255,255,0.04)",
                    border:`1px solid rgba(255,255,255,0.09)`,
                    color:qa.color,
                    fontFamily:"'Barlow Condensed',sans-serif",
                    fontWeight:700,
                    fontSize:"0.72rem",
                    letterSpacing:"0.14em",
                    cursor:"pointer",
                    transition:"all 0.15s",
                    borderRadius:0,
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background="rgba(255,255,255,0.08)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.18)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.09)"; }}
                >
                  <span style={{ opacity:0.8 }}><Icon id={qa.icon} size={12} color={qa.color}/></span>
                  {qa.label}
                </button>
              ))}
            </div>
          </div>

          {/* ── STAT CARDS ── */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"1px", background:"rgba(255,255,255,0.05)", marginBottom:"1.75rem" }} className="ad-stat-grid">
            {STATS.map((s, i) => <StatCard key={s.label} stat={s} index={i}/>)}
          </div>

          {/* ── MAIN GRID: table + sidebar ── */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 320px", gap:"1.25rem", marginBottom:"1.25rem" }} className="ad-main-grid">

            {/* ── RECENT BOOKINGS ── */}
            <div style={{ background:"#1e2026", border:"1px solid rgba(255,255,255,0.07)" }}>
              <div style={{ padding:"1rem 1.25rem", borderBottom:"1px solid rgba(255,255,255,0.06)", display:"flex", alignItems:"center", justifyContent:"space-between", gap:"0.75rem", flexWrap:"wrap" }}>
                <div>
                  <h2 style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.88rem", letterSpacing:"0.14em", margin:0 }}>RECENT BOOKINGS</h2>
                  <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.28)", margin:"0.2rem 0 0" }}>LAST 30 DAYS</p>
                </div>
                {/* filter pills */}
                <div style={{ display:"flex", gap:"0.35rem", flexWrap:"wrap" }}>
                  {(["all", "pending", "under_review", "confirmed", "requires_changes"] as const).map(f => {
                    const active = tableFilter === f;
                    return (
                      <button key={f} onClick={() => setTableFilter(f)}
                        style={{ background: active ? "rgba(255,255,255,0.1)" : "transparent", border:`1px solid ${active ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.07)"}`, color: active ? "rgba(240,236,227,0.85)" : "rgba(240,236,227,0.3)", fontFamily:"'Space Mono',monospace", fontSize:"0.4rem", letterSpacing:"0.1em", padding:"0.22rem 0.55rem", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}>
                        {f === "all" ? "ALL" : STATUS_CFG[f].label.toUpperCase()}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* table */}
              <div style={{ overflowX:"auto" }}>
                <table style={{ width:"100%", borderCollapse:"collapse" }}>
                  <thead>
                    <tr style={{ borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                      {["Reference","Client","Event","Date","Package","Status"].map(h => (
                        <th key={h} style={{ padding:"0.65rem 1rem", textAlign:"left", fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.12em", color:"rgba(240,236,227,0.3)", fontWeight:"normal", whiteSpace:"nowrap" }}>
                          {h.toUpperCase()}
                        </th>
                      ))}
                      <th style={{ padding:"0.65rem 1rem", width:40 }}/>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((b, i) => (
                      <tr key={b.ref}
                        onClick={() => onNavigate("admin-booking-detail")}
                        style={{ borderBottom:"1px solid rgba(255,255,255,0.04)", transition:"background 0.12s", cursor:"pointer", animation:`ad-fadein 0.3s ease-out ${i * 0.04}s both` }}
                        onMouseEnter={e => { (e.currentTarget as HTMLTableRowElement).style.background="rgba(255,255,255,0.025)"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLTableRowElement).style.background="transparent"; }}>
                        <td style={{ padding:"0.75rem 1rem", fontFamily:"'Space Mono',monospace", fontSize:"0.52rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.55)", whiteSpace:"nowrap" }}>{b.ref}</td>
                        <td style={{ padding:"0.75rem 1rem", fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", color:"rgba(240,236,227,0.8)", whiteSpace:"nowrap", fontWeight:500 }}>{b.client}</td>
                        <td style={{ padding:"0.75rem 1rem", fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(240,236,227,0.5)", whiteSpace:"nowrap" }}>{b.event}</td>
                        <td style={{ padding:"0.75rem 1rem", fontFamily:"'Space Mono',monospace", fontSize:"0.52rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.45)", whiteSpace:"nowrap" }}>{b.date}</td>
                        <td style={{ padding:"0.75rem 1rem", fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", color:"rgba(240,236,227,0.45)", whiteSpace:"nowrap" }}>{b.pkg}</td>
                        <td style={{ padding:"0.75rem 1rem", whiteSpace:"nowrap" }}><StatusBadge status={b.status}/></td>
                        <td style={{ padding:"0.75rem 0.75rem", textAlign:"center" }}>
                          <button style={{ background:"none", border:"none", color:"rgba(255,255,255,0.2)", cursor:"pointer", padding:4, display:"flex", alignItems:"center", transition:"color 0.15s" }}
                            onMouseEnter={e => { e.currentTarget.style.color="rgba(255,255,255,0.7)"; }}
                            onMouseLeave={e => { e.currentTarget.style.color="rgba(255,255,255,0.2)"; }}>
                            <Icon id="chevron-r" size={13}/>
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredBookings.length === 0 && (
                      <tr><td colSpan={7} style={{ padding:"2.5rem", textAlign:"center", fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.12em", color:"rgba(240,236,227,0.2)" }}>NO BOOKINGS MATCH THIS FILTER</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div style={{ padding:"0.75rem 1rem", borderTop:"1px solid rgba(255,255,255,0.05)", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.25)" }}>
                  SHOWING {filteredBookings.length} OF {RECENT_BOOKINGS.length} BOOKINGS
                </span>
                <button style={{ background:"none", border:"none", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.72rem", letterSpacing:"0.12em", color:"rgba(240,236,227,0.35)", cursor:"pointer", display:"flex", alignItems:"center", gap:"0.35rem", transition:"color 0.15s" }}
                  onMouseEnter={e => { e.currentTarget.style.color="rgba(240,236,227,0.75)"; }}
                  onMouseLeave={e => { e.currentTarget.style.color="rgba(240,236,227,0.35)"; }}>
                  VIEW ALL <Icon id="chevron-r" size={11}/>
                </button>
              </div>
            </div>

            {/* ── RIGHT COLUMN ── */}
            <div style={{ display:"flex", flexDirection:"column", gap:"1.25rem" }}>

              {/* chart */}
              <div style={{ background:"#1e2026", border:"1px solid rgba(255,255,255,0.07)", padding:"1rem 1.25rem 0.75rem" }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1rem" }}>
                  <div>
                    <h3 style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.82rem", letterSpacing:"0.14em", margin:0 }}>BOOKINGS / MONTH</h3>
                    <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.4rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.28)", margin:"0.2rem 0 0" }}>2026 OVERVIEW</p>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.4rem", letterSpacing:"0.04em", lineHeight:1 }}>74</div>
                    <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.28)", marginTop:"0.15rem" }}>TOTAL YTD</div>
                  </div>
                </div>
                <BookingsChart/>
              </div>

              {/* status breakdown */}
              <div style={{ background:"#1e2026", border:"1px solid rgba(255,255,255,0.07)", padding:"1rem 1.25rem" }}>
                <h3 style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.82rem", letterSpacing:"0.14em", margin:"0 0 0.85rem" }}>STATUS OVERVIEW</h3>
                {(["pending","under_review","confirmed","requires_changes","completed","cancelled"] as BookingStatus[]).map(s => {
                  const cfg = STATUS_CFG[s];
                  const count = RECENT_BOOKINGS.filter(b => b.status === s).length;
                  const pct = Math.round((count / RECENT_BOOKINGS.length) * 100);
                  return (
                    <div key={s} style={{ marginBottom:"0.65rem" }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"0.28rem" }}>
                        <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.75rem", color:cfg.color }}>{cfg.label}</span>
                        <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.08em", color:"rgba(240,236,227,0.35)" }}>{count}</span>
                      </div>
                      <div style={{ height:3, background:"rgba(255,255,255,0.05)", position:"relative", overflow:"hidden" }}>
                        <div style={{ position:"absolute", left:0, top:0, height:"100%", width:`${pct}%`, background:cfg.color, opacity:0.7, transition:"width 0.6s ease" }}/>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ── UPCOMING EVENTS ── */}
          <div style={{ background:"#1e2026", border:"1px solid rgba(255,255,255,0.07)", marginBottom:"2rem" }}>
            <div style={{ padding:"1rem 1.25rem", borderBottom:"1px solid rgba(255,255,255,0.06)", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
              <div>
                <h2 style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.88rem", letterSpacing:"0.14em", margin:0 }}>UPCOMING EVENTS</h2>
                <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.28)", margin:"0.2rem 0 0" }}>NEXT 60 DAYS · {UPCOMING_EVENTS.length} EVENTS</p>
              </div>
              <button style={{ background:"none", border:"none", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.72rem", letterSpacing:"0.12em", color:"rgba(240,236,227,0.3)", cursor:"pointer", display:"flex", alignItems:"center", gap:"0.35rem", transition:"color 0.15s" }}
                onMouseEnter={e => { e.currentTarget.style.color="rgba(240,236,227,0.7)"; }}
                onMouseLeave={e => { e.currentTarget.style.color="rgba(240,236,227,0.3)"; }}>
                VIEW CALENDAR <Icon id="chevron-r" size={11}/>
              </button>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"1px", background:"rgba(255,255,255,0.05)" }} className="ad-event-grid">
              {UPCOMING_EVENTS.map((ev, i) => (
                <div key={ev.ref} style={{ background:"#1e2026", padding:"1.1rem 1.1rem 1rem", cursor:"pointer", transition:"background 0.15s", animation:`ad-fadein 0.3s ease-out ${i * 0.07}s both` }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background="#21232a"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background="#1e2026"; }}>
                  {/* date pill */}
                  <div style={{ display:"inline-flex", alignItems:"center", gap:"0.35rem", padding:"0.2rem 0.55rem", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.07)", marginBottom:"0.75rem" }}>
                    <Icon id="calendar" size={9} color="rgba(240,236,227,0.35)"/>
                    <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.45)" }}>{ev.date.toUpperCase()}</span>
                  </div>

                  <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.95rem", letterSpacing:"0.04em", color:"rgba(240,236,227,0.85)", marginBottom:"0.15rem" }}>{ev.client}</div>
                  <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", color:"rgba(240,236,227,0.4)", marginBottom:"0.6rem" }}>{ev.event}</div>

                  <div style={{ display:"flex", flexDirection:"column", gap:"0.2rem", marginBottom:"0.75rem" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:"0.35rem" }}>
                      <Icon id="clock" size={10} color="rgba(240,236,227,0.2)"/>
                      <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.4rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.3)" }}>{ev.time}</span>
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:"0.35rem" }}>
                      <Icon id="areas" size={10} color="rgba(240,236,227,0.2)"/>
                      <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.4rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.3)" }}>{ev.location.toUpperCase()}</span>
                    </div>
                  </div>

                  <StatusBadge status={ev.status}/>
                </div>
              ))}
            </div>
          </div>

          {/* page end padding */}
          <div style={{ height:"1rem" }}/>
        </main>
      </div>

      <style>{`
        input::placeholder { color: rgba(240,236,227,0.2); }
        input { border-radius: 0 !important; -webkit-appearance: none; appearance: none; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
        @keyframes ad-fadein { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }

        .ad-sidebar-desktop { display: flex; }
        @media (max-width: 900px) {
          .ad-sidebar-desktop { display: none !important; }
          .ad-menu-btn { display: flex !important; }
          .ad-breadcrumb { display: none !important; }
          .ad-profile-text { display: none !important; }
          .ad-stat-grid { grid-template-columns: repeat(2,1fr) !important; }
          .ad-main-grid { grid-template-columns: 1fr !important; }
          .ad-event-grid { grid-template-columns: repeat(2,1fr) !important; }
        }
        @media (max-width: 560px) {
          .ad-stat-grid { grid-template-columns: 1fr 1fr !important; }
          .ad-event-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
