import { useState, useMemo } from "react";
import logoImg from "@/imports/image-2.png";

/* ══════════════════════════════════════════
   TYPES
══════════════════════════════════════════ */
type BookingStatus = "pending" | "under_review" | "confirmed" | "completed" | "cancelled" | "requires_changes" | "no_show";
type NavItem = { id: string; label: string; icon: React.ReactNode; section?: string };

interface Booking {
  id: string;
  ref: string;
  client: string;
  event: string;
  eventType: string;
  date: string;
  dateSort: string; // YYYY-MM-DD for sorting
  time: string;
  pkg: string;
  transport: "FREE" | "PAID";
  transportFee: number;
  status: BookingStatus;
  submittedAt: string;
}

/* ══════════════════════════════════════════
   MOCK DATA — 25 bookings
══════════════════════════════════════════ */
const ALL_BOOKINGS: Booking[] = [
  { id:"1",  ref:"PS-20260930-0001", client:"Rhona Gabiana",      event:"Rhona's Debut",          eventType:"Debut",        date:"Aug 30, 2026", dateSort:"2026-08-30", time:"5:30 PM – 7:30 PM", pkg:"4R Standee",               transport:"FREE", transportFee:0,   status:"under_review",     submittedAt:"Aug 25" },
  { id:"2",  ref:"PS-20261015-0002", client:"Maricel Santos",     event:"Maricel's Birthday",      eventType:"Birthday",     date:"Oct 15, 2026", dateSort:"2026-10-15", time:"4:00 PM – 7:00 PM", pkg:"Strip w/ Msg Magnet",      transport:"FREE", transportFee:0,   status:"confirmed",        submittedAt:"Sep 20" },
  { id:"3",  ref:"PS-20261120-0003", client:"Jessa Reyes",        event:"Jessa's Wedding",         eventType:"Wedding",      date:"Nov 20, 2026", dateSort:"2026-11-20", time:"5:00 PM – 8:00 PM", pkg:"4R Magnet",                transport:"PAID", transportFee:300, status:"requires_changes", submittedAt:"Oct 5"  },
  { id:"4",  ref:"PS-20260901-0004", client:"Ben Dela Cruz",      event:"Ben's Graduation",        eventType:"Graduation",   date:"Sep 01, 2026", dateSort:"2026-09-01", time:"2:00 PM – 4:00 PM", pkg:"Strip Bookmark Standee",   transport:"FREE", transportFee:0,   status:"completed",        submittedAt:"Jul 10" },
  { id:"5",  ref:"PS-20261201-0005", client:"Ana Lim",            event:"Ana's Anniversary",       eventType:"Anniversary",  date:"Dec 01, 2026", dateSort:"2026-12-01", time:"6:00 PM – 9:00 PM", pkg:"Strip w/ Msg Non-Magnet",  transport:"FREE", transportFee:0,   status:"pending",          submittedAt:"Nov 10" },
  { id:"6",  ref:"PS-20261010-0006", client:"Carlo Perez",        event:"Carlo's Corp. Event",     eventType:"Corporate",    date:"Oct 10, 2026", dateSort:"2026-10-10", time:"8:00 AM – 12:00 PM",pkg:"4R Standee",               transport:"FREE", transportFee:0,   status:"cancelled",        submittedAt:"Sep 5"  },
  { id:"7",  ref:"PS-20261025-0007", client:"Trisha Mendoza",     event:"Trisha's Debut",          eventType:"Debut",        date:"Oct 25, 2026", dateSort:"2026-10-25", time:"5:00 PM – 8:00 PM", pkg:"4R Magnet",                transport:"FREE", transportFee:0,   status:"confirmed",        submittedAt:"Oct 1"  },
  { id:"8",  ref:"PS-20261105-0008", client:"Mark & Charize",     event:"Mark & Charize's Wedding",eventType:"Wedding",      date:"Nov 05, 2026", dateSort:"2026-11-05", time:"4:00 PM – 9:00 PM", pkg:"Strip w/ Msg Magnet",      transport:"FREE", transportFee:0,   status:"under_review",     submittedAt:"Oct 15" },
  { id:"9",  ref:"PS-20260915-0009", client:"Bea Lacuata",        event:"Bea's Graduation",        eventType:"Graduation",   date:"Sep 15, 2026", dateSort:"2026-09-15", time:"2:00 PM – 5:00 PM", pkg:"Strip Bookmark Magnet",    transport:"FREE", transportFee:0,   status:"completed",        submittedAt:"Aug 20" },
  { id:"10", ref:"PS-20261130-0010", client:"Donna Castillo",     event:"Donna's Baby Shower",     eventType:"Baby Shower",  date:"Nov 30, 2026", dateSort:"2026-11-30", time:"1:00 PM – 4:00 PM", pkg:"4R Standee",               transport:"FREE", transportFee:0,   status:"confirmed",        submittedAt:"Nov 2"  },
  { id:"11", ref:"PS-20261218-0011", client:"Paolo Ocampo",       event:"Ocampo Christmas Party",  eventType:"Christmas",    date:"Dec 18, 2026", dateSort:"2026-12-18", time:"6:00 PM – 10:00 PM",pkg:"4R Magnet",                transport:"FREE", transportFee:0,   status:"pending",          submittedAt:"Nov 25" },
  { id:"12", ref:"PS-20260825-0012", client:"Rhea Manalo",        event:"Rhea's Debut",            eventType:"Debut",        date:"Aug 25, 2026", dateSort:"2026-08-25", time:"5:00 PM – 8:00 PM", pkg:"Strip w/ Msg Magnet",      transport:"FREE", transportFee:0,   status:"completed",        submittedAt:"Jul 30" },
  { id:"13", ref:"PS-20261108-0013", client:"Felix Torres",       event:"Felix's Birthday",        eventType:"Birthday",     date:"Nov 08, 2026", dateSort:"2026-11-08", time:"3:00 PM – 6:00 PM", pkg:"Strip Bookmark Standee",   transport:"PAID", transportFee:500, status:"under_review",     submittedAt:"Oct 20" },
  { id:"14", ref:"PS-20261222-0014", client:"Jen & Marco",        event:"Jen & Marco's Wedding",   eventType:"Wedding",      date:"Dec 22, 2026", dateSort:"2026-12-22", time:"4:00 PM – 9:00 PM", pkg:"4R Magnet",                transport:"FREE", transportFee:0,   status:"confirmed",        submittedAt:"Nov 28" },
  { id:"15", ref:"PS-20260920-0015", client:"Ate Norie",          event:"Norie's Anniversary",     eventType:"Anniversary",  date:"Sep 20, 2026", dateSort:"2026-09-20", time:"5:00 PM – 7:00 PM", pkg:"4R Standee",               transport:"FREE", transportFee:0,   status:"completed",        submittedAt:"Aug 28" },
  { id:"16", ref:"PS-20261028-0016", client:"Gian Reyes",         event:"Gian's Debut Night",      eventType:"Debut",        date:"Oct 28, 2026", dateSort:"2026-10-28", time:"6:00 PM – 9:00 PM", pkg:"Strip w/ Msg Non-Magnet",  transport:"PAID", transportFee:350, status:"requires_changes", submittedAt:"Oct 10" },
  { id:"17", ref:"PS-20261115-0017", client:"Sunshine Cruz",      event:"Sunshine's Birthday",     eventType:"Birthday",     date:"Nov 15, 2026", dateSort:"2026-11-15", time:"2:00 PM – 5:00 PM", pkg:"Strip Bookmark Magnet",    transport:"FREE", transportFee:0,   status:"pending",          submittedAt:"Nov 1"  },
  { id:"18", ref:"PS-20261204-0018", client:"Kuya Chris Corp.",   event:"Year-End Party 2026",     eventType:"Corporate",    date:"Dec 04, 2026", dateSort:"2026-12-04", time:"5:00 PM – 10:00 PM",pkg:"4R Magnet",                transport:"FREE", transportFee:0,   status:"confirmed",        submittedAt:"Nov 14" },
  { id:"19", ref:"PS-20260907-0019", client:"Kristine Bautista",  event:"Kristine's Baptism",      eventType:"Baptism",      date:"Sep 07, 2026", dateSort:"2026-09-07", time:"10:00 AM – 1:00 PM",pkg:"4R Standee",               transport:"FREE", transportFee:0,   status:"no_show",          submittedAt:"Aug 22" },
  { id:"20", ref:"PS-20261112-0020", client:"Cynthia & Ray",      event:"Cynthia's Debut Ball",    eventType:"Debut",        date:"Nov 12, 2026", dateSort:"2026-11-12", time:"5:30 PM – 8:30 PM", pkg:"4R Magnet",                transport:"PAID", transportFee:600, status:"confirmed",        submittedAt:"Oct 25" },
  { id:"21", ref:"PS-20261230-0021", client:"Mia Gonzales",       event:"Mia's New Year Party",    eventType:"Birthday",     date:"Dec 30, 2026", dateSort:"2026-12-30", time:"8:00 PM – 11:00 PM",pkg:"Strip w/ Msg Magnet",      transport:"FREE", transportFee:0,   status:"pending",          submittedAt:"Dec 5"  },
  { id:"22", ref:"PS-20260910-0022", client:"Randy Villanueva",   event:"Randy's Graduation",      eventType:"Graduation",   date:"Sep 10, 2026", dateSort:"2026-09-10", time:"2:00 PM – 5:00 PM", pkg:"Strip Bookmark Standee",   transport:"FREE", transportFee:0,   status:"cancelled",        submittedAt:"Aug 18" },
  { id:"23", ref:"PS-20261027-0023", client:"Liza Manalo",        event:"Liza's 50th Birthday",    eventType:"Birthday",     date:"Oct 27, 2026", dateSort:"2026-10-27", time:"4:00 PM – 7:00 PM", pkg:"4R Standee",               transport:"FREE", transportFee:0,   status:"confirmed",        submittedAt:"Oct 12" },
  { id:"24", ref:"PS-20261125-0024", client:"Pia & Renz",         event:"Pia & Renz Wedding",      eventType:"Wedding",      date:"Nov 25, 2026", dateSort:"2026-11-25", time:"4:00 PM – 8:00 PM", pkg:"Strip w/ Msg Magnet",      transport:"PAID", transportFee:450, status:"under_review",     submittedAt:"Nov 8"  },
  { id:"25", ref:"PS-20261220-0025", client:"Joy Ramos",          event:"Joy's Christmas Party",   eventType:"Christmas",    date:"Dec 20, 2026", dateSort:"2026-12-20", time:"5:00 PM – 8:00 PM", pkg:"4R Magnet",                transport:"FREE", transportFee:0,   status:"pending",          submittedAt:"Dec 3"  },
];

const PACKAGES = ["4R Standee","4R Magnet","Strip Bookmark Standee","Strip Bookmark Magnet","Strip w/ Msg Non-Magnet","Strip w/ Msg Magnet"];
const EVENT_TYPES = ["Birthday","Debut","Wedding","Anniversary","Graduation","Corporate","Baby Shower","Baptism","Christmas"];
const STATUSES: BookingStatus[] = ["pending","under_review","confirmed","completed","cancelled","requires_changes","no_show"];

const STATUS_CFG: Record<BookingStatus, { label: string; color: string; bg: string; border: string; dot: string }> = {
  pending:          { label:"Pending",          color:"rgba(255,200,80,0.95)",  bg:"rgba(255,200,80,0.08)",  border:"rgba(255,200,80,0.22)",  dot:"rgba(255,200,80,0.9)"  },
  under_review:     { label:"Under Review",     color:"rgba(100,180,255,0.95)", bg:"rgba(100,180,255,0.08)", border:"rgba(100,180,255,0.22)", dot:"rgba(100,180,255,0.9)" },
  confirmed:        { label:"Confirmed",        color:"rgba(100,210,130,0.95)", bg:"rgba(100,210,130,0.08)", border:"rgba(100,210,130,0.22)", dot:"rgba(100,210,130,0.9)" },
  completed:        { label:"Completed",        color:"rgba(240,236,227,0.65)", bg:"rgba(240,236,227,0.04)", border:"rgba(240,236,227,0.14)", dot:"rgba(240,236,227,0.55)" },
  cancelled:        { label:"Cancelled",        color:"rgba(255,90,70,0.9)",    bg:"rgba(255,90,70,0.06)",   border:"rgba(255,90,70,0.2)",    dot:"rgba(255,90,70,0.85)"  },
  requires_changes: { label:"Requires Changes", color:"rgba(255,150,60,0.95)",  bg:"rgba(255,150,60,0.07)",  border:"rgba(255,150,60,0.22)",  dot:"rgba(255,150,60,0.9)"  },
  no_show:          { label:"No Show",          color:"rgba(180,100,255,0.9)",  bg:"rgba(180,100,255,0.07)", border:"rgba(180,100,255,0.2)",  dot:"rgba(180,100,255,0.85)" },
};

const ROWS_PER_PAGE = 8;

/* ══════════════════════════════════════════
   ICON LIBRARY
══════════════════════════════════════════ */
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
    case "search":     return <svg {...p}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
    case "filter":     return <svg {...p}><polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46"/></svg>;
    case "chevron-r":  return <svg {...p}><polyline points="9,18 15,12 9,6"/></svg>;
    case "chevron-l":  return <svg {...p}><polyline points="15,18 9,12 15,6"/></svg>;
    case "chevron-d":  return <svg {...p}><polyline points="6,9 12,15 18,9"/></svg>;
    case "eye":        return <svg {...p}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
    case "edit":       return <svg {...p}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
    case "check":      return <svg {...p}><polyline points="20,6 9,17 4,12"/></svg>;
    case "x":          return <svg {...p}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
    case "sort-asc":   return <svg {...p}><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5,12 12,5 19,12"/></svg>;
    case "sort-desc":  return <svg {...p}><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19,12 12,19 5,12"/></svg>;
    case "plus":       return <svg {...p}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
    case "download":   return <svg {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>;
    case "menu":       return <svg {...p}><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
    case "logout":     return <svg {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
    case "truck":      return <svg {...p}><rect x="1" y="3" width="15" height="13"/><polygon points="16,8 20,8 23,11 23,16 16,16 16,8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>;
    default:           return <svg {...p}><circle cx="12" cy="12" r="9"/></svg>;
  }
}

/* ══════════════════════════════════════════
   SIDEBAR NAV
══════════════════════════════════════════ */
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

/* ══════════════════════════════════════════
   STATUS BADGE
══════════════════════════════════════════ */
function StatusBadge({ status }: { status: BookingStatus }) {
  const c = STATUS_CFG[status];
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:"0.35rem", padding:"0.22rem 0.55rem", border:`1px solid ${c.border}`, background:c.bg, whiteSpace:"nowrap" }}>
      <span style={{ width:5, height:5, borderRadius:"50%", background:c.dot, flexShrink:0 }}/>
      <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.08em", color:c.color }}>{c.label}</span>
    </span>
  );
}

/* ══════════════════════════════════════════
   FILTER SELECT
══════════════════════════════════════════ */
function FilterSelect({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <div style={{ position:"relative" }}>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          height:36,
          background:"rgba(255,255,255,0.04)",
          border:"1px solid rgba(255,255,255,0.08)",
          color: value !== "" ? "rgba(240,236,227,0.75)" : "rgba(240,236,227,0.35)",
          fontFamily:"'DM Sans',sans-serif",
          fontSize:"0.8rem",
          padding:"0 2rem 0 0.75rem",
          outline:"none",
          cursor:"pointer",
          borderRadius:0,
          appearance:"none" as const,
          WebkitAppearance:"none" as const,
          backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpolyline points='2,3 5,7 8,3' fill='none' stroke='rgba(240,236,227,0.3)' stroke-width='1.4'/%3E%3C/svg%3E")`,
          backgroundRepeat:"no-repeat",
          backgroundPosition:"right 0.6rem center",
          transition:"border-color 0.15s",
          minWidth:0,
        }}
        onFocus={e => { e.target.style.borderColor="rgba(255,255,255,0.22)"; }}
        onBlur={e => { e.target.style.borderColor="rgba(255,255,255,0.08)"; }}
      >
        <option value="" style={{ background:"#1e2026", color:"rgba(240,236,227,0.35)" }}>{label}</option>
        {options.map(o => <option key={o.value} value={o.value} style={{ background:"#1e2026", color:"rgba(240,236,227,0.8)" }}>{o.label}</option>)}
      </select>
    </div>
  );
}

/* ══════════════════════════════════════════
   SORT INDICATOR
══════════════════════════════════════════ */
type SortKey = "ref" | "client" | "date" | "pkg" | "status";
type SortDir = "asc" | "desc";

function SortIcon({ col, sortKey, sortDir }: { col: SortKey; sortKey: SortKey; sortDir: SortDir }) {
  if (sortKey !== col) return <Icon id="chevron-d" size={10} color="rgba(240,236,227,0.15)"/>;
  return sortDir === "asc"
    ? <Icon id="sort-asc"  size={10} color="rgba(240,236,227,0.55)"/>
    : <Icon id="sort-desc" size={10} color="rgba(240,236,227,0.55)"/>;
}

/* ══════════════════════════════════════════
   MOBILE BOOKING CARD
══════════════════════════════════════════ */
function BookingCard({ b, onView, onEdit, onConfirm, onCancel }: { b: Booking; onView: () => void; onEdit: () => void; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div style={{ background:"#1e2026", border:"1px solid rgba(255,255,255,0.07)", padding:"1rem", display:"flex", flexDirection:"column", gap:"0.75rem", animation:"bk-fadein 0.3s ease-out" }}>
      {/* top row */}
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:"0.5rem" }}>
        <div>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.35)", marginBottom:"0.25rem" }}>{b.ref}</div>
          <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"1.05rem", letterSpacing:"0.04em", color:"rgba(240,236,227,0.9)", lineHeight:1.1 }}>{b.client}</div>
          <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", color:"rgba(240,236,227,0.45)", marginTop:"0.15rem" }}>{b.event}</div>
        </div>
        <StatusBadge status={b.status}/>
      </div>

      {/* details grid */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.65rem 1rem", borderTop:"1px solid rgba(255,255,255,0.05)", paddingTop:"0.65rem" }}>
        {[
          { label:"DATE",    val:b.date },
          { label:"TIME",    val:b.time },
          { label:"PACKAGE", val:b.pkg  },
          { label:"TRANSPORT", val:b.transport === "FREE" ? "Free" : `₱${b.transportFee.toLocaleString("en-PH")}` },
        ].map(r => (
          <div key={r.label}>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.14em", color:"rgba(240,236,227,0.25)", marginBottom:"0.2rem" }}>{r.label}</div>
            <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", color: r.label==="TRANSPORT" && b.transport==="FREE" ? "rgba(100,210,130,0.8)" : "rgba(240,236,227,0.6)" }}>{r.val}</div>
          </div>
        ))}
      </div>

      {/* actions */}
      <div style={{ display:"flex", gap:"0.4rem", borderTop:"1px solid rgba(255,255,255,0.05)", paddingTop:"0.65rem", flexWrap:"wrap" }}>
        <CardAction label="VIEW"    icon="eye"   color="rgba(240,236,227,0.7)" onClick={onView}/>
        <CardAction label="EDIT"    icon="edit"  color="rgba(100,180,255,0.8)" onClick={onEdit}/>
        <CardAction label="CONFIRM" icon="check" color="rgba(100,210,130,0.8)" onClick={onConfirm} disabled={b.status==="confirmed"||b.status==="completed"||b.status==="cancelled"}/>
        <CardAction label="CANCEL"  icon="x"     color="rgba(255,90,70,0.8)"   onClick={onCancel}  disabled={b.status==="completed"||b.status==="cancelled"}/>
      </div>
    </div>
  );
}

function CardAction({ label, icon, color, onClick, disabled }: { label: string; icon: string; color: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{ display:"flex", alignItems:"center", gap:"0.3rem", padding:"0.35rem 0.65rem", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", color:disabled ? "rgba(240,236,227,0.2)" : color, fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.65rem", letterSpacing:"0.14em", cursor:disabled ? "not-allowed" : "pointer", borderRadius:0, opacity:disabled ? 0.5 : 1, transition:"all 0.15s" }}
      onMouseEnter={e => { if (!disabled) { e.currentTarget.style.background="rgba(255,255,255,0.09)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.2)"; } }}
      onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.08)"; }}>
      <Icon id={icon} size={11} color={disabled ? "rgba(240,236,227,0.2)" : color}/>
      {label}
    </button>
  );
}

/* ══════════════════════════════════════════
   CONFIRM MODAL
══════════════════════════════════════════ */
function Modal({ msg, onConfirm, onCancel }: { msg: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div style={{ position:"fixed", inset:0, zIndex:500, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(0,0,0,0.65)", backdropFilter:"blur(6px)" }}>
      <div style={{ background:"#1e2026", border:"1px solid rgba(255,255,255,0.12)", padding:"2rem", maxWidth:360, width:"90%", animation:"bk-fadein 0.2s ease-out", boxShadow:"0 24px 64px rgba(0,0,0,0.5)" }}>
        <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.15rem", letterSpacing:"0.08em", marginBottom:"0.75rem" }}>CONFIRM ACTION</div>
        <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", lineHeight:1.65, color:"rgba(240,236,227,0.5)", marginBottom:"1.5rem" }}>{msg}</p>
        <div style={{ display:"flex", gap:"0.6rem" }}>
          <button onClick={onCancel} style={{ flex:1, height:40, background:"transparent", border:"1px solid rgba(255,255,255,0.12)", color:"rgba(240,236,227,0.5)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.76rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.3)"; e.currentTarget.style.color="rgba(240,236,227,0.85)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.12)"; e.currentTarget.style.color="rgba(240,236,227,0.5)"; }}>NO</button>
          <button onClick={onConfirm} style={{ flex:1, height:40, background:"rgba(240,236,227,0.1)", border:"1px solid rgba(240,236,227,0.22)", color:"rgba(240,236,227,0.9)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.76rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
            onMouseEnter={e => { e.currentTarget.style.background="rgba(240,236,227,0.18)"; }}
            onMouseLeave={e => { e.currentTarget.style.background="rgba(240,236,227,0.1)"; }}>YES, CONFIRM</button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════ */
export default function AdminBookingsPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [activeNav, setActiveNav] = useState("bookings");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  /* filters */
  const [search, setSearch]           = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterDate, setFilterDate]   = useState("");
  const [filterPkg, setFilterPkg]     = useState("");
  const [filterType, setFilterType]   = useState("");

  /* sort */
  const [sortKey, setSortKey]   = useState<SortKey>("date");
  const [sortDir, setSortDir]   = useState<SortDir>("asc");

  /* pagination */
  const [page, setPage] = useState(1);

  /* local bookings state (to allow status mutations) */
  const [bookings, setBookings] = useState<Booking[]>(ALL_BOOKINGS);

  /* modal */
  const [modal, setModal] = useState<null | { msg: string; onOk: () => void }>(null);

  /* ── FILTER + SORT ── */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let result = bookings.filter(b => {
      if (filterStatus && b.status !== filterStatus) return false;
      if (filterPkg  && b.pkg !== filterPkg)         return false;
      if (filterType && b.eventType !== filterType)   return false;
      if (filterDate) {
        const m = filterDate; // "2026-08" or "2026-09"
        if (!b.dateSort.startsWith(m)) return false;
      }
      if (q && !b.ref.toLowerCase().includes(q) && !b.client.toLowerCase().includes(q) && !b.event.toLowerCase().includes(q)) return false;
      return true;
    });

    result.sort((a, b) => {
      let av = "", bv = "";
      if (sortKey === "ref")    { av=a.ref; bv=b.ref; }
      if (sortKey === "client") { av=a.client; bv=b.client; }
      if (sortKey === "date")   { av=a.dateSort; bv=b.dateSort; }
      if (sortKey === "pkg")    { av=a.pkg; bv=b.pkg; }
      if (sortKey === "status") { av=a.status; bv=b.status; }
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });

    return result;
  }, [bookings, search, filterStatus, filterPkg, filterType, filterDate, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE));
  const safePage   = Math.min(page, totalPages);
  const pageRows   = filtered.slice((safePage - 1) * ROWS_PER_PAGE, safePage * ROWS_PER_PAGE);

  function handleSort(col: SortKey) {
    if (sortKey === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(col); setSortDir("asc"); }
    setPage(1);
  }

  function clearFilters() { setSearch(""); setFilterStatus(""); setFilterDate(""); setFilterPkg(""); setFilterType(""); setPage(1); }

  function mutateStatus(id: string, newStatus: BookingStatus) {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status:newStatus } : b));
  }

  function confirmBooking(b: Booking) {
    setModal({ msg:`Confirm booking for ${b.client} (${b.ref})?`, onOk:() => { mutateStatus(b.id,"confirmed"); setModal(null); } });
  }
  function cancelBooking(b: Booking) {
    setModal({ msg:`Cancel booking for ${b.client} (${b.ref})? This cannot be undone easily.`, onOk:() => { mutateStatus(b.id,"cancelled"); setModal(null); } });
  }

  const hasFilters = search || filterStatus || filterDate || filterPkg || filterType;

  /* ── MONTH OPTIONS ── */
  const MONTH_OPTS = ["2026-08","2026-09","2026-10","2026-11","2026-12"].map(m => ({
    value:m,
    label:new Date(m+"-01").toLocaleDateString("en-PH",{ month:"long", year:"numeric" })
  }));

  /* ── SIDEBAR ── */
  const SidebarEl = (
    <aside style={{ width:220, background:"#13151a", borderRight:"1px solid rgba(255,255,255,0.06)", display:"flex", flexDirection:"column", height:"100%", overflow:"hidden", flexShrink:0 }}>
      <div style={{ padding:"1.25rem 1.25rem 1rem", borderBottom:"1px solid rgba(255,255,255,0.05)", display:"flex", alignItems:"center", gap:"0.65rem" }}>
        <div style={{ width:32, height:32, border:"1px solid rgba(255,255,255,0.1)", display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(255,255,255,0.02)" }}>
          <img src={logoImg} alt="PS" style={{ width:24, height:24, objectFit:"contain" }}/>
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
              <button onClick={() => { setActiveNav(item.id); setSidebarOpen(false); if (item.id==="dashboard") onNavigate("admin-dashboard"); if (item.id==="calendar") onNavigate("admin-calendar"); if (item.id==="packages") onNavigate("admin-packages"); }}
                style={{ width:"100%", display:"flex", alignItems:"center", gap:"0.65rem", padding:"0.58rem 1.25rem", background:active ? "rgba(240,236,227,0.07)" : "transparent", border:"none", borderLeft:active ? "2px solid rgba(240,236,227,0.5)" : "2px solid transparent", color:active ? "rgba(240,236,227,0.9)" : "rgba(240,236,227,0.38)", cursor:"pointer", textAlign:"left" as const, transition:"all 0.15s" }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background="rgba(255,255,255,0.03)"; e.currentTarget.style.color="rgba(240,236,227,0.65)"; }}}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background="transparent"; e.currentTarget.style.color="rgba(240,236,227,0.38)"; }}}>
                <span style={{ flexShrink:0, opacity:active ? 1 : 0.6 }}>{item.icon}</span>
                <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", fontWeight:500 }}>{item.label}</span>
                {item.id==="bookings" && <span style={{ marginLeft:"auto", background:"rgba(255,200,80,0.12)", border:"1px solid rgba(255,200,80,0.2)", color:"rgba(255,200,80,0.85)", fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", padding:"0.1rem 0.35rem" }}>{bookings.filter(b=>b.status==="pending"||b.status==="under_review").length}</span>}
              </button>
            </div>
          );
        })}
      </nav>
      <div style={{ padding:"0.75rem 1.25rem", borderTop:"1px solid rgba(255,255,255,0.05)" }}>
        <button onClick={() => onNavigate("admin")} style={{ width:"100%", display:"flex", alignItems:"center", gap:"0.65rem", padding:"0.55rem 0", background:"none", border:"none", color:"rgba(240,236,227,0.28)", cursor:"pointer", transition:"color 0.15s" }}
          onMouseEnter={e => { e.currentTarget.style.color="rgba(255,90,70,0.7)"; }}
          onMouseLeave={e => { e.currentTarget.style.color="rgba(240,236,227,0.28)"; }}>
          <Icon id="logout" size={14}/><span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem" }}>Sign Out</span>
        </button>
      </div>
    </aside>
  );

  return (
    <div style={{ display:"flex", height:"100vh", background:"#16181c", color:"#f0ece3", overflow:"hidden", fontFamily:"'DM Sans',sans-serif" }}>

      {/* desktop sidebar */}
      <div className="bk-sidebar-desktop" style={{ height:"100vh", display:"flex", flexDirection:"column" }}>{SidebarEl}</div>

      {/* mobile sidebar */}
      {sidebarOpen && (
        <div style={{ position:"fixed", inset:0, zIndex:300, display:"flex" }}>
          <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.6)", backdropFilter:"blur(4px)" }} onClick={() => setSidebarOpen(false)}/>
          <div style={{ position:"relative", zIndex:1, width:220, height:"100%", display:"flex", flexDirection:"column" }}>{SidebarEl}</div>
        </div>
      )}

      {/* right panel */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", minWidth:0, overflow:"hidden" }}>

        {/* ── TOPBAR ── */}
        <header style={{ height:58, background:"#1a1c21", borderBottom:"1px solid rgba(255,255,255,0.06)", display:"flex", alignItems:"center", padding:"0 1.5rem", gap:"1rem", flexShrink:0 }}>
          <button className="bk-menu-btn" onClick={() => setSidebarOpen(true)} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.5)", cursor:"pointer", padding:4, display:"none" }}>
            <Icon id="menu" size={18}/>
          </button>
          <div style={{ display:"flex", alignItems:"center", gap:"0.4rem" }}>
            <button onClick={() => onNavigate("admin-dashboard")} style={{ background:"none", border:"none", fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.25)", cursor:"pointer", padding:0, transition:"color 0.15s" }}
              onMouseEnter={e => { e.currentTarget.style.color="rgba(255,255,255,0.55)"; }} onMouseLeave={e => { e.currentTarget.style.color="rgba(255,255,255,0.25)"; }}>ADMIN</button>
            <Icon id="chevron-r" size={10} color="rgba(255,255,255,0.15)"/>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.55)" }}>BOOKINGS</span>
          </div>
          <div style={{ flex:1 }}/>
          {/* new booking */}
          <button onClick={() => onNavigate("booking")} style={{ display:"flex", alignItems:"center", gap:"0.45rem", height:34, padding:"0 1rem", background:"rgba(240,236,227,0.9)", border:"none", color:"#16181c", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.14em", cursor:"pointer", transition:"background 0.15s", borderRadius:0 }}
            onMouseEnter={e => { e.currentTarget.style.background="#f0ece3"; }}
            onMouseLeave={e => { e.currentTarget.style.background="rgba(240,236,227,0.9)"; }}>
            <Icon id="plus" size={12} color="#16181c"/>
            NEW BOOKING
          </button>
          <button style={{ display:"flex", alignItems:"center", gap:"0.45rem", height:34, padding:"0 0.85rem", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", color:"rgba(240,236,227,0.5)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.72rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0 }}>
            <Icon id="download" size={12}/>
            EXPORT
          </button>
          {/* profile stub */}
          <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", padding:"0.35rem 0.75rem 0.35rem 0.4rem", border:"1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ width:26, height:26, background:"rgba(240,236,227,0.12)", border:"1px solid rgba(240,236,227,0.15)", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ fontFamily:"'Anton',sans-serif", fontSize:"0.7rem", color:"rgba(240,236,227,0.75)" }}>A</span>
            </div>
            <span className="bk-profile-name" style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", color:"rgba(240,236,227,0.6)" }}>Admin</span>
          </div>
        </header>

        {/* ── MAIN ── */}
        <main style={{ flex:1, overflowY:"auto", scrollbarWidth:"thin", scrollbarColor:"rgba(255,255,255,0.1) transparent" }}>
          <div style={{ padding:"1.75rem", maxWidth:1400, margin:"0 auto" }}>

            {/* heading + count */}
            <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", gap:"1rem", marginBottom:"1.5rem", flexWrap:"wrap" }}>
              <div>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.18em", color:"rgba(240,236,227,0.28)", marginBottom:"0.4rem" }}>ADMIN · BOOKINGS</div>
                <h1 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(1.8rem,3vw,2.5rem)", letterSpacing:"0.08em", margin:0, lineHeight:1 }}>BOOKINGS</h1>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:"1.25rem", flexWrap:"wrap" }}>
                {/* quick status counts */}
                {[
                  { s:"pending",      count:bookings.filter(b=>b.status==="pending").length },
                  { s:"under_review", count:bookings.filter(b=>b.status==="under_review").length },
                  { s:"confirmed",    count:bookings.filter(b=>b.status==="confirmed").length },
                ].map(({ s, count }) => {
                  const cfg = STATUS_CFG[s as BookingStatus];
                  return (
                    <button key={s} onClick={() => { setFilterStatus(filterStatus === s ? "" : s); setPage(1); }}
                      style={{ display:"flex", alignItems:"center", gap:"0.5rem", background:"transparent", border:"none", cursor:"pointer", padding:0, opacity: filterStatus && filterStatus !== s ? 0.4 : 1, transition:"opacity 0.15s" }}>
                      <span style={{ width:7, height:7, borderRadius:"50%", background:cfg.dot, flexShrink:0 }}/>
                      <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.45)" }}>{cfg.label.toUpperCase()}</span>
                      <span style={{ fontFamily:"'Anton',sans-serif", fontSize:"0.9rem", letterSpacing:"0.06em", color:cfg.color }}>{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── FILTER BAR ── */}
            <div style={{ background:"#1a1c21", border:"1px solid rgba(255,255,255,0.06)", padding:"0.85rem 1rem", marginBottom:"1rem", display:"flex", gap:"0.6rem", alignItems:"center", flexWrap:"wrap" }}>
              {/* search */}
              <div style={{ position:"relative", flex:"1 1 220px", minWidth:0 }}>
                <div style={{ position:"absolute", left:"0.7rem", top:"50%", transform:"translateY(-50%)", pointerEvents:"none", color:"rgba(255,255,255,0.22)" }}>
                  <Icon id="search" size={13}/>
                </div>
                <input type="text" placeholder="Search by reference, client, or event..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
                  style={{ width:"100%", height:36, background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", color:"#f0ece3", fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", padding:"0 1rem 0 2.25rem", outline:"none", boxSizing:"border-box" as const, borderRadius:0, transition:"border-color 0.15s" }}
                  onFocus={e => { e.target.style.borderColor="rgba(255,255,255,0.22)"; }}
                  onBlur={e => { e.target.style.borderColor="rgba(255,255,255,0.08)"; }}/>
              </div>

              <div style={{ width:1, height:24, background:"rgba(255,255,255,0.07)", flexShrink:0 }}/>

              <FilterSelect label="All Statuses" value={filterStatus} onChange={v => { setFilterStatus(v); setPage(1); }}
                options={STATUSES.map(s => ({ value:s, label:STATUS_CFG[s].label }))}/>
              <FilterSelect label="All Months" value={filterDate} onChange={v => { setFilterDate(v); setPage(1); }}
                options={MONTH_OPTS}/>
              <FilterSelect label="All Packages" value={filterPkg} onChange={v => { setFilterPkg(v); setPage(1); }}
                options={PACKAGES.map(p => ({ value:p, label:p }))}/>
              <FilterSelect label="All Event Types" value={filterType} onChange={v => { setFilterType(v); setPage(1); }}
                options={EVENT_TYPES.map(t => ({ value:t, label:t }))}/>

              {hasFilters && (
                <button onClick={clearFilters} style={{ display:"flex", alignItems:"center", gap:"0.35rem", height:36, padding:"0 0.75rem", background:"rgba(255,90,70,0.07)", border:"1px solid rgba(255,90,70,0.18)", color:"rgba(255,90,70,0.75)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.68rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, transition:"all 0.15s", flexShrink:0 }}
                  onMouseEnter={e => { e.currentTarget.style.background="rgba(255,90,70,0.12)"; e.currentTarget.style.color="rgba(255,90,70,0.95)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background="rgba(255,90,70,0.07)"; e.currentTarget.style.color="rgba(255,90,70,0.75)"; }}>
                  <Icon id="x" size={10} color="rgba(255,90,70,0.75)"/> CLEAR
                </button>
              )}
            </div>

            {/* result count */}
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.12em", color:"rgba(240,236,227,0.28)", marginBottom:"0.75rem" }}>
              {filtered.length} BOOKING{filtered.length !== 1 ? "S" : ""} FOUND
              {hasFilters && " · FILTERED"}
            </div>

            {/* ── DESKTOP TABLE ── */}
            <div className="bk-table-wrap" style={{ background:"#1e2026", border:"1px solid rgba(255,255,255,0.07)", overflow:"hidden", marginBottom:"1rem" }}>

              {/* empty state */}
              {filtered.length === 0 ? (
                <div style={{ padding:"5rem 2rem", textAlign:"center", display:"flex", flexDirection:"column", alignItems:"center", gap:"1rem" }}>
                  <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(2.5rem,6vw,5rem)", letterSpacing:"0.04em", color:"rgba(255,255,255,0.04)", lineHeight:1 }}>
                    NO BOOKINGS<br/>FOUND.
                  </div>
                  <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", color:"rgba(240,236,227,0.28)", maxWidth:320, lineHeight:1.65 }}>
                    {hasFilters ? "No bookings match your current filters. Try adjusting or clearing them." : "There are no bookings yet. New booking requests will appear here."}
                  </p>
                  {hasFilters && (
                    <button onClick={clearFilters} style={{ display:"flex", alignItems:"center", gap:"0.4rem", padding:"0.55rem 1.25rem", background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.12)", color:"rgba(240,236,227,0.55)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.76rem", letterSpacing:"0.15em", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
                      onMouseEnter={e => { e.currentTarget.style.background="rgba(255,255,255,0.09)"; e.currentTarget.style.color="rgba(240,236,227,0.85)"; }}
                      onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.05)"; e.currentTarget.style.color="rgba(240,236,227,0.55)"; }}>
                      CLEAR FILTERS
                    </button>
                  )}
                </div>
              ) : (
                <div style={{ overflowX:"auto" }}>
                  <table style={{ width:"100%", borderCollapse:"collapse", minWidth:900 }}>
                    <thead>
                      <tr style={{ borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
                        {([
                          { key:"ref",    label:"Reference" },
                          { key:"client", label:"Client"    },
                          { key:null,     label:"Event"     },
                          { key:"date",   label:"Date"      },
                          { key:null,     label:"Time"      },
                          { key:"pkg",    label:"Package"   },
                          { key:null,     label:"Transport" },
                          { key:"status", label:"Status"    },
                          { key:null,     label:"Actions"   },
                        ] as const).map((col,i) => (
                          <th key={i}
                            onClick={() => col.key && handleSort(col.key as SortKey)}
                            style={{ padding:"0.7rem 1rem", textAlign:"left", fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.12em", color:"rgba(240,236,227,0.3)", fontWeight:"normal", whiteSpace:"nowrap", cursor:col.key ? "pointer" : "default", userSelect:"none" as const, transition:"color 0.15s" }}
                            onMouseEnter={e => { if (col.key) e.currentTarget.style.color="rgba(240,236,227,0.65)"; }}
                            onMouseLeave={e => { e.currentTarget.style.color="rgba(240,236,227,0.3)"; }}>
                            <span style={{ display:"inline-flex", alignItems:"center", gap:"0.3rem" }}>
                              {col.label.toUpperCase()}
                              {col.key && <SortIcon col={col.key as SortKey} sortKey={sortKey} sortDir={sortDir}/>}
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {pageRows.map((b, i) => (
                        <tr key={b.id}
                          style={{ borderBottom:"1px solid rgba(255,255,255,0.04)", transition:"background 0.12s", animation:`bk-fadein 0.28s ease-out ${i*0.03}s both` }}
                          onMouseEnter={e => { (e.currentTarget as HTMLTableRowElement).style.background="rgba(255,255,255,0.025)"; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLTableRowElement).style.background="transparent"; }}>
                          {/* ref */}
                          <td style={{ padding:"0.8rem 1rem", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.5)", whiteSpace:"nowrap" }}>{b.ref}</td>
                          {/* client */}
                          <td style={{ padding:"0.8rem 1rem", whiteSpace:"nowrap" }}>
                            <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", fontWeight:500, color:"rgba(240,236,227,0.82)" }}>{b.client}</div>
                            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.08em", color:"rgba(240,236,227,0.28)", marginTop:"0.15rem" }}>SUBMITTED {b.submittedAt.toUpperCase()}</div>
                          </td>
                          {/* event */}
                          <td style={{ padding:"0.8rem 1rem", maxWidth:180 }}>
                            <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(240,236,227,0.55)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{b.event}</div>
                            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.08em", color:"rgba(240,236,227,0.25)", marginTop:"0.15rem" }}>{b.eventType.toUpperCase()}</div>
                          </td>
                          {/* date */}
                          <td style={{ padding:"0.8rem 1rem", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.5)", whiteSpace:"nowrap" }}>{b.date}</td>
                          {/* time */}
                          <td style={{ padding:"0.8rem 1rem", fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.04em", color:"rgba(240,236,227,0.4)", whiteSpace:"nowrap" }}>{b.time}</td>
                          {/* package */}
                          <td style={{ padding:"0.8rem 1rem", fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", color:"rgba(240,236,227,0.45)", whiteSpace:"nowrap" }}>{b.pkg}</td>
                          {/* transport */}
                          <td style={{ padding:"0.8rem 1rem", whiteSpace:"nowrap" }}>
                            <div style={{ display:"inline-flex", alignItems:"center", gap:"0.35rem" }}>
                              <Icon id="truck" size={11} color={b.transport==="FREE" ? "rgba(100,210,130,0.65)" : "rgba(255,200,80,0.65)"}/>
                              <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.06em", color:b.transport==="FREE" ? "rgba(100,210,130,0.75)" : "rgba(255,200,80,0.75)" }}>
                                {b.transport==="FREE" ? "FREE" : `₱${b.transportFee.toLocaleString("en-PH")}`}
                              </span>
                            </div>
                          </td>
                          {/* status */}
                          <td style={{ padding:"0.8rem 1rem", whiteSpace:"nowrap" }}><StatusBadge status={b.status}/></td>
                          {/* actions */}
                          <td style={{ padding:"0.8rem 0.75rem", whiteSpace:"nowrap" }}>
                            <div style={{ display:"flex", gap:"0.25rem", alignItems:"center" }}>
                              {/* VIEW */}
                              <button onClick={() => onNavigate("admin-booking-detail")} title="View details"
                                style={{ width:28, height:28, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.07)", color:"rgba(240,236,227,0.5)", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
                                onMouseEnter={e => { e.currentTarget.style.background="rgba(255,255,255,0.09)"; e.currentTarget.style.color="rgba(240,236,227,0.9)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.2)"; }}
                                onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.04)"; e.currentTarget.style.color="rgba(240,236,227,0.5)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.07)"; }}>
                                <Icon id="eye" size={12}/>
                              </button>
                              {/* EDIT */}
                              <button onClick={() => onNavigate("admin-booking-detail")} title="Edit"
                                style={{ width:28, height:28, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(100,180,255,0.05)", border:"1px solid rgba(100,180,255,0.12)", color:"rgba(100,180,255,0.65)", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
                                onMouseEnter={e => { e.currentTarget.style.background="rgba(100,180,255,0.12)"; e.currentTarget.style.color="rgba(100,180,255,0.95)"; }}
                                onMouseLeave={e => { e.currentTarget.style.background="rgba(100,180,255,0.05)"; e.currentTarget.style.color="rgba(100,180,255,0.65)"; }}>
                                <Icon id="edit" size={12}/>
                              </button>
                              {/* CONFIRM */}
                              <button onClick={() => confirmBooking(b)} title="Confirm" disabled={b.status==="confirmed"||b.status==="completed"||b.status==="cancelled"}
                                style={{ width:28, height:28, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(100,210,130,0.06)", border:"1px solid rgba(100,210,130,0.14)", color:"rgba(100,210,130,0.65)", cursor:b.status==="confirmed"||b.status==="completed"||b.status==="cancelled" ? "not-allowed" : "pointer", borderRadius:0, transition:"all 0.15s", opacity:b.status==="confirmed"||b.status==="completed"||b.status==="cancelled" ? 0.35 : 1 }}
                                onMouseEnter={e => { if (!e.currentTarget.disabled) { e.currentTarget.style.background="rgba(100,210,130,0.14)"; e.currentTarget.style.color="rgba(100,210,130,0.95)"; }}}
                                onMouseLeave={e => { e.currentTarget.style.background="rgba(100,210,130,0.06)"; e.currentTarget.style.color="rgba(100,210,130,0.65)"; }}>
                                <Icon id="check" size={12}/>
                              </button>
                              {/* CANCEL */}
                              <button onClick={() => cancelBooking(b)} title="Cancel" disabled={b.status==="completed"||b.status==="cancelled"}
                                style={{ width:28, height:28, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(255,90,70,0.05)", border:"1px solid rgba(255,90,70,0.12)", color:"rgba(255,90,70,0.65)", cursor:b.status==="completed"||b.status==="cancelled" ? "not-allowed" : "pointer", borderRadius:0, transition:"all 0.15s", opacity:b.status==="completed"||b.status==="cancelled" ? 0.35 : 1 }}
                                onMouseEnter={e => { if (!e.currentTarget.disabled) { e.currentTarget.style.background="rgba(255,90,70,0.12)"; e.currentTarget.style.color="rgba(255,90,70,0.95)"; }}}
                                onMouseLeave={e => { e.currentTarget.style.background="rgba(255,90,70,0.05)"; e.currentTarget.style.color="rgba(255,90,70,0.65)"; }}>
                                <Icon id="x" size={12}/>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* ── MOBILE CARDS ── */}
            {filtered.length > 0 && (
              <div className="bk-card-wrap" style={{ display:"none", flexDirection:"column", gap:"0.75rem", marginBottom:"1rem" }}>
                {pageRows.map(b => (
                  <BookingCard key={b.id} b={b}
                    onView={() => onNavigate("admin-booking-detail")}
                    onEdit={() => onNavigate("admin-booking-detail")}
                    onConfirm={() => confirmBooking(b)}
                    onCancel={() => cancelBooking(b)}
                  />
                ))}
              </div>
            )}

            {/* ── PAGINATION ── */}
            {filtered.length > 0 && (
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:"1rem", flexWrap:"wrap" }}>
                <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.28)" }}>
                  PAGE {safePage} OF {totalPages} · {ROWS_PER_PAGE} PER PAGE
                </span>

                <div style={{ display:"flex", gap:"0.3rem", alignItems:"center" }}>
                  {/* PREV */}
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={safePage === 1}
                    style={{ width:32, height:32, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", color:"rgba(240,236,227,0.5)", cursor:safePage===1 ? "not-allowed" : "pointer", opacity:safePage===1 ? 0.35 : 1, borderRadius:0, transition:"all 0.15s" }}
                    onMouseEnter={e => { if (safePage!==1) { e.currentTarget.style.background="rgba(255,255,255,0.09)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.2)"; }}}
                    onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.08)"; }}>
                    <Icon id="chevron-l" size={13}/>
                  </button>

                  {/* page numbers */}
                  {Array.from({ length: totalPages }, (_, i) => i + 1).filter(n => {
                    if (totalPages <= 7) return true;
                    if (n === 1 || n === totalPages) return true;
                    if (Math.abs(n - safePage) <= 1) return true;
                    return false;
                  }).reduce((acc: (number|"…")[], n, i, arr) => {
                    if (i > 0 && typeof arr[i-1]==="number" && (arr[i-1] as number) + 1 < n) acc.push("…");
                    acc.push(n); return acc;
                  }, []).map((n, i) => (
                    n === "…" ? (
                      <span key={`el-${i}`} style={{ width:32, height:32, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", color:"rgba(240,236,227,0.25)" }}>…</span>
                    ) : (
                      <button key={n} onClick={() => setPage(n as number)}
                        style={{ width:32, height:32, display:"flex", alignItems:"center", justifyContent:"center", background:safePage===n ? "rgba(240,236,227,0.12)" : "rgba(255,255,255,0.04)", border:`1px solid ${safePage===n ? "rgba(240,236,227,0.3)" : "rgba(255,255,255,0.08)"}`, color:safePage===n ? "rgba(240,236,227,0.9)" : "rgba(240,236,227,0.4)", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.06em", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
                        onMouseEnter={e => { if (safePage!==n) { e.currentTarget.style.background="rgba(255,255,255,0.08)"; e.currentTarget.style.color="rgba(240,236,227,0.75)"; }}}
                        onMouseLeave={e => { if (safePage!==n) { e.currentTarget.style.background="rgba(255,255,255,0.04)"; e.currentTarget.style.color="rgba(240,236,227,0.4)"; }}}>
                        {n}
                      </button>
                    )
                  ))}

                  {/* NEXT */}
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={safePage === totalPages}
                    style={{ width:32, height:32, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", color:"rgba(240,236,227,0.5)", cursor:safePage===totalPages ? "not-allowed" : "pointer", opacity:safePage===totalPages ? 0.35 : 1, borderRadius:0, transition:"all 0.15s" }}
                    onMouseEnter={e => { if (safePage!==totalPages) { e.currentTarget.style.background="rgba(255,255,255,0.09)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.2)"; }}}
                    onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.08)"; }}>
                    <Icon id="chevron-r" size={13}/>
                  </button>
                </div>

                <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.28)" }}>
                  SHOWING {Math.min(filtered.length,(safePage-1)*ROWS_PER_PAGE+1)}–{Math.min(filtered.length,safePage*ROWS_PER_PAGE)} OF {filtered.length}
                </span>
              </div>
            )}

            <div style={{ height:"2rem" }}/>
          </div>
        </main>
      </div>

      {/* CONFIRM MODAL */}
      {modal && <Modal msg={modal.msg} onConfirm={modal.onOk} onCancel={() => setModal(null)}/>}

      <style>{`
        input::placeholder { color: rgba(240,236,227,0.2); }
        input, select { border-radius: 0 !important; -webkit-appearance: none; appearance: none; }
        select option { background: #1e2026; color: rgba(240,236,227,0.8); }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); }
        @keyframes bk-fadein { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }

        .bk-sidebar-desktop { display: flex; }
        @media (max-width: 960px) {
          .bk-sidebar-desktop { display: none !important; }
          .bk-menu-btn { display: flex !important; }
          .bk-profile-name { display: none; }
        }
        @media (max-width: 800px) {
          .bk-table-wrap { display: none !important; }
          .bk-card-wrap { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
