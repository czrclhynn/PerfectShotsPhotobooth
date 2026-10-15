import { useState, useMemo } from "react";
import logoImg from "@/imports/image-2.png";

/* ── types ── */
type BookingStatus = "pending" | "under_review" | "confirmed" | "completed" | "cancelled" | "requires_changes" | "no_show";
type CalView = "month" | "week" | "day" | "list";
type NavItem = { id: string; label: string; icon: React.ReactNode; section?: string };

const STATUS_CFG: Record<BookingStatus, { label: string; color: string; bg: string; border: string; dot: string; pill: string }> = {
  pending:          { label:"Pending",          color:"rgba(255,200,80,0.95)",  bg:"rgba(255,200,80,0.08)",  border:"rgba(255,200,80,0.25)",  dot:"rgba(255,200,80,0.9)",   pill:"rgba(255,200,80,0.18)"  },
  under_review:     { label:"Under Review",     color:"rgba(100,180,255,0.95)", bg:"rgba(100,180,255,0.08)", border:"rgba(100,180,255,0.25)", dot:"rgba(100,180,255,0.9)",  pill:"rgba(100,180,255,0.18)" },
  confirmed:        { label:"Confirmed",        color:"rgba(100,210,130,0.95)", bg:"rgba(100,210,130,0.08)", border:"rgba(100,210,130,0.25)", dot:"rgba(100,210,130,0.9)",  pill:"rgba(100,210,130,0.18)" },
  completed:        { label:"Completed",        color:"rgba(240,236,227,0.65)", bg:"rgba(240,236,227,0.04)", border:"rgba(240,236,227,0.15)", dot:"rgba(240,236,227,0.55)", pill:"rgba(240,236,227,0.08)" },
  cancelled:        { label:"Cancelled",        color:"rgba(255,90,70,0.9)",    bg:"rgba(255,90,70,0.06)",   border:"rgba(255,90,70,0.22)",   dot:"rgba(255,90,70,0.85)",   pill:"rgba(255,90,70,0.12)"   },
  requires_changes: { label:"Req. Changes",     color:"rgba(255,150,60,0.95)",  bg:"rgba(255,150,60,0.07)",  border:"rgba(255,150,60,0.25)",  dot:"rgba(255,150,60,0.9)",   pill:"rgba(255,150,60,0.16)"  },
  no_show:          { label:"No Show",          color:"rgba(180,100,255,0.9)",  bg:"rgba(180,100,255,0.07)", border:"rgba(180,100,255,0.22)", dot:"rgba(180,100,255,0.85)", pill:"rgba(180,100,255,0.14)" },
};

interface CalBooking { id: string; ref: string; client: string; event: string; date: string; startTime: string; endTime: string; status: BookingStatus; }
interface BlockedSlot { id: string; date: string; startTime: string; endTime: string; reason: string; }

const BOOKINGS: CalBooking[] = [
  { id:"1",  ref:"PS-20260901-0004", client:"Ben Dela Cruz",   event:"Ben's Graduation",         date:"2026-09-01", startTime:"2:00 PM", endTime:"4:00 PM", status:"completed"    },
  { id:"2",  ref:"PS-20260907-0019", client:"Kristine Bautista",event:"Kristine's Baptism",      date:"2026-09-07", startTime:"10:00 AM",endTime:"1:00 PM", status:"no_show"      },
  { id:"3",  ref:"PS-20260910-0022", client:"Randy Villanueva", event:"Randy's Graduation",       date:"2026-09-10", startTime:"2:00 PM", endTime:"5:00 PM", status:"cancelled"    },
  { id:"4",  ref:"PS-20260915-0009", client:"Bea Lacuata",     event:"Bea's Graduation",         date:"2026-09-15", startTime:"2:00 PM", endTime:"5:00 PM", status:"completed"    },
  { id:"5",  ref:"PS-20260920-0015", client:"Ate Norie",       event:"Norie's Anniversary",      date:"2026-09-20", startTime:"5:00 PM", endTime:"7:00 PM", status:"completed"    },
  { id:"6",  ref:"PS-20260930-0001", client:"Rhona Gabiana",   event:"Rhona's Debut",            date:"2026-09-30", startTime:"5:30 PM", endTime:"7:30 PM", status:"under_review" },
  { id:"7",  ref:"PS-20261010-0006", client:"Carlo Perez",     event:"Carlo's Corp. Event",      date:"2026-10-10", startTime:"8:00 AM", endTime:"12:00 PM",status:"cancelled"    },
  { id:"8",  ref:"PS-20261015-0002", client:"Maricel Santos",  event:"Maricel's Birthday",       date:"2026-10-15", startTime:"4:00 PM", endTime:"7:00 PM", status:"confirmed"    },
  { id:"9",  ref:"PS-20261025-0007", client:"Trisha Mendoza",  event:"Trisha's Debut",           date:"2026-10-25", startTime:"5:00 PM", endTime:"8:00 PM", status:"confirmed"    },
  { id:"10", ref:"PS-20261027-0023", client:"Liza Manalo",     event:"Liza's 50th Birthday",     date:"2026-10-27", startTime:"4:00 PM", endTime:"7:00 PM", status:"confirmed"    },
  { id:"11", ref:"PS-20261028-0016", client:"Gian Reyes",      event:"Gian's Debut Night",       date:"2026-10-28", startTime:"6:00 PM", endTime:"9:00 PM", status:"requires_changes"},
  { id:"12", ref:"PS-20261105-0008", client:"Mark & Charize",  event:"Mark & Charize's Wedding", date:"2026-11-05", startTime:"4:00 PM", endTime:"9:00 PM", status:"under_review" },
  { id:"13", ref:"PS-20261108-0013", client:"Felix Torres",    event:"Felix's Birthday",         date:"2026-11-08", startTime:"3:00 PM", endTime:"6:00 PM", status:"under_review" },
  { id:"14", ref:"PS-20261112-0020", client:"Cynthia & Ray",   event:"Cynthia's Debut Ball",     date:"2026-11-12", startTime:"5:30 PM", endTime:"8:30 PM", status:"confirmed"    },
  { id:"15", ref:"PS-20261115-0017", client:"Sunshine Cruz",   event:"Sunshine's Birthday",      date:"2026-11-15", startTime:"2:00 PM", endTime:"5:00 PM", status:"pending"      },
  { id:"16", ref:"PS-20261120-0003", client:"Jessa Reyes",     event:"Jessa's Wedding",          date:"2026-11-20", startTime:"5:00 PM", endTime:"8:00 PM", status:"requires_changes"},
  { id:"17", ref:"PS-20261125-0024", client:"Pia & Renz",      event:"Pia & Renz Wedding",       date:"2026-11-25", startTime:"4:00 PM", endTime:"8:00 PM", status:"under_review" },
  { id:"18", ref:"PS-20261130-0010", client:"Donna Castillo",  event:"Donna's Baby Shower",      date:"2026-11-30", startTime:"1:00 PM", endTime:"4:00 PM", status:"confirmed"    },
  { id:"19", ref:"PS-20261201-0005", client:"Ana Lim",         event:"Ana's Anniversary",        date:"2026-12-01", startTime:"6:00 PM", endTime:"9:00 PM", status:"pending"      },
  { id:"20", ref:"PS-20261204-0018", client:"Kuya Chris Corp.",event:"Year-End Party 2026",      date:"2026-12-04", startTime:"5:00 PM", endTime:"10:00 PM",status:"confirmed"    },
  { id:"21", ref:"PS-20261218-0011", client:"Paolo Ocampo",    event:"Ocampo Christmas Party",   date:"2026-12-18", startTime:"6:00 PM", endTime:"10:00 PM",status:"pending"      },
  { id:"22", ref:"PS-20261220-0025", client:"Joy Ramos",       event:"Joy's Christmas Party",    date:"2026-12-20", startTime:"5:00 PM", endTime:"8:00 PM", status:"pending"      },
  { id:"23", ref:"PS-20261222-0014", client:"Jen & Marco",     event:"Jen & Marco's Wedding",    date:"2026-12-22", startTime:"4:00 PM", endTime:"9:00 PM", status:"confirmed"    },
  { id:"24", ref:"PS-20261230-0021", client:"Mia Gonzales",    event:"Mia's New Year Party",     date:"2026-12-30", startTime:"8:00 PM", endTime:"11:00 PM",status:"pending"      },
];

const DAYS = ["SUN","MON","TUE","WED","THU","FRI","SAT"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

/* ── Icon ── */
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
    case "plus":       return <svg {...p}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
    case "x":          return <svg {...p}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
    case "block":      return <svg {...p}><circle cx="12" cy="12" r="9"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>;
    case "clock":      return <svg {...p}><circle cx="12" cy="12" r="9"/><polyline points="12,7 12,12 16,14"/></svg>;
    case "logout":     return <svg {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
    case "menu":       return <svg {...p}><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>;
    default:           return <svg {...p}><circle cx="12" cy="12" r="9"/></svg>;
  }
}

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

/* ── helpers ── */
function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}
function firstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}
function toDateStr(year: number, month: number, day: number) {
  return `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
}
function isToday(year: number, month: number, day: number) {
  const t = new Date();
  return t.getFullYear()===year && t.getMonth()===month && t.getDate()===day;
}

/* ── Event pill ── */
function EventPill({ b, onClick }: { b: CalBooking; onClick: () => void }) {
  const c = STATUS_CFG[b.status];
  return (
    <button onClick={onClick} style={{ width:"100%", display:"flex", alignItems:"center", gap:"0.25rem", padding:"0.18rem 0.35rem", background:c.pill, border:"none", cursor:"pointer", textAlign:"left" as const, overflow:"hidden", borderLeft:`2px solid ${c.dot}`, borderRadius:0, transition:"filter 0.12s", marginBottom:2 }}
      onMouseEnter={e=>{e.currentTarget.style.filter="brightness(1.2)";}} onMouseLeave={e=>{e.currentTarget.style.filter="brightness(1)";}}>
      <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.6rem", color:c.color, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", fontWeight:500 }}>{b.client}</span>
    </button>
  );
}

/* ── Block pill ── */
function BlockPill({ b }: { b: BlockedSlot }) {
  return (
    <div style={{ width:"100%", display:"flex", alignItems:"center", gap:"0.25rem", padding:"0.18rem 0.35rem", background:"rgba(255,90,70,0.06)", borderLeft:"2px solid rgba(255,90,70,0.35)", marginBottom:2, overflow:"hidden" }}>
      <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.6rem", color:"rgba(255,90,70,0.65)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>🚫 {b.reason}</span>
    </div>
  );
}

/* ── Block Modal ── */
function BlockModal({ onClose, onSave }: { onClose: () => void; onSave: (s: Omit<BlockedSlot,"id">) => void }) {
  const [form, setForm] = useState({ date:"", startTime:"", endTime:"", reason:"" });
  const REASONS = ["Personal event","Equipment maintenance","Unavailable","Holiday","Other"];
  function save() {
    if (!form.date||!form.startTime||!form.endTime||!form.reason) return;
    onSave(form);
    onClose();
  }
  return (
    <div style={{ position:"fixed", inset:0, zIndex:500, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(0,0,0,0.7)", backdropFilter:"blur(8px)" }}>
      <div style={{ background:"#1e2026", border:"1px solid rgba(255,255,255,0.12)", padding:"2rem", width:400, maxWidth:"92vw", boxShadow:"0 32px 80px rgba(0,0,0,0.6)", animation:"cal-fadein 0.2s ease-out" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1.5rem" }}>
          <div>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.16em", color:"rgba(240,236,227,0.28)", marginBottom:"0.3rem" }}>ADMIN · CALENDAR</div>
            <h2 style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.4rem", letterSpacing:"0.08em", margin:0 }}>BLOCK SCHEDULE</h2>
          </div>
          <button onClick={onClose} style={{ background:"none", border:"none", color:"rgba(240,236,227,0.4)", cursor:"pointer", padding:4 }}><Icon id="x" size={16}/></button>
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
          {/* date */}
          <div>
            <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.14em", color:"rgba(240,236,227,0.35)", marginBottom:"0.4rem" }}>DATE</label>
            <input type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}
              style={{ width:"100%", height:40, background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(240,236,227,0.8)", fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", padding:"0 0.85rem", outline:"none", boxSizing:"border-box" as const, borderRadius:0, colorScheme:"dark" }}/>
          </div>
          {/* times */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.75rem" }}>
            {(["startTime","endTime"] as const).map(k => (
              <div key={k}>
                <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.14em", color:"rgba(240,236,227,0.35)", marginBottom:"0.4rem" }}>{k==="startTime"?"START TIME":"END TIME"}</label>
                <input type="time" value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))}
                  style={{ width:"100%", height:40, background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(240,236,227,0.8)", fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", padding:"0 0.85rem", outline:"none", boxSizing:"border-box" as const, borderRadius:0, colorScheme:"dark" }}/>
              </div>
            ))}
          </div>
          {/* reason */}
          <div>
            <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.14em", color:"rgba(240,236,227,0.35)", marginBottom:"0.4rem" }}>REASON</label>
            <div style={{ display:"flex", flexWrap:"wrap", gap:"0.4rem", marginBottom:"0.6rem" }}>
              {REASONS.map(r => (
                <button key={r} onClick={()=>setForm(f=>({...f,reason:r}))} style={{ padding:"0.3rem 0.65rem", background:form.reason===r?"rgba(255,255,255,0.12)":"rgba(255,255,255,0.04)", border:`1px solid ${form.reason===r?"rgba(255,255,255,0.3)":"rgba(255,255,255,0.08)"}`, color:form.reason===r?"rgba(240,236,227,0.9)":"rgba(240,236,227,0.4)", fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}>
                  {r}
                </button>
              ))}
            </div>
            <input type="text" placeholder="Or type a custom reason..." value={form.reason} onChange={e=>setForm(f=>({...f,reason:e.target.value}))}
              style={{ width:"100%", height:40, background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(240,236,227,0.8)", fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", padding:"0 0.85rem", outline:"none", boxSizing:"border-box" as const, borderRadius:0 }}/>
          </div>
        </div>

        <div style={{ display:"flex", gap:"0.6rem", marginTop:"1.75rem" }}>
          <button onClick={onClose} style={{ flex:1, height:42, background:"transparent", border:"1px solid rgba(255,255,255,0.12)", color:"rgba(240,236,227,0.5)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.76rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.3)";e.currentTarget.style.color="rgba(240,236,227,0.85)";}} onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.12)";e.currentTarget.style.color="rgba(240,236,227,0.5)";}}>CANCEL</button>
          <button onClick={save} style={{ flex:2, height:42, background:"rgba(255,90,70,0.12)", border:"1px solid rgba(255,90,70,0.35)", color:"rgba(255,90,70,0.9)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.76rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, display:"flex", alignItems:"center", justifyContent:"center", gap:"0.45rem", transition:"all 0.15s" }}
            onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,90,70,0.2)";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,90,70,0.12)";}}>
            <Icon id="block" size={13} color="rgba(255,90,70,0.9)"/> BLOCK SCHEDULE
          </button>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════
   MAIN
════════════════════════════ */
export default function AdminCalendarPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const today = new Date();
  const [year,  setYear]  = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [view,  setView]  = useState<CalView>("month");
  const [activeNav, setActiveNav] = useState("calendar");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlot[]>([
    { id:"b1", date:"2026-10-05", startTime:"8:00 AM", endTime:"6:00 PM", reason:"Equipment maintenance" },
  ]);
  const [selectedDay, setSelectedDay] = useState<string|null>(null);

  /* selected week (for week view) */
  const [weekStart, setWeekStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    return d;
  });

  /* bookings by date */
  const bookingsByDate = useMemo(() => {
    const m: Record<string, CalBooking[]> = {};
    BOOKINGS.forEach(b => { (m[b.date]||=[]).push(b); });
    return m;
  }, []);

  const blocksByDate = useMemo(() => {
    const m: Record<string, BlockedSlot[]> = {};
    blockedSlots.forEach(b => { (m[b.date]||=[]).push(b); });
    return m;
  }, [blockedSlots]);

  /* upcoming events (next 30 days from today) */
  const upcoming = useMemo(() => {
    const todayStr = today.toISOString().slice(0,10);
    const future = new Date(); future.setDate(future.getDate()+30);
    const futureStr = future.toISOString().slice(0,10);
    return BOOKINGS
      .filter(b => b.date >= todayStr && b.date <= futureStr && b.status !== "cancelled" && b.status !== "no_show")
      .sort((a,b) => a.date.localeCompare(b.date))
      .slice(0,12);
  }, []);

  function prevMonth() { if (month===0) { setMonth(11); setYear(y=>y-1); } else setMonth(m=>m-1); }
  function nextMonth() { if (month===11) { setMonth(0);  setYear(y=>y+1); } else setMonth(m=>m+1); }

  function prevWeek() { const d = new Date(weekStart); d.setDate(d.getDate()-7); setWeekStart(d); }
  function nextWeek() { const d = new Date(weekStart); d.setDate(d.getDate()+7); setWeekStart(d); }

  function formatDateFull(str: string) {
    return new Date(str+"T00:00:00").toLocaleDateString("en-PH",{ weekday:"short", month:"short", day:"numeric" });
  }

  /* ── Sidebar ── */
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
              <button onClick={() => { setActiveNav(item.id); setSidebarOpen(false); if(item.id==="dashboard")onNavigate("admin-dashboard"); if(item.id==="bookings")onNavigate("admin-bookings"); if(item.id==="packages")onNavigate("admin-packages"); }}
                style={{ width:"100%", display:"flex", alignItems:"center", gap:"0.65rem", padding:"0.58rem 1.25rem", background:active?"rgba(240,236,227,0.07)":"transparent", border:"none", borderLeft:active?"2px solid rgba(240,236,227,0.5)":"2px solid transparent", color:active?"rgba(240,236,227,0.9)":"rgba(240,236,227,0.38)", cursor:"pointer", textAlign:"left" as const, transition:"all 0.15s" }}
                onMouseEnter={e=>{if(!active){e.currentTarget.style.background="rgba(255,255,255,0.03)";e.currentTarget.style.color="rgba(240,236,227,0.65)";}}} onMouseLeave={e=>{if(!active){e.currentTarget.style.background="transparent";e.currentTarget.style.color="rgba(240,236,227,0.38)";}}}
              >
                <span style={{ flexShrink:0, opacity:active?1:0.6 }}>{item.icon}</span>
                <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", fontWeight:500 }}>{item.label}</span>
              </button>
            </div>
          );
        })}
      </nav>
      <div style={{ padding:"0.75rem 1.25rem", borderTop:"1px solid rgba(255,255,255,0.05)" }}>
        <button onClick={()=>onNavigate("admin")} style={{ width:"100%", display:"flex", alignItems:"center", gap:"0.65rem", padding:"0.55rem 0", background:"none", border:"none", color:"rgba(240,236,227,0.28)", cursor:"pointer", transition:"color 0.15s" }}
          onMouseEnter={e=>{e.currentTarget.style.color="rgba(255,90,70,0.7)";}} onMouseLeave={e=>{e.currentTarget.style.color="rgba(240,236,227,0.28)";}}>
          <Icon id="logout" size={14}/><span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem" }}>Sign Out</span>
        </button>
      </div>
    </aside>
  );

  /* ── Month grid ── */
  const MonthView = () => {
    const total = daysInMonth(year, month);
    const firstDay = firstDayOfMonth(year, month);
    const cells: (number|null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= total; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);

    return (
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
        {/* day headers */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
          {DAYS.map(d => (
            <div key={d} style={{ padding:"0.55rem 0", textAlign:"center", fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.12em", color:"rgba(240,236,227,0.28)" }}>{d}</div>
          ))}
        </div>
        {/* cells */}
        <div style={{ flex:1, display:"grid", gridTemplateColumns:"repeat(7,1fr)", gridAutoRows:"1fr", overflow:"hidden" }}>
          {cells.map((day, i) => {
            if (!day) return <div key={i} style={{ background:"rgba(255,255,255,0.01)", border:"1px solid rgba(255,255,255,0.04)" }}/>;
            const dateStr = toDateStr(year, month, day);
            const dayBookings = bookingsByDate[dateStr] || [];
            const dayBlocks   = blocksByDate[dateStr]   || [];
            const today_      = isToday(year, month, day);
            const selected    = selectedDay === dateStr;
            return (
              <div key={i} onClick={() => setSelectedDay(selected ? null : dateStr)}
                style={{ border:"1px solid rgba(255,255,255,0.05)", padding:"0.4rem 0.35rem", cursor:"pointer", background:selected?"rgba(255,255,255,0.05)":today_?"rgba(100,180,255,0.04)":"transparent", transition:"background 0.15s", overflow:"hidden", display:"flex", flexDirection:"column", minHeight:0 }}
                onMouseEnter={e=>{if(!selected)(e.currentTarget as HTMLDivElement).style.background="rgba(255,255,255,0.03)";}} onMouseLeave={e=>{if(!selected)(e.currentTarget as HTMLDivElement).style.background=today_?"rgba(100,180,255,0.04)":"transparent";}}>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.52rem", letterSpacing:"0.06em", color:today_?"rgba(100,180,255,0.9)":"rgba(240,236,227,0.4)", marginBottom:"0.3rem", display:"flex", alignItems:"center", gap:"0.3rem" }}>
                  {today_ ? <span style={{ width:18, height:18, background:"rgba(100,180,255,0.2)", border:"1px solid rgba(100,180,255,0.4)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"0.48rem" }}>{day}</span> : day}
                </div>
                <div style={{ flex:1, overflow:"hidden" }}>
                  {dayBlocks.map(b => <BlockPill key={b.id} b={b}/>)}
                  {dayBookings.slice(0,3).map(b => <EventPill key={b.id} b={b} onClick={e=>{e.stopPropagation();onNavigate("admin-booking-detail");}}/>)}
                  {dayBookings.length > 3 && (
                    <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.36rem", letterSpacing:"0.08em", color:"rgba(240,236,227,0.28)", padding:"0.1rem 0.35rem" }}>+{dayBookings.length-3} more</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  /* ── Week view ── */
  const WeekView = () => {
    const days7: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      days7.push(d);
    }
    return (
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"auto" }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
          {days7.map((d, i) => {
            const t = isToday(d.getFullYear(), d.getMonth(), d.getDate());
            return (
              <div key={i} style={{ padding:"0.65rem 0.5rem", textAlign:"center", borderRight:"1px solid rgba(255,255,255,0.05)", background:t?"rgba(100,180,255,0.04)":"transparent" }}>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.28)" }}>{DAYS[d.getDay()]}</div>
                <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.1rem", letterSpacing:"0.06em", color:t?"rgba(100,180,255,0.9)":"rgba(240,236,227,0.65)", marginTop:"0.15rem" }}>{d.getDate()}</div>
              </div>
            );
          })}
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", flex:1 }}>
          {days7.map((d, i) => {
            const dateStr = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
            const bks = bookingsByDate[dateStr] || [];
            const blks = blocksByDate[dateStr] || [];
            return (
              <div key={i} style={{ borderRight:"1px solid rgba(255,255,255,0.05)", padding:"0.5rem 0.4rem", minHeight:200 }}>
                {blks.map(b => <BlockPill key={b.id} b={b}/>)}
                {bks.map(b => (
                  <button key={b.id} onClick={()=>onNavigate("admin-booking-detail")} style={{ width:"100%", display:"block", textAlign:"left" as const, padding:"0.4rem 0.5rem", marginBottom:4, background:STATUS_CFG[b.status].pill, border:"none", borderLeft:`2px solid ${STATUS_CFG[b.status].dot}`, cursor:"pointer", transition:"filter 0.12s", borderRadius:0 }}
                    onMouseEnter={e=>{e.currentTarget.style.filter="brightness(1.2)";}} onMouseLeave={e=>{e.currentTarget.style.filter="brightness(1)";}}>
                    <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.72rem", fontWeight:600, color:STATUS_CFG[b.status].color, marginBottom:2 }}>{b.client}</div>
                    <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.35)" }}>{b.startTime}</div>
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  /* ── Day view ── */
  const DayView = () => {
    const sd = selectedDay || toDateStr(year, month, today.getDate());
    const bks  = bookingsByDate[sd] || [];
    const blks = blocksByDate[sd]   || [];
    const d = new Date(sd+"T00:00:00");
    return (
      <div style={{ flex:1, padding:"1.5rem", overflowY:"auto" }}>
        <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"2rem", letterSpacing:"0.06em", marginBottom:"1.25rem", color:"rgba(240,236,227,0.75)" }}>
          {d.toLocaleDateString("en-PH",{ weekday:"long", month:"long", day:"numeric" }).toUpperCase()}
        </div>
        {blks.length===0 && bks.length===0 && (
          <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.9rem", color:"rgba(240,236,227,0.25)", padding:"3rem 0", textAlign:"center" }}>No events on this day.</div>
        )}
        {blks.map(b => (
          <div key={b.id} style={{ padding:"0.85rem 1rem", background:"rgba(255,90,70,0.05)", border:"1px solid rgba(255,90,70,0.15)", borderLeft:"3px solid rgba(255,90,70,0.5)", marginBottom:"0.6rem" }}>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.85rem", letterSpacing:"0.1em", color:"rgba(255,90,70,0.75)" }}>🚫 BLOCKED — {b.reason.toUpperCase()}</div>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.08em", color:"rgba(240,236,227,0.3)", marginTop:"0.3rem" }}>{b.startTime} – {b.endTime}</div>
          </div>
        ))}
        {bks.map(b => {
          const c = STATUS_CFG[b.status];
          return (
            <button key={b.id} onClick={()=>onNavigate("admin-booking-detail")} style={{ width:"100%", display:"block", textAlign:"left" as const, padding:"1rem 1.1rem", background:c.bg, border:`1px solid ${c.border}`, borderLeft:`3px solid ${c.dot}`, marginBottom:"0.6rem", cursor:"pointer", transition:"all 0.15s", borderRadius:0 }}
              onMouseEnter={e=>{e.currentTarget.style.filter="brightness(1.15)";}} onMouseLeave={e=>{e.currentTarget.style.filter="brightness(1)";}}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:"0.5rem" }}>
                <div>
                  <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"1rem", letterSpacing:"0.08em", color:"rgba(240,236,227,0.85)", marginBottom:"0.2rem" }}>{b.client}</div>
                  <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", color:"rgba(240,236,227,0.45)" }}>{b.event}</div>
                </div>
                <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.4rem", letterSpacing:"0.1em", color:c.color, padding:"0.2rem 0.5rem", background:c.pill, border:`1px solid ${c.border}`, whiteSpace:"nowrap", flexShrink:0 }}>{c.label.toUpperCase()}</span>
              </div>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.08em", color:"rgba(240,236,227,0.35)", marginTop:"0.5rem" }}>{b.startTime} – {b.endTime}</div>
            </button>
          );
        })}
      </div>
    );
  };

  /* ── List view ── */
  const ListView = () => {
    const sorted = BOOKINGS.filter(b=>b.status!=="cancelled"&&b.status!=="no_show").sort((a,b)=>a.date.localeCompare(b.date));
    let lastDate = "";
    return (
      <div style={{ flex:1, overflowY:"auto", padding:"1rem" }}>
        {sorted.map(b => {
          const showDate = b.date !== lastDate;
          lastDate = b.date;
          const c = STATUS_CFG[b.status];
          return (
            <div key={b.id}>
              {showDate && (
                <div style={{ padding:"0.65rem 0 0.35rem", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.14em", color:"rgba(240,236,227,0.35)", borderBottom:"1px solid rgba(255,255,255,0.06)", marginBottom:"0.5rem", marginTop:"0.75rem" }}>
                  {formatDateFull(b.date).toUpperCase()}
                </div>
              )}
              <button onClick={()=>onNavigate("admin-booking-detail")} style={{ width:"100%", display:"flex", alignItems:"center", gap:"1rem", padding:"0.7rem 0.85rem", background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)", marginBottom:"0.35rem", cursor:"pointer", textAlign:"left" as const, transition:"all 0.15s", borderRadius:0 }}
                onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.05)";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.02)";}}>
                <div style={{ width:4, alignSelf:"stretch", background:c.dot, flexShrink:0 }}/>
                <div style={{ flex:1 }}>
                  <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.88rem", fontWeight:600, color:"rgba(240,236,227,0.8)", marginBottom:"0.18rem" }}>{b.client}</div>
                  <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", color:"rgba(240,236,227,0.38)" }}>{b.event}</div>
                </div>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.38)", textAlign:"right" as const }}>
                  <div>{b.startTime}</div>
                  <div style={{ color:"rgba(240,236,227,0.22)", marginTop:"0.18rem" }}>–{b.endTime}</div>
                </div>
                <div style={{ padding:"0.2rem 0.55rem", background:c.pill, border:`1px solid ${c.border}` }}>
                  <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.08em", color:c.color }}>{c.label.toUpperCase()}</span>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    );
  };

  const viewLabel = { month:`${MONTHS[month]} ${year}`, week:`Week of ${weekStart.toLocaleDateString("en-PH",{month:"short",day:"numeric"})}`, day:"Day View", list:"All Bookings" }[view];

  return (
    <div style={{ display:"flex", height:"100vh", background:"#16181c", color:"#f0ece3", overflow:"hidden" }}>

      {/* desktop sidebar */}
      <div className="cal-sb" style={{ height:"100vh", display:"flex", flexDirection:"column" }}>{SidebarEl}</div>

      {/* mobile sidebar */}
      {sidebarOpen && (
        <div style={{ position:"fixed", inset:0, zIndex:300, display:"flex" }}>
          <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.6)", backdropFilter:"blur(4px)" }} onClick={()=>setSidebarOpen(false)}/>
          <div style={{ position:"relative", zIndex:1, width:220, height:"100%", display:"flex", flexDirection:"column" }}>{SidebarEl}</div>
        </div>
      )}

      {/* right */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", minWidth:0, overflow:"hidden" }}>

        {/* topbar */}
        <header style={{ height:58, background:"#1a1c21", borderBottom:"1px solid rgba(255,255,255,0.06)", display:"flex", alignItems:"center", padding:"0 1.25rem", gap:"0.75rem", flexShrink:0, zIndex:10 }}>
          <button className="cal-menu" onClick={()=>setSidebarOpen(true)} style={{ display:"none", background:"none", border:"none", color:"rgba(255,255,255,0.5)", cursor:"pointer", padding:4 }}><Icon id="menu" size={18}/></button>
          <div style={{ display:"flex", alignItems:"center", gap:"0.4rem" }}>
            <button onClick={()=>onNavigate("admin-dashboard")} style={{ background:"none",border:"none",fontFamily:"'Space Mono',monospace",fontSize:"0.46rem",letterSpacing:"0.14em",color:"rgba(255,255,255,0.25)",cursor:"pointer",padding:0,transition:"color 0.15s" }}
              onMouseEnter={e=>{e.currentTarget.style.color="rgba(255,255,255,0.55)";}} onMouseLeave={e=>{e.currentTarget.style.color="rgba(255,255,255,0.25)";}}>ADMIN</button>
            <Icon id="chevron-r" size={10} color="rgba(255,255,255,0.15)"/>
            <span style={{ fontFamily:"'Space Mono',monospace",fontSize:"0.46rem",letterSpacing:"0.14em",color:"rgba(255,255,255,0.55)" }}>CALENDAR</span>
          </div>
          <div style={{ flex:1 }}/>
          {/* BLOCK SCHEDULE */}
          <button onClick={()=>setShowBlockModal(true)} style={{ display:"flex", alignItems:"center", gap:"0.45rem", height:34, padding:"0 1rem", background:"rgba(255,90,70,0.1)", border:"1px solid rgba(255,90,70,0.25)", color:"rgba(255,90,70,0.85)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.14em", cursor:"pointer", borderRadius:0, transition:"all 0.15s" }}
            onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,90,70,0.18)";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,90,70,0.1)";}}>
            <Icon id="block" size={13} color="rgba(255,90,70,0.85)"/> BLOCK SCHEDULE
          </button>
          <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", padding:"0.35rem 0.75rem 0.35rem 0.4rem", border:"1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ width:26, height:26, background:"rgba(240,236,227,0.12)", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ fontFamily:"'Anton',sans-serif", fontSize:"0.7rem" }}>A</span>
            </div>
          </div>
        </header>

        {/* calendar shell */}
        <div style={{ flex:1, display:"flex", minHeight:0 }}>

          {/* center: controls + calendar */}
          <div style={{ flex:1, display:"flex", flexDirection:"column", minWidth:0 }}>

            {/* calendar toolbar */}
            <div style={{ padding:"0.75rem 1.25rem", background:"#1a1c21", borderBottom:"1px solid rgba(255,255,255,0.06)", display:"flex", alignItems:"center", gap:"0.75rem", flexWrap:"wrap", flexShrink:0 }}>
              {/* nav */}
              <div style={{ display:"flex", alignItems:"center", gap:"0.4rem" }}>
                <button onClick={view==="week"?prevWeek:prevMonth} style={{ width:32,height:32,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",color:"rgba(240,236,227,0.55)",cursor:"pointer",borderRadius:0,transition:"all 0.15s" }}
                  onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.09)";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.04)";}}>
                  <Icon id="chevron-l" size={13}/>
                </button>
                <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"1.05rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.8)", minWidth:200, textAlign:"center" as const }}>{viewLabel.toUpperCase()}</div>
                <button onClick={view==="week"?nextWeek:nextMonth} style={{ width:32,height:32,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",color:"rgba(240,236,227,0.55)",cursor:"pointer",borderRadius:0,transition:"all 0.15s" }}
                  onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.09)";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.04)";}}>
                  <Icon id="chevron-r" size={13}/>
                </button>
                <button onClick={()=>{setYear(today.getFullYear());setMonth(today.getMonth());}} style={{ height:32,padding:"0 0.75rem",background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",color:"rgba(240,236,227,0.45)",fontFamily:"'Space Mono',monospace",fontSize:"0.44rem",letterSpacing:"0.1em",cursor:"pointer",borderRadius:0,transition:"all 0.15s" }}
                  onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.09)";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.04)";}}>TODAY</button>
              </div>
              <div style={{ flex:1 }}/>
              {/* view toggles */}
              <div style={{ display:"flex", border:"1px solid rgba(255,255,255,0.08)" }}>
                {(["month","week","day","list"] as CalView[]).map(v => (
                  <button key={v} onClick={()=>setView(v)}
                    style={{ height:32,padding:"0 0.85rem",background:view===v?"rgba(240,236,227,0.1)":"transparent",border:"none",borderRight:v!=="list"?"1px solid rgba(255,255,255,0.08)":undefined,color:view===v?"rgba(240,236,227,0.9)":"rgba(240,236,227,0.38)",fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:"0.68rem",letterSpacing:"0.14em",cursor:"pointer",transition:"all 0.15s" }}>
                    {v.toUpperCase()}
                  </button>
                ))}
              </div>
              {/* legend */}
              <div style={{ display:"flex", gap:"0.85rem", flexWrap:"wrap" }}>
                {(["under_review","confirmed","pending","requires_changes"] as BookingStatus[]).map(s => {
                  const c = STATUS_CFG[s];
                  return (
                    <div key={s} style={{ display:"flex", alignItems:"center", gap:"0.35rem" }}>
                      <div style={{ width:8, height:8, borderRadius:"50%", background:c.dot }}/>
                      <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.08em", color:"rgba(240,236,227,0.3)" }}>{c.label.toUpperCase()}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* calendar body */}
            <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
              {view==="month" && <MonthView/>}
              {view==="week"  && <WeekView/>}
              {view==="day"   && <DayView/>}
              {view==="list"  && <ListView/>}
            </div>

          </div>

          {/* right: upcoming events panel */}
          <div style={{ width:280, background:"#1a1c21", borderLeft:"1px solid rgba(255,255,255,0.06)", display:"flex", flexDirection:"column", flexShrink:0, overflow:"hidden" }} className="cal-panel">
            <div style={{ padding:"1rem 1rem 0.75rem", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.16em", color:"rgba(240,236,227,0.45)" }}>UPCOMING EVENTS</div>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.1em", color:"rgba(240,236,227,0.22)", marginTop:"0.25rem" }}>NEXT 30 DAYS</div>
            </div>
            <div style={{ flex:1, overflowY:"auto", scrollbarWidth:"thin", scrollbarColor:"rgba(255,255,255,0.08) transparent" }}>
              {upcoming.length === 0 && (
                <div style={{ padding:"2rem 1rem", fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(240,236,227,0.22)", textAlign:"center" }}>No upcoming events.</div>
              )}
              {upcoming.map((b, i) => {
                const c = STATUS_CFG[b.status];
                const d = new Date(b.date+"T00:00:00");
                const isFirst = i===0 || upcoming[i-1].date !== b.date;
                return (
                  <div key={b.id}>
                    {isFirst && (
                      <div style={{ padding:"0.65rem 1rem 0.3rem", fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.12em", color:"rgba(240,236,227,0.28)", borderBottom:"1px solid rgba(255,255,255,0.04)", background:"rgba(255,255,255,0.01)" }}>
                        {d.toLocaleDateString("en-PH",{weekday:"short",month:"short",day:"numeric"}).toUpperCase()}
                      </div>
                    )}
                    <button onClick={()=>onNavigate("admin-booking-detail")} style={{ width:"100%", display:"block", textAlign:"left" as const, padding:"0.65rem 1rem", borderBottom:"1px solid rgba(255,255,255,0.04)", background:"transparent", border:"none", borderLeft:"3px solid transparent", borderLeftColor:c.dot, cursor:"pointer", transition:"background 0.12s", borderRadius:0 }}
                      onMouseEnter={e=>{(e.currentTarget as HTMLButtonElement).style.background="rgba(255,255,255,0.04)";}} onMouseLeave={e=>{(e.currentTarget as HTMLButtonElement).style.background="transparent";}}>
                      <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", fontWeight:600, color:"rgba(240,236,227,0.75)", marginBottom:"0.15rem", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{b.client}</div>
                      <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.72rem", color:"rgba(240,236,227,0.38)", marginBottom:"0.3rem", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{b.event}</div>
                      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:"0.5rem" }}>
                        <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.4rem", letterSpacing:"0.06em", color:"rgba(240,236,227,0.3)", display:"flex", alignItems:"center", gap:"0.3rem" }}>
                          <Icon id="clock" size={10} color="rgba(240,236,227,0.25)"/>{b.startTime}
                        </span>
                        <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.36rem", letterSpacing:"0.06em", color:c.color, padding:"0.1rem 0.4rem", background:c.pill }}>{c.label.toUpperCase()}</span>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>

      {showBlockModal && (
        <BlockModal onClose={()=>setShowBlockModal(false)} onSave={(s)=>setBlockedSlots(prev=>[...prev,{...s,id:Date.now().toString()}])}/>
      )}

      <style>{`
        input[type=date],input[type=time]{color-scheme:dark;border-radius:0!important;}
        input::placeholder{color:rgba(240,236,227,0.2);}
        ::-webkit-scrollbar{width:4px;height:4px;} ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.08);}
        @keyframes cal-fadein{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}
        .cal-sb{display:flex;}
        @media(max-width:960px){.cal-sb{display:none!important;}.cal-menu{display:flex!important;}}
        @media(max-width:700px){.cal-panel{display:none!important;}}
      `}</style>
    </div>
  );
}
