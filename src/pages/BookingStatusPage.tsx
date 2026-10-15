import { useState } from "react";
import logoImg from "@/imports/image-2.png";

/* ══════════════════════════════════════════
   TYPES & MOCK DATA
══════════════════════════════════════════ */
type BookingStatus =
  | "pending"
  | "under_review"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "requires_changes";

interface TimelineStep {
  id: string;
  label: string;
  sublabel?: string;
  date?: string;
}

interface MockBooking {
  ref: string;
  contact: string;
  status: BookingStatus;
  clientName: string;
  celebrantName: string;
  eventType: string;
  date: string;
  time: string;
  packageName: string;
  location: string;
  transport: string;
  estimatedTotal: string;
  submittedDate: string;
  reviewNote?: string;
  changesNote?: string;
  changesRequest?: string;
}

const MOCK_DB: MockBooking[] = [
  {
    ref: "PS-20260930-0001",
    contact: "09500793536",
    status: "under_review",
    clientName: "Rhona Gabiana",
    celebrantName: "Rhona Cristal",
    eventType: "Debut",
    date: "August 30, 2026",
    time: "5:30 PM – 7:30 PM",
    packageName: "4R Standee",
    location: "Miners Ugong Covered Court, Valenzuela City",
    transport: "FREE",
    estimatedTotal: "₱2,500",
    submittedDate: "August 25",
    reviewNote: "We have received your request and are confirming availability.",
  },
  {
    ref: "PS-20261015-0002",
    contact: "09171234567",
    status: "confirmed",
    clientName: "Maricel Santos",
    celebrantName: "Maricel Santos",
    eventType: "Birthday",
    date: "October 15, 2026",
    time: "4:00 PM – 7:00 PM",
    packageName: "Strip with Message Magnet",
    location: "123 Katipunan Ave, Quezon City",
    transport: "FREE",
    estimatedTotal: "₱3,500",
    submittedDate: "September 20",
  },
  {
    ref: "PS-20261120-0003",
    contact: "09281112233",
    status: "requires_changes",
    clientName: "Jessa Reyes",
    celebrantName: "Jessa Reyes",
    eventType: "Wedding",
    date: "November 20, 2026",
    time: "5:00 PM – 8:00 PM",
    packageName: "4R Magnet",
    location: "Villa Isabela Events Place, Antipolo",
    transport: "₱300+",
    estimatedTotal: "₱3,800+",
    submittedDate: "October 5",
    changesNote: "Our team has requested an update to your booking details.",
    changesRequest: "Your selected date has limited availability due to another booking nearby. Please confirm if you'd like to adjust the time slot to 3:00 PM – 6:00 PM, or choose an alternate date.",
  },
  {
    ref: "PS-20260801-0004",
    contact: "09991234567",
    status: "completed",
    clientName: "Ben Dela Cruz",
    celebrantName: "Ben Dela Cruz",
    eventType: "Graduation",
    date: "August 1, 2026",
    time: "2:00 PM – 4:00 PM",
    packageName: "Strip Bookmark Standee",
    location: "SM City Fairview, Quezon City",
    transport: "FREE",
    estimatedTotal: "₱2,500",
    submittedDate: "July 10",
  },
  {
    ref: "PS-20261201-0005",
    contact: "09651112222",
    status: "pending",
    clientName: "Ana Lim",
    celebrantName: "Ana Lim",
    eventType: "Anniversary",
    date: "December 1, 2026",
    time: "6:00 PM – 9:00 PM",
    packageName: "Strip with Message Non-Magnet",
    location: "Makati Shangri-La, Pasay",
    transport: "FREE",
    estimatedTotal: "₱3,000",
    submittedDate: "November 10",
  },
  {
    ref: "PS-20261010-0006",
    contact: "09101234321",
    status: "cancelled",
    clientName: "Carlo Perez",
    celebrantName: "Carlo Perez",
    eventType: "Corporate Event",
    date: "October 10, 2026",
    time: "8:00 AM – 12:00 PM",
    packageName: "4R Standee",
    location: "Pasig, Metro Manila",
    transport: "FREE",
    estimatedTotal: "₱2,500",
    submittedDate: "September 5",
  },
];

/* ══════════════════════════════════════════
   STATUS CONFIG
══════════════════════════════════════════ */
const STATUS_CONFIG: Record<BookingStatus, { label: string; color: string; bg: string; border: string; dot: string }> = {
  pending:          { label:"PENDING",          color:"rgba(255,200,80,0.9)",  bg:"rgba(255,200,80,0.06)",  border:"rgba(255,200,80,0.25)",  dot:"rgba(255,200,80,0.9)"  },
  under_review:     { label:"UNDER REVIEW",     color:"rgba(100,180,255,0.9)", bg:"rgba(100,180,255,0.06)", border:"rgba(100,180,255,0.25)", dot:"rgba(100,180,255,0.9)" },
  confirmed:        { label:"CONFIRMED",        color:"rgba(100,220,130,0.9)", bg:"rgba(100,220,130,0.06)", border:"rgba(100,220,130,0.25)", dot:"rgba(100,220,130,0.9)" },
  completed:        { label:"COMPLETED",        color:"rgba(255,255,255,0.7)", bg:"rgba(255,255,255,0.04)", border:"rgba(255,255,255,0.18)", dot:"rgba(255,255,255,0.7)" },
  cancelled:        { label:"CANCELLED",        color:"rgba(255,90,90,0.85)",  bg:"rgba(255,90,90,0.05)",   border:"rgba(255,90,90,0.22)",   dot:"rgba(255,90,90,0.85)"  },
  requires_changes: { label:"REQUIRES CHANGES", color:"rgba(255,140,60,0.9)",  bg:"rgba(255,140,60,0.06)",  border:"rgba(255,140,60,0.25)",  dot:"rgba(255,140,60,0.9)"  },
};

function getTimeline(status: BookingStatus): TimelineStep[] {
  const steps: TimelineStep[] = [
    { id:"submitted",     label:"BOOKING SUBMITTED", sublabel:"Request received" },
    { id:"under_review",  label:"UNDER REVIEW",       sublabel:"Checking availability" },
    { id:"confirmed",     label:"CONFIRMED",           sublabel:"Slot secured" },
    { id:"completed",     label:"COMPLETED",           sublabel:"Event done" },
  ];
  return steps;
}

function getStepState(stepId: string, status: BookingStatus): "done" | "current" | "future" | "error" {
  const order = ["submitted","under_review","confirmed","completed"];
  const currentMap: Record<BookingStatus, string> = {
    pending:          "submitted",
    under_review:     "under_review",
    confirmed:        "confirmed",
    completed:        "completed",
    cancelled:        "cancelled",
    requires_changes: "under_review",
  };
  if (status === "cancelled") return stepId === "submitted" ? "done" : "error";
  const current = currentMap[status];
  const stepIdx = order.indexOf(stepId);
  const currIdx = order.indexOf(current);
  if (stepIdx < currIdx) return "done";
  if (stepIdx === currIdx) return "current";
  return "future";
}

/* ══════════════════════════════════════════
   COMPONENTS
══════════════════════════════════════════ */
function StatusBadge({ status, large }: { status: BookingStatus; large?: boolean }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <div style={{
      display:"inline-flex", alignItems:"center", gap:"0.5rem",
      padding: large ? "0.55rem 1rem" : "0.3rem 0.7rem",
      border:`1px solid ${cfg.border}`,
      background: cfg.bg,
    }}>
      <div style={{ width: large ? 9 : 7, height: large ? 9 : 7, borderRadius:"50%", background:cfg.dot, flexShrink:0,
        animation: status === "under_review" || status === "pending" ? "st-dot 2s ease-in-out infinite" : "none",
        boxShadow: status === "under_review" || status === "pending" ? `0 0 0 0 ${cfg.dot}` : "none",
      }} />
      <span style={{ fontFamily:"'Space Mono',monospace", fontSize: large ? "0.58rem" : "0.44rem", letterSpacing:"0.14em", color:cfg.color }}>
        {cfg.label}
      </span>
    </div>
  );
}

function Timeline({ status, submittedDate }: { status: BookingStatus; submittedDate: string }) {
  const steps = getTimeline(status);

  return (
    <div>
      <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.16em", color:"rgba(255,255,255,0.28)", marginBottom:"1.25rem" }}>BOOKING TIMELINE</div>

      {/* desktop horizontal */}
      <div className="timeline-h" style={{ position:"relative" }}>
        {/* connecting track */}
        <div style={{ position:"absolute", top:14, left:"calc(7%)", right:"calc(7%)", height:1, background:"rgba(255,255,255,0.08)", zIndex:0 }} />

        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", position:"relative", zIndex:1 }}>
          {steps.map((step) => {
            const state = getStepState(step.id, status);
            const isCurrent = state === "current";
            const isDone = state === "done";
            const isError = state === "error";

            const nodeColor = isDone ? "#6ddc82"
              : isCurrent ? STATUS_CONFIG[status].dot
              : isError ? "rgba(255,90,90,0.6)"
              : "rgba(255,255,255,0.12)";
            const labelColor = isDone || isCurrent ? "#fff" : "rgba(255,255,255,0.28)";

            return (
              <div key={step.id} style={{ display:"flex", flexDirection:"column", alignItems:"center", textAlign:"center", padding:"0 0.25rem" }}>
                {/* node */}
                <div style={{
                  width:28, height:28,
                  border: isCurrent ? `2px solid ${nodeColor}` : `1.5px solid ${isDone ? "rgba(100,220,130,0.4)" : isError ? "rgba(255,90,90,0.3)" : "rgba(255,255,255,0.12)"}`,
                  background: isDone ? "rgba(100,220,130,0.12)" : "transparent",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  marginBottom:"0.75rem",
                  flexShrink:0,
                  position:"relative",
                }}>
                  {isDone && <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="#6ddc82" strokeWidth="2"><polyline points="1.5,5.5 4.5,8.5 9.5,2.5"/></svg>}
                  {isCurrent && <div style={{ width:10, height:10, borderRadius:"50%", background:nodeColor, animation:"st-dot 2s ease-in-out infinite", boxShadow:`0 0 0 0 ${nodeColor}` }} />}
                  {state === "future" && <div style={{ width:6, height:6, borderRadius:"50%", background:"rgba(255,255,255,0.12)" }} />}
                  {isError && <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="rgba(255,90,90,0.7)" strokeWidth="1.8"><line x1="2" y1="2" x2="8" y2="8"/><line x1="8" y1="2" x2="2" y2="8"/></svg>}
                </div>

                <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.1em", color: labelColor, lineHeight:1.4, marginBottom:"0.2rem" }}>
                  {step.label}
                </span>
                {step.id === "submitted" && (
                  <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.06em", color:"rgba(255,255,255,0.22)" }}>{submittedDate}</span>
                )}
                {isCurrent && (
                  <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.06em", color: STATUS_CONFIG[status].color }}>Current</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* mobile vertical */}
      <div className="timeline-v" style={{ display:"none" }}>
        {steps.map((step, idx) => {
          const state = getStepState(step.id, status);
          const isCurrent = state === "current";
          const isDone = state === "done";
          const isError = state === "error";
          const isLast = idx === steps.length - 1;
          const nodeColor = isDone ? "#6ddc82" : isCurrent ? STATUS_CONFIG[status].dot : isError ? "rgba(255,90,90,0.6)" : "rgba(255,255,255,0.12)";

          return (
            <div key={step.id} style={{ display:"flex", gap:"1rem", paddingBottom: isLast ? 0 : "1.25rem", position:"relative" }}>
              {/* vertical line */}
              {!isLast && <div style={{ position:"absolute", left:13, top:28, bottom:0, width:1, background:"rgba(255,255,255,0.08)" }} />}

              <div style={{ width:28, height:28, border: isCurrent ? `2px solid ${nodeColor}` : `1.5px solid ${isDone ? "rgba(100,220,130,0.35)" : "rgba(255,255,255,0.1)"}`, background: isDone ? "rgba(100,220,130,0.08)" : "transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                {isDone && <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="#6ddc82" strokeWidth="2"><polyline points="1.5,5.5 4.5,8.5 9.5,2.5"/></svg>}
                {isCurrent && <div style={{ width:9, height:9, borderRadius:"50%", background:nodeColor }} />}
                {state === "future" && <div style={{ width:6, height:6, borderRadius:"50%", background:"rgba(255,255,255,0.1)" }} />}
                {isError && <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="rgba(255,90,90,0.6)" strokeWidth="1.8"><line x1="2" y1="2" x2="8" y2="8"/><line x1="8" y1="2" x2="2" y2="8"/></svg>}
              </div>

              <div style={{ paddingTop:4 }}>
                <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.1em", color: isDone || isCurrent ? "#fff" : "rgba(255,255,255,0.28)", marginBottom:"0.15rem" }}>{step.label}</div>
                {step.id === "submitted" && <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", color:"rgba(255,255,255,0.25)" }}>{submittedDate}</div>}
                {isCurrent && <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", color:STATUS_CONFIG[status].color }}>Current</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DetailRow({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div style={{ display:"flex", gap:"0.75rem", paddingBottom:"0.75rem", marginBottom:"0.75rem", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
      <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.25)", width:100, flexShrink:0, paddingTop:"0.12rem" }}>{label}</span>
      <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.88rem", color: accent ?? "rgba(255,255,255,0.75)", lineHeight:1.4 }}>{value}</span>
    </div>
  );
}

/* ══════════════════════════════════════════
   RESULT PANEL
══════════════════════════════════════════ */
function BookingResult({ booking, onReset }: { booking: MockBooking; onReset: () => void }) {
  const cfg = STATUS_CONFIG[booking.status];
  const isChanges = booking.status === "requires_changes";
  const isCancelled = booking.status === "cancelled";

  return (
    <div style={{ animation:"st-fadein 0.35s ease-out" }}>

      {/* requires changes alert */}
      {isChanges && (
        <div style={{ border:`2px solid ${cfg.border}`, background:cfg.bg, padding:"1.5rem", marginBottom:"1.75rem", position:"relative", overflow:"hidden" }}>
          <div style={{ position:"absolute", top:"50%", right:"-0.5rem", transform:"translateY(-50%)", fontFamily:"'Anton',sans-serif", fontSize:"5rem", color:"rgba(255,140,60,0.04)", pointerEvents:"none", userSelect:"none", lineHeight:1 }}>!</div>
          <div style={{ position:"relative", zIndex:1 }}>
            <div style={{ display:"flex", alignItems:"center", gap:"0.6rem", marginBottom:"0.75rem" }}>
              <div style={{ width:32, height:32, border:`1.5px solid ${cfg.border}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={cfg.color} strokeWidth="1.5"><circle cx="7" cy="7" r="6"/><line x1="7" y1="4" x2="7" y2="7.5"/><line x1="7" y1="10" x2="7.01" y2="10" strokeWidth="2"/></svg>
              </div>
              <h3 style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.15rem", letterSpacing:"0.04em", color:cfg.color, margin:0 }}>PLEASE REVIEW YOUR BOOKING.</h3>
            </div>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", lineHeight:1.65, color:`rgba(255,140,60,0.7)`, margin:"0 0 1rem" }}>
              {booking.changesNote}
            </p>
            {booking.changesRequest && (
              <div style={{ background:"rgba(255,140,60,0.04)", border:`1px solid rgba(255,140,60,0.15)`, padding:"0.85rem 1rem", marginBottom:"1rem" }}>
                <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", lineHeight:1.65, color:"rgba(255,255,255,0.45)", margin:0 }}>{booking.changesRequest}</p>
              </div>
            )}
            <button style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.78rem", letterSpacing:"0.16em", padding:"0.55rem 1.25rem", background:cfg.color, color:"#111", border:"none", cursor:"pointer", display:"inline-flex", alignItems:"center", gap:"0.45rem", transition:"opacity 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.opacity="0.85"; }}
              onMouseLeave={e => { e.currentTarget.style.opacity="1"; }}>
              VIEW REQUEST
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3,2 7,5 3,8"/></svg>
            </button>
          </div>
        </div>
      )}

      {/* cancelled banner */}
      {isCancelled && (
        <div style={{ border:"1px solid rgba(255,90,90,0.2)", background:"rgba(255,90,90,0.04)", padding:"1rem 1.25rem", marginBottom:"1.75rem", display:"flex", alignItems:"center", gap:"0.6rem" }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="rgba(255,90,90,0.7)" strokeWidth="1.5"><circle cx="7" cy="7" r="6"/><line x1="4" y1="4" x2="10" y2="10"/><line x1="10" y1="4" x2="4" y2="10"/></svg>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(255,90,90,0.7)", margin:0 }}>This booking has been cancelled. Please submit a new booking request if needed.</p>
        </div>
      )}

      {/* reference + status header */}
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:"1rem", flexWrap:"wrap", marginBottom:"1.75rem" }}>
        <div>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.28)", marginBottom:"0.35rem" }}>BOOKING REFERENCE</div>
          <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(1.25rem,3vw,1.75rem)", letterSpacing:"0.08em" }}>{booking.ref}</div>
        </div>
        <StatusBadge status={booking.status} large />
      </div>

      {/* timeline */}
      <div style={{ border:"1px solid rgba(255,255,255,0.08)", background:"rgba(255,255,255,0.015)", padding:"1.5rem", marginBottom:"1.75rem" }}>
        <Timeline status={booking.status} submittedDate={booking.submittedDate} />
      </div>

      {/* two-col: details + review note */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1rem", marginBottom:"1.75rem" }} className="result-detail-grid">
        {/* booking details */}
        <div style={{ border:"1px solid rgba(255,255,255,0.08)", padding:"1.25rem" }}>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.16em", color:"rgba(255,255,255,0.28)", marginBottom:"1rem" }}>BOOKING DETAILS</div>
          <DetailRow label="CLIENT" value={booking.clientName} />
          <DetailRow label="EVENT" value={`${booking.celebrantName}${booking.eventType ? `'s ${booking.eventType}` : ""}`} />
          <DetailRow label="DATE" value={booking.date} />
          <DetailRow label="TIME" value={booking.time} />
          <DetailRow label="PACKAGE" value={booking.packageName} />
          <DetailRow label="LOCATION" value={booking.location} />
          <DetailRow label="TRANSPORT" value={booking.transport}
            accent={booking.transport === "FREE" ? "#6ddc82" : "rgba(255,190,80,0.85)"} />
          <DetailRow label="TOTAL" value={booking.estimatedTotal} accent="#fff" />
        </div>

        {/* status note */}
        <div style={{ display:"flex", flexDirection:"column", gap:"0.85rem" }}>
          <div style={{ border:"1px solid rgba(255,255,255,0.08)", padding:"1.25rem", flex:1 }}>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.16em", color:"rgba(255,255,255,0.28)", marginBottom:"0.85rem" }}>STATUS DETAILS</div>
            <StatusBadge status={booking.status} />
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", lineHeight:1.65, color:"rgba(255,255,255,0.38)", margin:"0.85rem 0 0" }}>
              {booking.status === "pending" && "Your request has been received. We'll begin reviewing it shortly."}
              {booking.status === "under_review" && (booking.reviewNote ?? "Our team is currently reviewing your request and confirming date availability.")}
              {booking.status === "confirmed" && "Your booking is confirmed! We'll send you the complete details closer to your event date."}
              {booking.status === "completed" && "This booking has been completed. Thank you for choosing Perfect Shots Photobooth PH!"}
              {booking.status === "cancelled" && "This booking was cancelled. You may submit a new booking if you'd like."}
              {booking.status === "requires_changes" && "Please review the update request from our team above."}
            </p>
          </div>

          <div style={{ border:"1px solid rgba(255,255,255,0.07)", padding:"1rem 1.25rem", background:"rgba(255,255,255,0.01)" }}>
            <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.08em", color:"rgba(255,255,255,0.22)", lineHeight:1.8, margin:0 }}>
              ✦ Confirmation sent via SMS or Viber<br/>
              ✦ Do not pay until booking is confirmed<br/>
              ✦ Team responds within 24 hours
            </p>
          </div>
        </div>
      </div>

      {/* search again */}
      <button
        onClick={onReset}
        style={{ background:"none", border:"1px solid rgba(255,255,255,0.14)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.78rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.45)", padding:"0.6rem 1.25rem", cursor:"pointer", display:"inline-flex", alignItems:"center", gap:"0.45rem", transition:"all 0.18s" }}
        onMouseEnter={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.35)"; e.currentTarget.style.color="rgba(255,255,255,0.8)"; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.14)"; e.currentTarget.style.color="rgba(255,255,255,0.45)"; }}
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="7,1 3,5 7,9"/></svg>
        CHECK ANOTHER BOOKING
      </button>
    </div>
  );
}

/* ══════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════ */
export default function BookingStatusPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [ref, setRef] = useState("");
  const [contact, setContact] = useState("");
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MockBooking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refTouched, setRefTouched] = useState(false);
  const [contactTouched, setContactTouched] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setRefTouched(true);
    setContactTouched(true);
    if (!ref.trim() || !contact.trim()) return;
    setLoading(true);
    setError(null);

    /* simulate network delay */
    setTimeout(() => {
      const found = MOCK_DB.find(
        b => b.ref.toUpperCase() === ref.trim().toUpperCase() && b.contact === contact.trim().replace(/\s|-/g,"")
      );
      if (found) {
        setResult(found);
        setSearched(true);
      } else {
        setError("No booking found. Please check your reference number and contact number.");
        setResult(null);
      }
      setLoading(false);
    }, 900);
  }

  function reset() {
    setResult(null);
    setSearched(false);
    setError(null);
    setRef(""); setContact("");
    setRefTouched(false); setContactTouched(false);
  }

  const NAV = ["Home","Packages","Layouts","Samples","How It Works","Feedback","FAQ"];

  return (
    <div style={{ background:"#111010", color:"#f0ece3", minHeight:"100vh", overflowX:"hidden" }}>

      {/* header */}
      <header style={{ position:"sticky", top:0, zIndex:200, background:"rgba(17,16,16,0.95)", backdropFilter:"blur(14px)", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
        <div style={{ maxWidth:1280, margin:"0 auto", padding:"0 1.5rem", display:"flex", alignItems:"center", justifyContent:"space-between", height:70 }}>
          <button onClick={() => onNavigate("home")} style={{ background:"none", border:"none", cursor:"pointer", padding:0 }}>
            <img src={logoImg} alt="Perfect Shots Photobooth PH" style={{ height:48, width:"auto", objectFit:"contain" }} />
          </button>
          <nav style={{ display:"flex", gap:"1.5rem", alignItems:"center" }} className="hidden lg:flex">
            {NAV.map(l => (
              <button key={l} onClick={() => {
                if (l==="Home") onNavigate("home");
                else if (l==="Packages") onNavigate("packages");
                else if (l==="Layouts") onNavigate("layouts");
                else if (l==="Samples") onNavigate("samples");
                else if (l==="How It Works") onNavigate("how-it-works");
              }} style={{ background:"none", border:"none", fontSize:"0.72rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.5)", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontWeight:500, padding:0 }}>
                {l.toUpperCase()}
              </button>
            ))}
          </nav>
          <div style={{ display:"flex", gap:"0.75rem", alignItems:"center" }}>
            <button onClick={() => onNavigate("booking")} style={{ background:"#fff", color:"#111", padding:"0.5rem 1.4rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.82rem", letterSpacing:"0.15em", border:"none", cursor:"pointer" }}>
              BOOK NOW
            </button>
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
              <button key={l} onClick={() => { setMenuOpen(false); if (l==="Home") onNavigate("home"); if (l==="Packages") onNavigate("packages"); if (l==="Layouts") onNavigate("layouts"); if (l==="Samples") onNavigate("samples"); }}
                style={{ display:"block", width:"100%", textAlign:"left", background:"none", border:"none", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"1.4rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.6)", cursor:"pointer", padding:"0.6rem 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* hero + form */}
      <section className="halftone-bg" style={{ padding:"5rem 1.5rem 4rem", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", top:"10%", right:"5%", opacity:0.08, pointerEvents:"none" }}>
          <svg width="80" height="80" viewBox="0 0 60 60" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
            <line x1="5" y1="5" x2="55" y2="55"/><line x1="55" y1="5" x2="5" y2="55"/>
          </svg>
        </div>
        <div style={{ position:"absolute", bottom:"15%", left:"4%", opacity:0.1, pointerEvents:"none" }}>
          <svg width="50" height="50" viewBox="0 0 40 40" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
            <line x1="20" y1="2" x2="20" y2="38"/><line x1="2" y1="20" x2="38" y2="20"/>
            <line x1="7" y1="7" x2="33" y2="33"/><line x1="33" y1="7" x2="7" y2="33"/>
          </svg>
        </div>

        <div style={{ maxWidth:680, margin:"0 auto" }}>
          {/* title */}
          {!searched && (
            <div style={{ textAlign:"center", marginBottom:"3rem" }}>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.52rem", letterSpacing:"0.22em", color:"rgba(255,255,255,0.28)", marginBottom:"0.75rem" }}>
                PERFECT SHOTS PHOTOBOOTH PH
              </div>
              <h1 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(3rem,9vw,7rem)", lineHeight:0.88, letterSpacing:"0.02em", marginBottom:"1rem" }}>
                <span style={{ display:"block" }}>CHECK YOUR</span>
                <span style={{ display:"block", WebkitTextStroke:"2px #fff", color:"transparent" }}>BOOKING</span>
                <span style={{ display:"block", background:"#fff", color:"#111", padding:"0 0.08em", width:"fit-content", margin:"0 auto" }}>.</span>
              </h1>
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.95rem", color:"rgba(255,255,255,0.38)", marginTop:"1rem" }}>
                No account needed.
              </p>
            </div>
          )}

          {/* search form — always visible */}
          {!searched && (
            <form onSubmit={handleSearch}>
              <div style={{ background:"rgba(255,255,255,0.025)", border:"1px solid rgba(255,255,255,0.08)", padding:"2rem" }}>
                {/* reference */}
                <div style={{ marginBottom:"1.25rem" }}>
                  <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.38)", marginBottom:"0.5rem" }}>
                    BOOKING REFERENCE <span style={{ color:"rgba(255,120,120,0.8)" }}>*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. PS-20260930-0001"
                    value={ref}
                    onChange={e => setRef(e.target.value)}
                    onBlur={() => setRefTouched(true)}
                    style={{ width:"100%", height:52, background:"rgba(255,255,255,0.04)", border: refTouched && !ref.trim() ? "1px solid rgba(255,90,90,0.5)" : "1px solid rgba(255,255,255,0.1)", color:"#f0ece3", fontFamily:"'DM Sans',sans-serif", fontSize:"0.95rem", padding:"0 1rem", outline:"none", boxSizing:"border-box", letterSpacing:"0.04em", transition:"border-color 0.15s" }}
                    onFocus={e => { e.target.style.borderColor="rgba(255,255,255,0.35)"; }}
                    onBlurCapture={e => { e.target.style.borderColor = refTouched && !ref.trim() ? "rgba(255,90,90,0.5)" : "rgba(255,255,255,0.1)"; }}
                  />
                  {refTouched && !ref.trim() && <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.08em", color:"rgba(255,100,100,0.75)", marginTop:"0.4rem" }}>Booking reference is required.</p>}
                </div>

                {/* contact */}
                <div style={{ marginBottom:"1.75rem" }}>
                  <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.38)", marginBottom:"0.5rem" }}>
                    CONTACT NUMBER <span style={{ color:"rgba(255,120,120,0.8)" }}>*</span>
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    placeholder="e.g. 09500793536"
                    value={contact}
                    onChange={e => setContact(e.target.value)}
                    onBlur={() => setContactTouched(true)}
                    style={{ width:"100%", height:52, background:"rgba(255,255,255,0.04)", border: contactTouched && !contact.trim() ? "1px solid rgba(255,90,90,0.5)" : "1px solid rgba(255,255,255,0.1)", color:"#f0ece3", fontFamily:"'DM Sans',sans-serif", fontSize:"0.95rem", padding:"0 1rem", outline:"none", boxSizing:"border-box", transition:"border-color 0.15s" }}
                    onFocus={e => { e.target.style.borderColor="rgba(255,255,255,0.35)"; }}
                    onBlurCapture={e => { e.target.style.borderColor = contactTouched && !contact.trim() ? "rgba(255,90,90,0.5)" : "rgba(255,255,255,0.1)"; }}
                  />
                  {contactTouched && !contact.trim() && <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.08em", color:"rgba(255,100,100,0.75)", marginTop:"0.4rem" }}>Contact number is required.</p>}
                  <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.72rem", color:"rgba(255,255,255,0.2)", marginTop:"0.35rem" }}>Enter the contact number you used when booking.</p>
                </div>

                {/* error */}
                {error && (
                  <div style={{ display:"flex", alignItems:"flex-start", gap:"0.55rem", marginBottom:"1.25rem", padding:"0.8rem 1rem", border:"1px solid rgba(255,80,80,0.22)", background:"rgba(255,80,80,0.04)" }}>
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="rgba(255,100,100,0.7)" strokeWidth="1.3" style={{ flexShrink:0, marginTop:1 }}><circle cx="6.5" cy="6.5" r="5.5"/><line x1="6.5" y1="4" x2="6.5" y2="7"/><line x1="6.5" y1="9" x2="6.51" y2="9" strokeWidth="1.8"/></svg>
                    <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(255,120,120,0.8)", margin:0, lineHeight:1.55 }}>{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  style={{ width:"100%", height:56, background:"#fff", border:"none", fontFamily:"'Anton',sans-serif", fontSize:"1rem", letterSpacing:"0.14em", color:"#111", cursor: loading ? "wait" : "pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:"0.6rem", transition:"background 0.18s" }}
                  onMouseEnter={e => { if (!loading) e.currentTarget.style.background="#e8e4dc"; }}
                  onMouseLeave={e => { e.currentTarget.style.background="#fff"; }}
                >
                  {loading ? (
                    <>
                      <div style={{ width:16, height:16, border:"2px solid #111", borderTopColor:"transparent", borderRadius:"50%", animation:"st-spin 0.7s linear infinite" }} />
                      SEARCHING...
                    </>
                  ) : (
                    <>
                      CHECK STATUS
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="5" cy="5" r="4"/><line x1="8" y1="8" x2="11" y2="11"/></svg>
                    </>
                  )}
                </button>
              </div>

              {/* try demo hint */}
              <div style={{ marginTop:"1rem", textAlign:"center" }}>
                <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.18)", lineHeight:1.8 }}>
                  TRY: PS-20260930-0001 · 09500793536 &nbsp;(under review)<br/>
                  PS-20261015-0002 · 09171234567 &nbsp;(confirmed)<br/>
                  PS-20261120-0003 · 09281112233 &nbsp;(requires changes)
                </p>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* result */}
      {searched && result && (
        <section style={{ padding:"3rem 1.5rem 5rem" }}>
          <div style={{ maxWidth:860, margin:"0 auto" }}>
            <BookingResult booking={result} onReset={reset} />
          </div>
        </section>
      )}

      {/* status badge legend — shown on landing */}
      {!searched && (
        <section style={{ padding:"3rem 1.5rem 5rem", borderTop:"1px solid rgba(255,255,255,0.05)" }}>
          <div style={{ maxWidth:680, margin:"0 auto" }}>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.18em", color:"rgba(255,255,255,0.22)", marginBottom:"1.25rem", textAlign:"center" }}>BOOKING STATUSES</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:"0.5rem", justifyContent:"center" }}>
              {(Object.keys(STATUS_CONFIG) as BookingStatus[]).map(s => (
                <StatusBadge key={s} status={s} />
              ))}
            </div>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", lineHeight:1.65, color:"rgba(255,255,255,0.25)", textAlign:"center", marginTop:"1.5rem" }}>
              Your booking reference was sent to you when you submitted your request.
            </p>
          </div>
        </section>
      )}

      {/* footer */}
      <footer style={{ background:"#080808", borderTop:"1px solid rgba(255,255,255,0.05)", padding:"2rem 1.5rem" }}>
        <div style={{ maxWidth:1280, margin:"0 auto", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:"1rem" }}>
          <img src={logoImg} alt="Perfect Shots Photobooth PH" style={{ height:40, width:"auto", objectFit:"contain" }} />
          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.52rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.18)" }}>© 2024 PERFECT SHOTS PHOTOBOOTH PH</span>
          <div style={{ display:"flex", gap:"1.25rem" }}>
            {["Terms","Privacy","FAQ"].map(l => <a key={l} href="#" style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.22)", textDecoration:"none" }}>{l.toUpperCase()}</a>)}
          </div>
        </div>
      </footer>

      <style>{`
        input::placeholder { color: rgba(255,255,255,0.2); }
        input { border-radius: 0 !important; -webkit-appearance: none; appearance: none; }
        @keyframes st-spin { to { transform: rotate(360deg); } }
        @keyframes st-fadein { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        @keyframes st-dot { 0%,100% { box-shadow: 0 0 0 0 currentColor; } 60% { box-shadow: 0 0 0 7px transparent; } }
        @media (max-width: 680px) {
          .timeline-h { display: none !important; }
          .timeline-v { display: block !important; }
          .result-detail-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
