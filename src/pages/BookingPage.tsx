import { useState, useMemo, useEffect, useRef } from "react";
import logoImg from "@/imports/image-2.png";
import packageMessageImg from "../../packages/487941967_9593500980716626_2750301961494698204_n.jpg";
import packageStripImg from "../../packages/488184941_9593500844049973_2978490226544787085_n.jpg";
import package4rImg from "../../packages/488246277_9593500790716645_6855577512971705182_n.jpg";
import packagePolaroidImg from "../../packages/488837375_9593500807383310_3250914262167969876_n.jpg";
import { loadAdminData } from "@/data/adminData";
import { SYSTEM_EVENT_TYPES } from "@/data/catalog";

/* ══════════════════════════════════════════
   CONSTANTS
══════════════════════════════════════════ */
const STEPS = [
  { num: "01", label: "Schedule" },
  { num: "02", label: "Client" },
  { num: "03", label: "Event" },
  { num: "04", label: "Package" },
  { num: "05", label: "Layout" },
  { num: "06", label: "Location" },
  { num: "07", label: "Review" },
];

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const WEEKDAYS = ["Su","Mo","Tu","We","Th","Fr","Sa"];
const DAYS_FULL = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

const BOOKED_DATES = new Set([
  "2026-09-13","2026-09-14","2026-09-20","2026-09-27",
  "2026-10-04","2026-10-11","2026-10-18","2026-10-25",
  "2026-11-01","2026-11-08",
]);

function getManagedBlocks() {
  return loadAdminData().blocked;
}

function isDateFullyBlocked(date: string) {
  return getManagedBlocks().some((block) => block.date === date && block.allDay);
}

function hasBlockedTime(date: string | null, startHour: number | null, endHour: number | null) {
  if (!date || startHour === null || endHour === null) return false;
  return getManagedBlocks().some((block) => {
    if (block.date !== date) return false;
    if (block.allDay) return true;
    const start = Number(block.startTime.split(":")[0]) + Number(block.startTime.split(":")[1] || 0) / 60;
    const end = Number(block.endTime.split(":")[0]) + Number(block.endTime.split(":")[1] || 0) / 60;
    return startHour < end && endHour > start;
  });
}

const HOURS = Array.from({ length: 24 }, (_, i) => ({
  value: i,
  label: `${i % 12 || 12}:00 ${i < 12 ? "AM" : "PM"}`,
}));

const CONTACT_METHODS = [
  { id: "phone",    label: "Phone",    icon: "📞" },
  { id: "viber",   label: "Viber",    icon: "💬" },
  { id: "facebook",label: "Facebook", icon: "📘" },
  { id: "email",   label: "Email",    icon: "✉️" },
] as const;
type ContactMethod = typeof CONTACT_METHODS[number]["id"];

const EVENT_TYPES = SYSTEM_EVENT_TYPES;
type EventType = typeof EVENT_TYPES[number] | "";

const EVENT_ICONS: Record<string, string> = {
  "Birthday":"🎂","Debut":"👑","Wedding":"💍","Graduation":"🎓",
  "Christening":"🕊️","Anniversary":"🌹","Corporate Event":"💼","Party":"🎉","Other":"✨",
};

const u = (id: string, w = 600, h = 420) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format`;

interface Package {
  id: string;
  name: string;
  price: number;
  tag: string;
  desc: string;
  output: string;
  magnet: boolean;
  img: string;
}

const PACKAGES: Package[] = [
  { id:"4r-standee",        name:"4R Standee",                  price:2500, tag:"BEST VALUE", desc:"Classic 4R prints in a premium standee holder. Perfect for birthdays and debuts.", output:"4R",    magnet:false, img:package4rImg },
  { id:"4r-magnet",         name:"4R Magnet",                   price:3500, tag:"POPULAR",    desc:"Your 4R photos turned into keepsake magnets guests will actually keep.",          output:"4R",    magnet:true,  img:package4rImg },
  { id:"strip-std",         name:"Strip Bookmark Standee",      price:2500, tag:"",           desc:"Vertical photo strip bookmarks in an elegant standee format.",                    output:"Strip", magnet:false, img:packageStripImg },
  { id:"strip-mag",         name:"Strip Bookmark Magnet",       price:3500, tag:"",           desc:"Bookmark strip experience upgraded with a magnetic backing.",                      output:"Strip", magnet:true,  img:packageStripImg },
  { id:"strip-msg-std",     name:"Strip with Message Non-Magnet", price:3000, tag:"",         desc:"Personalized strips with a custom message from the celebrant, elegantly packed.", output:"Strip", magnet:false, img:packageMessageImg },
  { id:"strip-msg-mag",     name:"Strip with Message Magnet",   price:3500, tag:"BESTSELLER", desc:"Message strips with magnetic finish — everything in one lasting keepsake.",        output:"Strip", magnet:true,  img:packageMessageImg },
  { id:"polaroid-standee",   name:"Polaroid Standee",            price:3800, tag:"NEW",        desc:"Two hours of unlimited shots with high-quality 4R prints in a customized 3×4 Polaroid frame.", output:"Polaroid", magnet:false, img:packagePolaroidImg },
  { id:"polaroid-magnet",    name:"Polaroid Standee Magnet",     price:4800, tag:"NEW",        desc:"The magnetic version of the Polaroid Standee package for a lasting event keepsake.", output:"Polaroid", magnet:true, img:packagePolaroidImg },
];

interface AddOn {
  id: string;
  name: string;
  price: number;
}

const getAddOns = (): AddOn[] => loadAdminData().addons
  .filter((item) => item.status === "active")
  .map(({ id, name, price }) => ({ id, name, price }));

/* ══════════════════════════════════════════
   SHARED BOOKING STATE
══════════════════════════════════════════ */
interface BookingData {
  /* step 1 */
  selectedDate: string | null;
  startHour: number | null;
  endHour: number | null;
  /* step 2 */
  clientName: string;
  contactNumber: string;
  emailAddress: string;
  contactMethod: ContactMethod;
  /* step 3 */
  celebrantName: string;
  celebrantAge: string;
  eventType: EventType;
  eventTheme: string;
  customerNotes: string;
  /* step 4 */
  packageId: string;
  addOns: string[];
  /* step 5 */
  layoutOption: "browse" | "upload" | "text-only" | "";
  layoutFileName: string;
  celebrantPhotoNames: string[];
  /* step 6 */
  eventAddress: string;
  mapsLink: string;
}

/* ══════════════════════════════════════════
   UTILITIES
══════════════════════════════════════════ */
function pad(n: number) { return String(n).padStart(2, "0"); }
function dateKey(y: number, m: number, d: number) { return `${y}-${pad(m + 1)}-${pad(d)}`; }

function formatDateDisplay(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return { dayName: DAYS_FULL[date.getDay()], monthName: MONTHS[m - 1], day: d, year: y };
}

/* ══════════════════════════════════════════
   VALIDATION HELPERS
══════════════════════════════════════════ */
const PH_PHONE = /^(\+63|0)(9\d{9}|[2-8]\d{7,8})$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validatePhone(v: string): string | null {
  if (!v.trim()) return "Contact number is required.";
  if (!PH_PHONE.test(v.replace(/\s|-/g, ""))) return "Enter a valid PH mobile number (e.g. 09171234567).";
  return null;
}
function validateEmail(v: string): string | null {
  if (!v.trim()) return null; // optional
  if (!EMAIL_RE.test(v)) return "Enter a valid email address.";
  return null;
}

/* ══════════════════════════════════════════
   SUB-COMPONENTS
══════════════════════════════════════════ */

/* ── Calendar ── */
function Calendar({
  year, month, selected, onSelect, onPrevMonth, onNextMonth,
}: {
  year: number; month: number; selected: string | null;
  onSelect: (key: string) => void;
  onPrevMonth: () => void; onNextMonth: () => void;
}) {
  const today = new Date(); today.setHours(0,0,0,0);
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();

  const cells: { day: number; current: boolean; key: string }[] = [];
  for (let i = firstDay - 1; i >= 0; i--) cells.push({ day: daysInPrev - i, current: false, key: "" });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, current: true, key: dateKey(year, month, d) });
  while (cells.length % 7 !== 0) cells.push({ day: cells.length - firstDay - daysInMonth + 1, current: false, key: "" });

  return (
    <div style={{ userSelect: "none" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1.25rem" }}>
        <NavBtn onClick={onPrevMonth} dir="left" />
        <span style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.05rem", letterSpacing:"0.08em" }}>
          {MONTHS[month].toUpperCase()} {year}
        </span>
        <NavBtn onClick={onNextMonth} dir="right" />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", marginBottom:"0.5rem" }}>
        {WEEKDAYS.map(w => (
          <div key={w} style={{ textAlign:"center", fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.22)", paddingBottom:"0.5rem" }}>{w}</div>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:2 }}>
        {cells.map((cell, i) => {
          if (!cell.current) return (
            <div key={i} style={{ aspectRatio:"1", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ fontSize:"0.75rem", color:"rgba(255,255,255,0.08)" }}>{cell.day}</span>
            </div>
          );
          const cellDate = new Date(year, month, cell.day);
          const isPast = cellDate < today;
          const isBooked = BOOKED_DATES.has(cell.key) || isDateFullyBlocked(cell.key);
          const isSelected = selected === cell.key;
          const isToday = cellDate.getTime() === today.getTime();
          const disabled = isPast || isBooked;

          return (
            <button key={i} disabled={disabled} onClick={() => onSelect(cell.key)}
              style={{
                aspectRatio:"1", display:"flex", alignItems:"center", justifyContent:"center",
                background: isSelected ? "#fff" : "transparent",
                border: isSelected ? "1px solid #fff" : isToday ? "1px solid rgba(255,255,255,0.3)" : "1px solid transparent",
                color: isSelected ? "#111" : isBooked ? "rgba(255,255,255,0.15)" : isPast ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.75)",
                cursor: disabled ? "not-allowed" : "pointer",
                fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem",
                fontWeight: isSelected ? 700 : 400,
                position:"relative", transition:"all 0.12s",
              }}
              onMouseEnter={e => { if (!disabled && !isSelected) { e.currentTarget.style.background="rgba(255,255,255,0.07)"; e.currentTarget.style.border="1px solid rgba(255,255,255,0.16)"; }}}
              onMouseLeave={e => { if (!disabled && !isSelected) { e.currentTarget.style.background="transparent"; e.currentTarget.style.border=isToday?"1px solid rgba(255,255,255,0.3)":"1px solid transparent"; }}}
            >
              {cell.day}
              {isBooked && !isPast && <span style={{ position:"absolute", bottom:3, left:"50%", transform:"translateX(-50%)", width:3, height:3, background:"rgba(255,70,70,0.5)", borderRadius:"50%" }} />}
            </button>
          );
        })}
      </div>

      <div style={{ display:"flex", gap:"1.25rem", marginTop:"0.85rem", paddingTop:"0.75rem", borderTop:"1px solid rgba(255,255,255,0.06)" }}>
        {[{dot:"#fff",label:"SELECTED"},{dot:"rgba(255,70,70,0.5)",label:"UNAVAILABLE"},{dot:"transparent",border:"1px solid rgba(255,255,255,0.3)",label:"TODAY"}].map(l => (
          <div key={l.label} style={{ display:"flex", alignItems:"center", gap:"0.35rem" }}>
            <div style={{ width:7, height:7, background:(l as any).dot, border:(l as any).border||"none", borderRadius:"50%", flexShrink:0 }} />
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.25)" }}>{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function NavBtn({ onClick, dir }: { onClick: () => void; dir: "left"|"right" }) {
  return (
    <button onClick={onClick} style={{ background:"none", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.45)", width:34, height:34, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.15s", flexShrink:0 }}
      onMouseEnter={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.4)"; e.currentTarget.style.color="#fff"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.1)"; e.currentTarget.style.color="rgba(255,255,255,0.45)"; }}>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
        {dir === "left" ? <polyline points="8,2 4,6 8,10"/> : <polyline points="4,2 8,6 4,10"/>}
      </svg>
    </button>
  );
}

/* ── Time dropdown ── */
function TimeSelect({ label, value, onChange, required }: { label: string; value: number|null; onChange: (v: number) => void; required?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handler(e: MouseEvent) { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} style={{ position:"relative" }}>
      <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.38)", marginBottom:"0.5rem" }}>
        {label}{required && <span style={{ color:"rgba(255,120,120,0.8)", marginLeft:3 }}>*</span>}
      </label>
      <button onClick={() => setOpen(o => !o)} style={{ width:"100%", height:48, background:"rgba(255,255,255,0.04)", border: open ? "1px solid rgba(255,255,255,0.35)" : "1px solid rgba(255,255,255,0.1)", color: value !== null ? "#fff" : "rgba(255,255,255,0.22)", fontFamily:"'DM Sans',sans-serif", fontSize:"0.88rem", padding:"0 0.9rem", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"space-between", transition:"border-color 0.15s" }}>
        <span>{value !== null ? HOURS[value].label : "Select"}</span>
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ opacity:0.35, transform: open ? "rotate(180deg)" : "none", transition:"transform 0.18s" }}><polyline points="2,4 5.5,7.5 9,4"/></svg>
      </button>
      {open && (
        <div style={{ position:"absolute", top:"calc(100% + 2px)", left:0, right:0, zIndex:60, background:"#191919", border:"1px solid rgba(255,255,255,0.1)", maxHeight:200, overflowY:"auto", scrollbarWidth:"none" }}>
          {HOURS.map(h => (
            <button key={h.value} onClick={() => { onChange(h.value); setOpen(false); }} style={{ display:"block", width:"100%", textAlign:"left", padding:"0.55rem 0.9rem", fontFamily:"'DM Sans',sans-serif", fontSize:"0.85rem", color: h.value === value ? "#fff" : "rgba(255,255,255,0.55)", background: h.value === value ? "rgba(255,255,255,0.08)" : "none", border:"none", cursor:"pointer", transition:"background 0.1s" }}
              onMouseEnter={e => { if (h.value !== value) e.currentTarget.style.background="rgba(255,255,255,0.04)"; }}
              onMouseLeave={e => { if (h.value !== value) e.currentTarget.style.background="none"; }}>
              {h.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Text input with validation ── */
type InputState = "idle" | "valid" | "error";
function FormField({
  label, required, placeholder, value, onChange, error, success, hint, type = "text", inputMode,
}: {
  label: string; required?: boolean; placeholder: string;
  value: string; onChange: (v: string) => void;
  error?: string | null; success?: boolean; hint?: string;
  type?: string; inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  const [touched, setTouched] = useState(false);
  const state: InputState = !touched ? "idle" : error ? "error" : success ? "valid" : "idle";

  const borderColor = state === "error" ? "rgba(255,90,90,0.5)"
    : state === "valid" ? "rgba(100,220,130,0.4)"
    : "rgba(255,255,255,0.1)";
  const focusBorder = state === "error" ? "rgba(255,90,90,0.7)"
    : state === "valid" ? "rgba(100,220,130,0.6)"
    : "rgba(255,255,255,0.35)";

  return (
    <div style={{ marginBottom: "1.5rem" }}>
      <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.38)", marginBottom:"0.5rem" }}>
        {label}
        {required && <span style={{ color:"rgba(255,120,120,0.8)", marginLeft:4 }}>*</span>}
      </label>
      <div style={{ position:"relative" }}>
        <input
          type={type}
          inputMode={inputMode}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
          onBlur={() => setTouched(true)}
          style={{
            width:"100%",
            height:52,
            background:"rgba(255,255,255,0.035)",
            border:`1px solid ${borderColor}`,
            color:"#f0ece3",
            fontFamily:"'DM Sans',sans-serif",
            fontSize:"0.95rem",
            padding:"0 2.75rem 0 1rem",
            boxSizing:"border-box",
            outline:"none",
            transition:"border-color 0.18s",
          }}
          onFocus={e => { e.target.style.borderColor = focusBorder; }}
          onBlurCapture={e => { e.target.style.borderColor = borderColor; }}
        />
        {/* status icon */}
        {touched && state !== "idle" && (
          <div style={{ position:"absolute", right:"0.85rem", top:"50%", transform:"translateY(-50%)", pointerEvents:"none" }}>
            {state === "valid"
              ? <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#6ddc82" strokeWidth="1.8"><polyline points="2,7 5.5,11 12,3"/></svg>
              : <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="rgba(255,90,90,0.8)" strokeWidth="1.8"><line x1="3" y1="3" x2="11" y2="11"/><line x1="11" y1="3" x2="3" y2="11"/></svg>
            }
          </div>
        )}
      </div>
      {/* error message */}
      {touched && state === "error" && error && (
        <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.08em", color:"rgba(255,100,100,0.75)", marginTop:"0.4rem", lineHeight:1.5 }}>
          {error}
        </p>
      )}
      {/* hint */}
      {hint && !(touched && state === "error") && (
        <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.72rem", color:"rgba(255,255,255,0.22)", marginTop:"0.35rem" }}>{hint}</p>
      )}
    </div>
  );
}

/* ── Contact method selector ── */
function ContactMethodPicker({ value, onChange }: { value: ContactMethod; onChange: (v: ContactMethod) => void }) {
  return (
    <div>
      <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.38)", marginBottom:"0.75rem" }}>
        PREFERRED CONTACT METHOD
      </label>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:"0.5rem" }}>
        {CONTACT_METHODS.map(m => {
          const active = value === m.id;
          return (
            <button key={m.id} onClick={() => onChange(m.id)}
              style={{
                padding:"0.75rem 1rem",
                background: active ? "#fff" : "rgba(255,255,255,0.035)",
                border: active ? "1px solid #fff" : "1px solid rgba(255,255,255,0.1)",
                color: active ? "#111" : "rgba(255,255,255,0.55)",
                cursor:"pointer",
                display:"flex", alignItems:"center", gap:"0.55rem",
                fontFamily:"'Barlow Condensed',sans-serif",
                fontWeight:700, fontSize:"0.82rem", letterSpacing:"0.08em",
                transition:"all 0.15s",
                textAlign:"left",
              }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.borderColor="rgba(255,255,255,0.3)"; e.currentTarget.style.color="rgba(255,255,255,0.8)"; e.currentTarget.style.background="rgba(255,255,255,0.06)"; }}}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.borderColor="rgba(255,255,255,0.1)"; e.currentTarget.style.color="rgba(255,255,255,0.55)"; e.currentTarget.style.background="rgba(255,255,255,0.035)"; }}}
            >
              <span style={{ fontSize:"0.9rem", lineHeight:1 }}>{m.icon}</span>
              {m.label.toUpperCase()}
              {active && (
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="#111" strokeWidth="2" style={{ marginLeft:"auto" }}><polyline points="2,5.5 4.5,8.5 9,2.5"/></svg>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ── Step progress header ── */
function StepProgress({ currentStep }: { currentStep: number }) {
  return (
    <div style={{ borderBottom:"1px solid rgba(255,255,255,0.07)", overflowX:"auto", scrollbarWidth:"none" }}>
      <div style={{ display:"flex", minWidth:"fit-content", maxWidth:900, margin:"0 auto", padding:"0 1.5rem" }}>
        {STEPS.map((s, i) => {
          const done = i < currentStep;
          const current = i === currentStep;
          return (
            <div key={s.num} style={{ flex:"0 0 auto", padding:"0.85rem 1.1rem", borderBottom: current ? "2px solid #fff" : done ? "2px solid rgba(255,255,255,0.25)" : "2px solid transparent", display:"flex", alignItems:"center", gap:"0.45rem", opacity: current ? 1 : done ? 0.55 : 0.22, transition:"opacity 0.2s" }}>
              {done
                ? <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.8"><polyline points="1.5,5 4,8 8.5,2"/></svg>
                : <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.06em", color: current ? "#fff" : "rgba(255,255,255,0.4)" }}>{s.num}</span>
              }
              <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.76rem", fontWeight: current ? 600 : 400, color: current ? "#fff" : "rgba(255,255,255,0.5)", whiteSpace:"nowrap" }}>{s.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Summary sidebar pill (reused on step 2) ── */
function ScheduleSummary({ data }: { data: BookingData }) {
  if (!data.selectedDate) return null;
  const d = formatDateDisplay(data.selectedDate);
  const hrs = data.startHour !== null && data.endHour !== null && data.endHour > data.startHour
    ? data.endHour - data.startHour : null;
  return (
    <div style={{ border:"1px solid rgba(255,255,255,0.1)", padding:"1.25rem", marginBottom:"2rem" }}>
      <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.28)", marginBottom:"0.75rem" }}>SCHEDULE CONFIRMED</div>
      <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.75rem", lineHeight:0.9, marginBottom:"0.25rem" }}>{pad(d.day)}</div>
      <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.88rem", letterSpacing:"0.06em", marginBottom:"0.75rem" }}>
        {d.dayName.toUpperCase()} · {d.monthName.toUpperCase()} {d.year}
      </div>
      {hrs && data.startHour !== null && data.endHour !== null && (
        <div style={{ display:"flex", alignItems:"center", gap:"0.5rem" }}>
          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.35)" }}>
            {HOURS[data.startHour].label} → {HOURS[data.endHour].label}
          </span>
          <span style={{ fontFamily:"'Anton',sans-serif", fontSize:"0.9rem", color:"rgba(255,255,255,0.5)" }}>· {hrs}H</span>
        </div>
      )}
    </div>
  );
}

/* ── Action buttons ── */
function ActionBar({ onBack, onContinue, canContinue, nextLabel = "02 CLIENT" }: { onBack: () => void; onContinue: () => void; canContinue: boolean; nextLabel?: string }) {
  return (
    <>
      <div style={{ display:"flex", gap:"0.75rem" }}>
        <button onClick={onBack} style={{ flex:"0 0 auto", height:52, padding:"0 1.75rem", background:"none", border:"1px solid rgba(255,255,255,0.14)", color:"rgba(255,255,255,0.45)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.85rem", letterSpacing:"0.15em", cursor:"pointer", transition:"all 0.18s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.35)"; e.currentTarget.style.color="rgba(255,255,255,0.8)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.14)"; e.currentTarget.style.color="rgba(255,255,255,0.45)"; }}>
          BACK
        </button>
        <button onClick={onContinue} disabled={!canContinue} style={{ flex:1, height:52, background: canContinue ? "#fff" : "rgba(255,255,255,0.06)", border: canContinue ? "1px solid #fff" : "1px solid rgba(255,255,255,0.07)", color: canContinue ? "#111" : "rgba(255,255,255,0.18)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.92rem", letterSpacing:"0.18em", cursor: canContinue ? "pointer" : "not-allowed", display:"flex", alignItems:"center", justifyContent:"center", gap:"0.55rem", transition:"all 0.18s" }}
          onMouseEnter={e => { if (canContinue) e.currentTarget.style.background="#e8e4dc"; }}
          onMouseLeave={e => { if (canContinue) e.currentTarget.style.background="#fff"; }}>
          CONTINUE
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="4,2 8,5.5 4,9"/></svg>
        </button>
      </div>
      <div style={{ marginTop:"0.85rem", textAlign:"right" }}>
        <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.15)" }}>NEXT: {nextLabel}</span>
      </div>
    </>
  );
}

/* ══════════════════════════════════════════
   STEP 1 — SCHEDULE
══════════════════════════════════════════ */
function Step01({
  data, onUpdate, onContinue, onExit,
}: { data: BookingData; onUpdate: (d: Partial<BookingData>) => void; onContinue: () => void; onExit: () => void }) {
  const now = new Date();
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());

  const isBooked = data.selectedDate ? BOOKED_DATES.has(data.selectedDate) || isDateFullyBlocked(data.selectedDate) : false;
  const timeBlocked = hasBlockedTime(data.selectedDate, data.startHour, data.endHour);
  const isAvailable = !!data.selectedDate && !isBooked && !timeBlocked;

  const totalHours = useMemo(() => {
    if (data.startHour === null || data.endHour === null) return null;
    const d = data.endHour - data.startHour;
    return d > 0 ? d : null;
  }, [data.startHour, data.endHour]);

  const canContinue = !!(data.selectedDate && !isBooked && !timeBlocked && totalHours !== null && totalHours > 0);

  const displayDate = data.selectedDate ? formatDateDisplay(data.selectedDate) : null;

  function prevMonth() {
    if (calMonth === 0) { setCalYear(y => y - 1); setCalMonth(11); }
    else setCalMonth(m => m - 1);
  }
  function nextMonth() {
    if (calMonth === 11) { setCalYear(y => y + 1); setCalMonth(0); }
    else setCalMonth(m => m + 1);
  }

  return (
    <div style={{ maxWidth:900, width:"100%", margin:"0 auto", padding:"2.5rem 1.5rem 3rem", display:"grid", gridTemplateColumns:"1fr 1fr", gap:"3.5rem", alignItems:"start" }} className="booking-grid">
      {/* LEFT */}
      <div className="booking-left">
        <div style={{ marginBottom:"2.5rem" }}>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.2em", color:"rgba(255,255,255,0.25)", marginBottom:"0.75rem" }}>STEP 01 OF 07 · SCHEDULE</div>
          <h1 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(2.25rem,5vw,3.5rem)", lineHeight:0.9, letterSpacing:"0.02em" }}>
            <span style={{ display:"block" }}>LET&apos;S PLAN</span>
            <span style={{ display:"block", WebkitTextStroke:"1.5px #fff", color:"transparent" }}>YOUR</span>
            <span style={{ display:"block", background:"#fff", color:"#111", padding:"0 0.06em", width:"fit-content" }}>EVENT.</span>
          </h1>
        </div>

        {/* date card */}
        <div style={{ border: displayDate ? "1px solid rgba(255,255,255,0.16)" : "1px dashed rgba(255,255,255,0.07)", padding:"1.5rem", marginBottom:"1.25rem", minHeight:98, display:"flex", flexDirection:"column", justifyContent:"center", transition:"border-color 0.2s" }}>
          {displayDate ? (
            <>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.28)", marginBottom:"0.35rem" }}>SELECTED DATE</div>
              <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"2.25rem", lineHeight:0.9, marginBottom:"0.2rem" }}>{pad(displayDate.day)}</div>
              <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"1rem", letterSpacing:"0.05em" }}>
                {displayDate.dayName.toUpperCase()} · {displayDate.monthName.toUpperCase()} {displayDate.year}
              </div>
            </>
          ) : (
            <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(255,255,255,0.18)", textAlign:"center" }}>No date selected yet</div>
          )}
        </div>

        {/* availability */}
        {data.selectedDate && (
          <div style={{ display:"inline-flex", alignItems:"center", gap:"0.45rem", padding:"0.45rem 0.85rem", border: isAvailable ? "1px solid rgba(100,220,130,0.28)" : "1px solid rgba(255,80,80,0.28)", background: isAvailable ? "rgba(100,220,130,0.05)" : "rgba(255,80,80,0.05)", marginBottom:"1.75rem" }}>
            <span style={{ fontSize:"0.68rem", color: isAvailable ? "#6ddc82" : "#ff6060" }}>{isAvailable ? "✓" : "✕"}</span>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.15em", color: isAvailable ? "#6ddc82" : "#ff6060" }}>{isAvailable ? "AVAILABLE" : "UNAVAILABLE"}</span>
          </div>
        )}

        {/* total hours */}
        {totalHours !== null && (
          <div style={{ borderTop:"1px solid rgba(255,255,255,0.07)", paddingTop:"1.5rem" }}>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.25)", marginBottom:"0.35rem" }}>TOTAL EVENT HOURS</div>
            <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"2.5rem", lineHeight:1 }}>
              {totalHours} <span style={{ fontSize:"0.95rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, letterSpacing:"0.08em", color:"rgba(255,255,255,0.4)" }}>{totalHours === 1 ? "HR" : "HRS"}</span>
            </div>
            {data.startHour !== null && data.endHour !== null && (
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.2)", marginTop:"0.25rem" }}>
                {HOURS[data.startHour].label} → {HOURS[data.endHour].label}
              </div>
            )}
          </div>
        )}
      </div>

      {/* RIGHT */}
      <div className="booking-right">
        {/* calendar */}
        <div style={{ marginBottom:"1.75rem" }}>
          <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.38)", marginBottom:"0.9rem" }}>
            EVENT DATE <span style={{ color:"rgba(255,120,120,0.8)" }}>*</span>
          </label>
          <div style={{ background:"rgba(255,255,255,0.025)", border:"1px solid rgba(255,255,255,0.07)", padding:"1.25rem" }}>
            <Calendar year={calYear} month={calMonth} selected={data.selectedDate} onSelect={k => onUpdate({ selectedDate: k })} onPrevMonth={prevMonth} onNextMonth={nextMonth} />
          </div>
        </div>

        {/* times */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.85rem", marginBottom:"1.25rem" }}>
          <TimeSelect label="START TIME" value={data.startHour} onChange={v => onUpdate({ startHour: v })} required />
          <TimeSelect label="END TIME" value={data.endHour} onChange={v => onUpdate({ endHour: v })} required />
        </div>

        {data.startHour !== null && data.endHour !== null && data.endHour <= data.startHour && (
          <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"1rem", padding:"0.6rem 0.85rem", border:"1px solid rgba(255,100,80,0.22)", background:"rgba(255,100,80,0.04)" }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="rgba(255,100,80,0.7)" strokeWidth="1.5"><circle cx="6" cy="6" r="5"/><line x1="6" y1="4" x2="6" y2="6"/><line x1="6" y1="8.5" x2="6.01" y2="8.5" strokeWidth="2"/></svg>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.1em", color:"rgba(255,100,80,0.7)" }}>END TIME MUST BE AFTER START TIME</span>
          </div>
        )}

        {timeBlocked && (
          <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"1rem", padding:"0.6rem 0.85rem", border:"1px solid rgba(255,100,80,0.22)", background:"rgba(255,100,80,0.04)" }}>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.1em", color:"rgba(255,100,80,0.7)" }}>THIS TIME RANGE IS BLOCKED BY PERFECT SHOTS</span>
          </div>
        )}

        {/* note */}
        <div style={{ display:"flex", gap:"0.55rem", padding:"0.8rem", background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.05)", marginBottom:"1.75rem" }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" style={{ flexShrink:0, marginTop:2 }}><circle cx="6" cy="6" r="5"/><line x1="6" y1="4" x2="6" y2="6.5"/><line x1="6" y1="8.5" x2="6.01" y2="8.5" strokeWidth="1.5"/></svg>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.76rem", lineHeight:1.6, color:"rgba(255,255,255,0.28)", margin:0 }}>Your booking request will still be reviewed by our team before confirmation.</p>
        </div>

        <ActionBar onBack={onExit} onContinue={onContinue} canContinue={canContinue} nextLabel="02 CLIENT" />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   STEP 2 — CLIENT
══════════════════════════════════════════ */
function Step02({
  data, onUpdate, onBack, onContinue,
}: { data: BookingData; onUpdate: (d: Partial<BookingData>) => void; onBack: () => void; onContinue: () => void }) {
  const [submitted, setSubmitted] = useState(false);

  const phoneError = validatePhone(data.contactNumber);
  const emailError = validateEmail(data.emailAddress);
  const clientNameValid = data.clientName.trim().length >= 2;
  const phoneValid = !phoneError;
  const emailValid = !data.emailAddress.trim() || !emailError;

  const canContinue = clientNameValid && phoneValid && emailValid;

  function handleContinue() {
    setSubmitted(true);
    if (canContinue) onContinue();
  }

  return (
    <div style={{ maxWidth:900, width:"100%", margin:"0 auto", padding:"2.5rem 1.5rem 3rem", display:"grid", gridTemplateColumns:"1fr 1fr", gap:"3.5rem", alignItems:"start" }} className="booking-grid">

      {/* LEFT — title + schedule summary */}
      <div className="booking-left">
        <div style={{ marginBottom:"2.5rem" }}>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.2em", color:"rgba(255,255,255,0.25)", marginBottom:"0.75rem" }}>STEP 02 OF 07 · CLIENT</div>
          <h1 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(2rem,4.5vw,3.25rem)", lineHeight:0.9, letterSpacing:"0.02em" }}>
            <span style={{ display:"block" }}>WHO ARE WE</span>
            <span style={{ display:"block", WebkitTextStroke:"1.5px #fff", color:"transparent" }}>BOOKING</span>
            <span style={{ display:"block", background:"#fff", color:"#111", padding:"0 0.06em", width:"fit-content" }}>FOR?</span>
          </h1>
        </div>

        {/* schedule recap */}
        <ScheduleSummary data={data} />

        {/* helper text */}
        <div style={{ padding:"1.1rem 1.25rem", border:"1px solid rgba(255,255,255,0.07)", background:"rgba(255,255,255,0.02)" }}>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", lineHeight:1.65, color:"rgba(255,255,255,0.35)", margin:0 }}>
            We&apos;ll use these details to contact you regarding your booking.
          </p>
        </div>

        {/* required legend */}
        <div style={{ display:"flex", alignItems:"center", gap:"0.45rem", marginTop:"1.25rem" }}>
          <span style={{ color:"rgba(255,120,120,0.8)", fontSize:"0.75rem" }}>*</span>
          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.2)" }}>REQUIRED FIELDS</span>
        </div>

        {/* completion indicator */}
        <div style={{ marginTop:"2rem", borderTop:"1px solid rgba(255,255,255,0.06)", paddingTop:"1.5rem" }}>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.22)", marginBottom:"0.65rem" }}>FIELDS COMPLETED</div>
          <div style={{ display:"flex", gap:"0.35rem" }}>
            {[
              { label:"Name", done: clientNameValid },
              { label:"Contact", done: phoneValid && !!data.contactNumber },
              { label:"Email", done: !!data.emailAddress && emailValid },
              { label:"Method", done: !!data.contactMethod },
            ].map(f => (
              <div key={f.label} style={{ flex:1, textAlign:"center" }}>
                <div style={{ height:3, background: f.done ? "#fff" : "rgba(255,255,255,0.1)", marginBottom:"0.3rem", transition:"background 0.3s" }} />
                <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.4rem", letterSpacing:"0.07em", color: f.done ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.18)" }}>{f.label.toUpperCase()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT — form */}
      <div className="booking-right">
        <FormField
          label="CLIENT NAME"
          required
          placeholder="e.g. Juan dela Cruz"
          value={data.clientName}
          onChange={v => onUpdate({ clientName: v })}
          error={!data.clientName.trim() ? "Client name is required." : data.clientName.trim().length < 2 ? "Name must be at least 2 characters." : null}
          success={clientNameValid}
          hint="Full name of the person booking the service."
        />

        <FormField
          label="CONTACT NUMBER"
          required
          placeholder="e.g. 09171234567"
          value={data.contactNumber}
          onChange={v => onUpdate({ contactNumber: v })}
          error={data.contactNumber ? phoneError : "Contact number is required."}
          success={phoneValid && !!data.contactNumber}
          hint="Philippine mobile or landline number."
          inputMode="tel"
        />

        <FormField
          label="EMAIL ADDRESS"
          placeholder="e.g. juan@email.com"
          value={data.emailAddress}
          onChange={v => onUpdate({ emailAddress: v })}
          error={emailError}
          success={!!data.emailAddress && emailValid}
          hint="Optional but recommended for confirmation receipts."
          type="email"
          inputMode="email"
        />

        <ContactMethodPicker value={data.contactMethod} onChange={v => onUpdate({ contactMethod: v })} />

        {/* global error summary on attempted submit */}
        {submitted && !canContinue && (
          <div style={{ marginTop:"1.5rem", padding:"0.85rem 1rem", border:"1px solid rgba(255,80,80,0.25)", background:"rgba(255,80,80,0.04)", display:"flex", alignItems:"flex-start", gap:"0.55rem" }}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="rgba(255,100,100,0.7)" strokeWidth="1.3" style={{ flexShrink:0, marginTop:1 }}><circle cx="6.5" cy="6.5" r="5.5"/><line x1="6.5" y1="4" x2="6.5" y2="7"/><line x1="6.5" y1="9" x2="6.51" y2="9" strokeWidth="1.8"/></svg>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", color:"rgba(255,120,120,0.8)", margin:0, lineHeight:1.55 }}>
              Please fill in all required fields correctly before continuing.
            </p>
          </div>
        )}

        <div style={{ marginTop:"2rem" }}>
          <ActionBar onBack={onBack} onContinue={handleContinue} canContinue={true} nextLabel="03 EVENT" />
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   STEP 3 — EVENT
══════════════════════════════════════════ */

/* ── Styled select ── */
function StyledSelect({
  label, required, value, onChange, options, placeholder,
}: {
  label: string; required?: boolean;
  value: string; onChange: (v: string) => void;
  options: readonly string[]; placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function h(e: MouseEvent) { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const isSelected = !!value;

  return (
    <div ref={ref} style={{ position: "relative", marginBottom: "1.5rem" }}>
      <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.38)", marginBottom:"0.5rem" }}>
        {label}{required && <span style={{ color:"rgba(255,120,120,0.8)", marginLeft:4 }}>*</span>}
      </label>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width:"100%", height:52,
          background:"rgba(255,255,255,0.035)",
          border: open ? "1px solid rgba(255,255,255,0.38)" : isSelected ? "1px solid rgba(255,255,255,0.2)" : "1px solid rgba(255,255,255,0.1)",
          color: isSelected ? "#f0ece3" : "rgba(255,255,255,0.22)",
          fontFamily:"'DM Sans',sans-serif", fontSize:"0.95rem",
          padding:"0 1rem", cursor:"pointer",
          display:"flex", alignItems:"center", justifyContent:"space-between",
          transition:"border-color 0.15s",
        }}
      >
        <span style={{ display:"flex", alignItems:"center", gap:"0.55rem" }}>
          {value && EVENT_ICONS[value] && <span style={{ fontSize:"0.9rem", lineHeight:1 }}>{EVENT_ICONS[value]}</span>}
          {value || placeholder}
        </span>
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ opacity:0.35, transform: open ? "rotate(180deg)" : "none", transition:"transform 0.18s", flexShrink:0 }}>
          <polyline points="2,4 5.5,7.5 9,4"/>
        </svg>
      </button>
      {open && (
        <div style={{ position:"absolute", top:"calc(100% + 2px)", left:0, right:0, zIndex:60, background:"#191919", border:"1px solid rgba(255,255,255,0.1)", maxHeight:240, overflowY:"auto", scrollbarWidth:"none" }}>
          {options.map(opt => (
            <button key={opt} onClick={() => { onChange(opt); setOpen(false); }}
              style={{ display:"flex", alignItems:"center", gap:"0.55rem", width:"100%", textAlign:"left", padding:"0.65rem 1rem", fontFamily:"'DM Sans',sans-serif", fontSize:"0.9rem", color: opt === value ? "#fff" : "rgba(255,255,255,0.6)", background: opt === value ? "rgba(255,255,255,0.08)" : "none", border:"none", cursor:"pointer", transition:"background 0.1s" }}
              onMouseEnter={e => { if (opt !== value) e.currentTarget.style.background="rgba(255,255,255,0.04)"; }}
              onMouseLeave={e => { if (opt !== value) e.currentTarget.style.background="none"; }}
            >
              {EVENT_ICONS[opt] && <span style={{ fontSize:"0.88rem", lineHeight:1 }}>{EVENT_ICONS[opt]}</span>}
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Textarea field ── */
function TextareaField({
  label, placeholder, value, onChange, hint, maxLength,
}: {
  label: string; placeholder: string;
  value: string; onChange: (v: string) => void;
  hint?: string; maxLength?: number;
}) {
  return (
    <div style={{ marginBottom:"1.5rem" }}>
      <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.38)", marginBottom:"0.5rem" }}>
        {label}
      </label>
      <textarea
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        maxLength={maxLength}
        rows={4}
        style={{ width:"100%", background:"rgba(255,255,255,0.035)", border:"1px solid rgba(255,255,255,0.1)", color:"#f0ece3", fontFamily:"'DM Sans',sans-serif", fontSize:"0.9rem", lineHeight:1.65, padding:"0.85rem 1rem", resize:"vertical", outline:"none", boxSizing:"border-box", transition:"border-color 0.15s", minHeight:110 }}
        onFocus={e => { e.target.style.borderColor="rgba(255,255,255,0.35)"; }}
        onBlur={e => { e.target.style.borderColor="rgba(255,255,255,0.1)"; }}
      />
      <div style={{ display:"flex", justifyContent:"space-between", marginTop:"0.35rem" }}>
        {hint && <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.72rem", color:"rgba(255,255,255,0.2)" }}>{hint}</span>}
        {maxLength && <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.06em", color:"rgba(255,255,255,0.2)", marginLeft:"auto" }}>{value.length}/{maxLength}</span>}
      </div>
    </div>
  );
}

/* ── Event summary card ── */
function EventSummaryCard({ data }: { data: BookingData }) {
  const hasAny = data.celebrantName || data.eventType || data.eventTheme;
  if (!hasAny) return (
    <div style={{ border:"1px dashed rgba(255,255,255,0.07)", padding:"1.5rem", textAlign:"center" }}>
      <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", color:"rgba(255,255,255,0.18)" }}>Event details will appear here as you fill in the form.</span>
    </div>
  );

  return (
    <div style={{ border:"1px solid rgba(255,255,255,0.12)", padding:"1.5rem", position:"relative", overflow:"hidden" }}>
      {/* ghost event type watermark */}
      {data.eventType && (
        <div style={{ position:"absolute", top:"50%", right:"-0.5rem", transform:"translateY(-50%)", fontFamily:"'Anton',sans-serif", fontSize:"4.5rem", color:"rgba(255,255,255,0.03)", lineHeight:1, pointerEvents:"none", userSelect:"none", whiteSpace:"nowrap" }}>
          {data.eventType.toUpperCase()}
        </div>
      )}

      <div style={{ position:"relative", zIndex:1 }}>
        <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.28)", marginBottom:"1rem" }}>EVENT SUMMARY</div>

        {data.celebrantName && (
          <div style={{ marginBottom:"0.85rem" }}>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.28)", marginBottom:"0.2rem" }}>CELEBRANT</div>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"1.3rem", letterSpacing:"0.04em", lineHeight:1 }}>
              {data.celebrantName}
              {data.celebrantAge && <span style={{ fontFamily:"'Space Mono',monospace", fontWeight:400, fontSize:"0.65rem", color:"rgba(255,255,255,0.4)", marginLeft:"0.5rem" }}>AGE {data.celebrantAge}</span>}
            </div>
          </div>
        )}

        {data.eventType && (
          <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"0.75rem" }}>
            <span style={{ fontSize:"1rem" }}>{EVENT_ICONS[data.eventType]}</span>
            <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"1rem", letterSpacing:"0.06em" }}>{data.eventType.toUpperCase()}</span>
          </div>
        )}

        {data.eventTheme && (
          <div style={{ display:"inline-flex", alignItems:"center", gap:"0.4rem", padding:"0.3rem 0.65rem", border:"1px solid rgba(255,255,255,0.14)", background:"rgba(255,255,255,0.04)" }}>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.35)" }}>THEME</span>
            <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", color:"rgba(255,255,255,0.7)" }}>{data.eventTheme}</span>
          </div>
        )}

        {data.customerNotes && (
          <div style={{ marginTop:"0.85rem", paddingTop:"0.85rem", borderTop:"1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.25)", marginBottom:"0.35rem" }}>NOTES</div>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", lineHeight:1.6, color:"rgba(255,255,255,0.4)", margin:0 }}>
              {data.customerNotes.length > 90 ? data.customerNotes.slice(0, 90) + "…" : data.customerNotes}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Step03({
  data, onUpdate, onBack, onContinue,
}: { data: BookingData; onUpdate: (d: Partial<BookingData>) => void; onBack: () => void; onContinue: () => void }) {
  const [submitted, setSubmitted] = useState(false);

  const celebrantNameValid = data.celebrantName.trim().length >= 2;
  const eventTypeValid = !!data.eventType;
  const ageRaw = data.celebrantAge.trim();
  const ageNum = parseInt(ageRaw, 10);
  const ageValid = !ageRaw || (!isNaN(ageNum) && ageNum >= 1 && ageNum <= 120);
  const canContinue = celebrantNameValid && eventTypeValid && ageValid;

  function handleContinue() {
    setSubmitted(true);
    if (canContinue) onContinue();
  }

  return (
    <div style={{ maxWidth:900, width:"100%", margin:"0 auto", padding:"2.5rem 1.5rem 3rem", display:"grid", gridTemplateColumns:"1fr 1fr", gap:"3.5rem", alignItems:"start" }} className="booking-grid">

      {/* LEFT */}
      <div className="booking-left">
        <div style={{ marginBottom:"2.5rem" }}>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.2em", color:"rgba(255,255,255,0.25)", marginBottom:"0.75rem" }}>STEP 03 OF 07 · EVENT</div>
          <h1 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(2rem,4.5vw,3.25rem)", lineHeight:0.9, letterSpacing:"0.02em" }}>
            <span style={{ display:"block" }}>TELL US</span>
            <span style={{ display:"block", WebkitTextStroke:"1.5px #fff", color:"transparent" }}>ABOUT THE</span>
            <span style={{ display:"block", background:"#fff", color:"#111", padding:"0 0.06em", width:"fit-content" }}>EVENT.</span>
          </h1>
        </div>

        {/* schedule recap */}
        <ScheduleSummary data={data} />

        {/* event summary card — live-updating */}
        <EventSummaryCard data={data} />

        {/* required legend */}
        <div style={{ display:"flex", alignItems:"center", gap:"0.45rem", marginTop:"1.25rem" }}>
          <span style={{ color:"rgba(255,120,120,0.8)", fontSize:"0.75rem" }}>*</span>
          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.2)" }}>REQUIRED FIELDS</span>
        </div>
      </div>

      {/* RIGHT — form */}
      <div className="booking-right">

        {/* celebrant name + age side by side */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr auto", gap:"0.85rem", alignItems:"start" }}>
          <FormField
            label="CELEBRANT NAME"
            required
            placeholder="e.g. Maria Santos"
            value={data.celebrantName}
            onChange={v => onUpdate({ celebrantName: v })}
            error={!data.celebrantName.trim() ? "Celebrant name is required." : data.celebrantName.trim().length < 2 ? "Must be at least 2 characters." : null}
            success={celebrantNameValid}
            hint="Name of the celebrant or main honoree."
          />
          <div>
            <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.38)", marginBottom:"0.5rem" }}>
              AGE
            </label>
            <div style={{ position:"relative" }}>
              <input
                type="number"
                min={1} max={120}
                placeholder="—"
                value={data.celebrantAge}
                onChange={e => onUpdate({ celebrantAge: e.target.value })}
                style={{
                  width:72, height:52,
                  background:"rgba(255,255,255,0.035)",
                  border: submitted && !ageValid ? "1px solid rgba(255,90,90,0.5)" : "1px solid rgba(255,255,255,0.1)",
                  color:"#f0ece3",
                  fontFamily:"'DM Sans',sans-serif", fontSize:"0.95rem",
                  padding:"0 0.75rem",
                  outline:"none",
                  boxSizing:"border-box",
                  transition:"border-color 0.15s",
                  appearance:"none", MozAppearance:"textfield",
                } as React.CSSProperties}
                onFocus={e => { e.target.style.borderColor="rgba(255,255,255,0.35)"; }}
                onBlur={e => { e.target.style.borderColor=submitted && !ageValid ? "rgba(255,90,90,0.5)" : "rgba(255,255,255,0.1)"; }}
              />
            </div>
            {submitted && !ageValid && (
              <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.06em", color:"rgba(255,100,100,0.75)", marginTop:"0.4rem", maxWidth:72 }}>Invalid</p>
            )}
          </div>
        </div>

        {/* event type dropdown */}
        <StyledSelect
          label="TYPE OF EVENT"
          required
          value={data.eventType}
          onChange={v => onUpdate({ eventType: v as EventType })}
          options={EVENT_TYPES}
          placeholder="Select event type"
        />
        {submitted && !eventTypeValid && (
          <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.08em", color:"rgba(255,100,100,0.75)", marginTop:"-1rem", marginBottom:"1.5rem" }}>
            Please select an event type.
          </p>
        )}

        {/* theme */}
        <FormField
          label="THEME"
          placeholder="e.g. Modern Ethereal"
          value={data.eventTheme}
          onChange={v => onUpdate({ eventTheme: v })}
          success={data.eventTheme.trim().length > 0}
          hint="Optional — helps us match your layout and setup."
        />

        {/* notes */}
        <TextareaField
          label="CUSTOMER NOTES"
          placeholder="Tell us anything important about your event — venue details, special requests, number of guests, or anything else we should know..."
          value={data.customerNotes}
          onChange={v => onUpdate({ customerNotes: v })}
          hint="Optional"
          maxLength={400}
        />

        {/* submit error */}
        {submitted && !canContinue && (
          <div style={{ marginBottom:"1.5rem", padding:"0.85rem 1rem", border:"1px solid rgba(255,80,80,0.22)", background:"rgba(255,80,80,0.04)", display:"flex", alignItems:"flex-start", gap:"0.55rem" }}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="rgba(255,100,100,0.7)" strokeWidth="1.3" style={{ flexShrink:0, marginTop:1 }}><circle cx="6.5" cy="6.5" r="5.5"/><line x1="6.5" y1="4" x2="6.5" y2="7"/><line x1="6.5" y1="9" x2="6.51" y2="9" strokeWidth="1.8"/></svg>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", color:"rgba(255,120,120,0.8)", margin:0, lineHeight:1.55 }}>
              Please complete all required fields before continuing.
            </p>
          </div>
        )}

        <ActionBar onBack={onBack} onContinue={handleContinue} canContinue={true} nextLabel="04 PACKAGE" />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   STEP 4 — PACKAGE
══════════════════════════════════════════ */
function fmt(n: number) {
  return "₱" + n.toLocaleString("en-PH");
}

function PackageCard({
  pkg, selected, onSelect,
}: { pkg: Package; selected: boolean; onSelect: () => void }) {
  return (
    <button
      onClick={onSelect}
      style={{
        width:"100%", textAlign:"left", background:"none", border:"none",
        cursor:"pointer", padding:0, display:"block",
      }}
    >
      <div style={{
        border: selected ? "2px solid #fff" : "1px solid rgba(255,255,255,0.1)",
        background: selected ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)",
        transition:"all 0.18s",
        position:"relative", overflow:"hidden",
      }}
        onMouseEnter={e => { if (!selected) { (e.currentTarget as HTMLElement).style.borderColor="rgba(255,255,255,0.28)"; (e.currentTarget as HTMLElement).style.background="rgba(255,255,255,0.03)"; }}}
        onMouseLeave={e => { if (!selected) { (e.currentTarget as HTMLElement).style.borderColor="rgba(255,255,255,0.1)"; (e.currentTarget as HTMLElement).style.background="rgba(255,255,255,0.02)"; }}}
      >
        {/* top: image + radio */}
        <div style={{ position:"relative", height:140, overflow:"hidden", background:"#1a1a1a" }}>
          <img src={pkg.img} alt={pkg.name} style={{ width:"100%", height:"100%", objectFit:"cover", filter:"brightness(0.6) contrast(1.05) grayscale(0.15)", transition:"transform 0.4s ease" }} />
          {/* overlay gradient */}
          <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top, rgba(17,16,16,0.85) 0%, transparent 60%)" }} />

          {/* tag badge */}
          {pkg.tag && (
            <div style={{ position:"absolute", top:"0.6rem", left:"0.6rem", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.6rem", letterSpacing:"0.16em", padding:"0.2rem 0.5rem", background: selected ? "#fff" : "rgba(255,255,255,0.15)", color: selected ? "#111" : "#fff", backdropFilter:"blur(4px)", transition:"all 0.18s" }}>
              {pkg.tag}
            </div>
          )}

          {/* output/magnet pills */}
          <div style={{ position:"absolute", bottom:"0.6rem", left:"0.6rem", display:"flex", gap:"0.3rem" }}>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.4rem", letterSpacing:"0.1em", padding:"0.2rem 0.45rem", background:"rgba(0,0,0,0.5)", color:"rgba(255,255,255,0.55)", backdropFilter:"blur(4px)" }}>{pkg.output}</span>
            {pkg.magnet && <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.4rem", letterSpacing:"0.1em", padding:"0.2rem 0.45rem", background:"rgba(0,0,0,0.5)", color:"rgba(255,255,255,0.55)", backdropFilter:"blur(4px)" }}>MAGNET</span>}
          </div>
        </div>

        {/* bottom: text + radio */}
        <div style={{ padding:"0.9rem 1rem 1rem", display:"flex", alignItems:"flex-start", gap:"0.75rem" }}>
          {/* radio dot */}
          <div style={{ width:18, height:18, borderRadius:"50%", border: selected ? "5px solid #fff" : "1.5px solid rgba(255,255,255,0.3)", background: selected ? "#fff" : "transparent", flexShrink:0, marginTop:3, transition:"all 0.18s" }} />

          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"1rem", letterSpacing:"0.04em", lineHeight:1.1, marginBottom:"0.3rem" }}>{pkg.name}</div>
            <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.25rem", letterSpacing:"0.02em", color: selected ? "#fff" : "rgba(255,255,255,0.9)", marginBottom:"0.4rem" }}>{fmt(pkg.price)}</div>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.76rem", lineHeight:1.55, color:"rgba(255,255,255,0.38)", margin:0 }}>{pkg.desc}</p>
          </div>
        </div>

        {/* selected accent line */}
        {selected && <div style={{ height:3, background:"#fff", position:"absolute", bottom:0, left:0, right:0 }} />}
      </div>
    </button>
  );
}

function AddOnRow({ addon, checked, onToggle }: { addon: AddOn; checked: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      style={{ width:"100%", background:"none", border:"none", padding:0, cursor:"pointer", display:"block", textAlign:"left" }}
    >
      <div style={{
        display:"flex", alignItems:"center", gap:"1rem",
        padding:"1rem 1.1rem",
        border: checked ? "1px solid rgba(255,255,255,0.3)" : "1px solid rgba(255,255,255,0.08)",
        background: checked ? "rgba(255,255,255,0.04)" : "transparent",
        transition:"all 0.15s",
        marginBottom:"0.5rem",
      }}
        onMouseEnter={e => { if (!checked) { (e.currentTarget as HTMLElement).style.borderColor="rgba(255,255,255,0.2)"; (e.currentTarget as HTMLElement).style.background="rgba(255,255,255,0.02)"; }}}
        onMouseLeave={e => { if (!checked) { (e.currentTarget as HTMLElement).style.borderColor="rgba(255,255,255,0.08)"; (e.currentTarget as HTMLElement).style.background="transparent"; }}}
      >
        {/* checkbox */}
        <div style={{ width:18, height:18, border: checked ? "none" : "1.5px solid rgba(255,255,255,0.3)", background: checked ? "#fff" : "transparent", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.15s" }}>
          {checked && <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="#111" strokeWidth="2"><polyline points="1.5,5 4,8 8.5,2"/></svg>}
        </div>

        <div style={{ flex:1 }}>
          <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.92rem", letterSpacing:"0.04em" }}>{addon.name}</div>
        </div>

        <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1rem", letterSpacing:"0.02em", color: checked ? "#fff" : "rgba(255,255,255,0.55)", flexShrink:0, transition:"color 0.15s" }}>
          +{fmt(addon.price)}
        </div>
      </div>
    </button>
  );
}

function PriceSummary({ data }: { data: BookingData }) {
  const pkg = PACKAGES.find(p => p.id === data.packageId);
  const addOnTotal = data.addOns.reduce((sum, id) => {
    const a = getAddOns().find(a => a.id === id);
    return sum + (a ? a.price : 0);
  }, 0);
  const total = (pkg?.price ?? 0) + addOnTotal;

  return (
    <div style={{ border:"1px solid rgba(255,255,255,0.1)", padding:"1.5rem", position:"sticky", top:80 }}>
      <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.18em", color:"rgba(255,255,255,0.28)", marginBottom:"1.25rem" }}>
        PRICE SUMMARY
      </div>

      {/* package line */}
      <div style={{ marginBottom:"0.85rem" }}>
        <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.28)", marginBottom:"0.3rem" }}>PACKAGE</div>
        {pkg ? (
          <>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.88rem", letterSpacing:"0.04em", lineHeight:1.2, color:"rgba(255,255,255,0.75)", marginBottom:"0.2rem" }}>{pkg.name}</div>
            <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.5rem", letterSpacing:"0.02em" }}>{fmt(pkg.price)}</div>
          </>
        ) : (
          <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", color:"rgba(255,255,255,0.2)" }}>No package selected</div>
        )}
      </div>

      <div style={{ height:1, background:"rgba(255,255,255,0.07)", margin:"1rem 0" }} />

      {/* add-ons */}
      <div style={{ marginBottom:"0.85rem" }}>
        <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.28)", marginBottom:"0.4rem" }}>ADD-ONS</div>
        {data.addOns.length === 0 ? (
          <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", color:"rgba(255,255,255,0.2)" }}>None selected</div>
        ) : (
          data.addOns.map(id => {
            const a = getAddOns().find(a => a.id === id);
            if (!a) return null;
            return (
              <div key={id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"0.35rem" }}>
                <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", color:"rgba(255,255,255,0.55)", lineHeight:1.3 }}>{a.name}</span>
                <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.62rem", color:"rgba(255,255,255,0.5)", flexShrink:0, marginLeft:"0.5rem" }}>+{fmt(a.price)}</span>
              </div>
            );
          })
        )}
        {data.addOns.length > 0 && (
          <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.1rem", marginTop:"0.4rem" }}>+{fmt(addOnTotal)}</div>
        )}
      </div>

      <div style={{ height:1, background:"rgba(255,255,255,0.07)", margin:"1rem 0" }} />

      {/* transportation */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1rem" }}>
        <div>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.28)", marginBottom:"0.2rem" }}>TRANSPORTATION</div>
          <div style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", color:"rgba(255,255,255,0.3)" }}>Based on venue</div>
        </div>
        <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.6rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.3)", padding:"0.25rem 0.5rem", border:"1px solid rgba(255,255,255,0.12)" }}>PENDING</div>
      </div>

      <div style={{ height:1, background:"rgba(255,255,255,0.07)", margin:"1rem 0" }} />

      {/* estimated total */}
      <div>
        <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.28)", marginBottom:"0.35rem" }}>ESTIMATED TOTAL</div>
        <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"2rem", lineHeight:1, letterSpacing:"0.02em" }}>
          {pkg ? fmt(total) : "—"}
        </div>
        <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.08em", color:"rgba(255,255,255,0.2)", lineHeight:1.6, marginTop:"0.5rem" }}>
          Final total may change depending on venue location and confirmed add-ons.
        </p>
      </div>
    </div>
  );
}

function Step04({
  data, onUpdate, onBack, onContinue,
}: { data: BookingData; onUpdate: (d: Partial<BookingData>) => void; onBack: () => void; onContinue: () => void }) {
  const [submitted, setSubmitted] = useState(false);
  const addons = getAddOns();
  const canContinue = !!data.packageId;

  function toggleAddon(id: string) {
    const next = data.addOns.includes(id)
      ? data.addOns.filter(a => a !== id)
      : [...data.addOns, id];
    onUpdate({ addOns: next });
  }

  function handleContinue() {
    setSubmitted(true);
    if (canContinue) onContinue();
  }

  return (
    <div style={{ maxWidth:1060, width:"100%", margin:"0 auto", padding:"2.5rem 1.5rem 3rem", display:"grid", gridTemplateColumns:"1fr 300px", gap:"3rem", alignItems:"start" }} className="booking-grid-wide">

      {/* MAIN COLUMN */}
      <div>
        {/* title */}
        <div style={{ marginBottom:"2.25rem" }}>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.2em", color:"rgba(255,255,255,0.25)", marginBottom:"0.75rem" }}>STEP 04 OF 07 · PACKAGE</div>
          <h1 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(2rem,4.5vw,3.25rem)", lineHeight:0.9, letterSpacing:"0.02em", marginBottom:"0" }}>
            <span style={{ display:"block" }}>CHOOSE</span>
            <span style={{ display:"block", WebkitTextStroke:"1.5px #fff", color:"transparent" }}>YOUR</span>
            <span style={{ display:"block", background:"#fff", color:"#111", padding:"0 0.06em", width:"fit-content" }}>PACKAGE.</span>
          </h1>
        </div>

        {/* packages grid */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"0.75rem", marginBottom:"2.5rem" }} className="pkg-grid">
          {PACKAGES.map(pkg => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              selected={data.packageId === pkg.id}
              onSelect={() => onUpdate({ packageId: pkg.id })}
            />
          ))}
        </div>

        {/* validation nudge */}
        {submitted && !canContinue && (
          <div style={{ display:"flex", alignItems:"center", gap:"0.55rem", marginBottom:"1.5rem", padding:"0.75rem 1rem", border:"1px solid rgba(255,80,80,0.22)", background:"rgba(255,80,80,0.04)" }}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="rgba(255,100,100,0.7)" strokeWidth="1.3"><circle cx="6.5" cy="6.5" r="5.5"/><line x1="6.5" y1="4" x2="6.5" y2="7"/><line x1="6.5" y1="9" x2="6.51" y2="9" strokeWidth="1.8"/></svg>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", color:"rgba(255,120,120,0.8)", margin:0 }}>Please select a package to continue.</p>
          </div>
        )}

        {/* add-ons section */}
        <div style={{ borderTop:"1px solid rgba(255,255,255,0.07)", paddingTop:"2rem", marginBottom:"2rem" }}>
          <div style={{ display:"flex", alignItems:"baseline", gap:"1rem", marginBottom:"1.25rem" }}>
            <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.4rem", letterSpacing:"0.04em" }}>ADD-ONS</div>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.3)" }}>OPTIONAL</span>
          </div>
          {addons.map(addon => (
            <AddOnRow
              key={addon.id}
              addon={addon}
              checked={data.addOns.includes(addon.id)}
              onToggle={() => toggleAddon(addon.id)}
            />
          ))}
        </div>

        <ActionBar onBack={onBack} onContinue={handleContinue} canContinue={true} nextLabel="05 LAYOUT" />
      </div>

      {/* STICKY PRICE SUMMARY */}
      <div>
        <PriceSummary data={data} />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   STEP 5 — LAYOUT
══════════════════════════════════════════ */

/* thumbnail grid shown inside the "browse" option card */
const LAYOUT_PREVIEW_IMGS = [
  u("1604812651800-d14f7949aa12",160,110),
  u("1596367437430-ba4c9a7456ac",160,110),
  u("1758275557598-00d4d4b78ef0",160,110),
  u("1596457221755-b96bc3a6df18",160,110),
];

type LayoutOption = "browse" | "upload" | "text-only";

function LayoutOptionCard({
  id, title, description, selected, onSelect, children,
}: {
  id: LayoutOption; title: string; description: string;
  selected: boolean; onSelect: () => void; children?: React.ReactNode;
}) {
  return (
    <div
      onClick={onSelect}
      style={{
        border: selected ? "2px solid #fff" : "1px solid rgba(255,255,255,0.1)",
        background: selected ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.015)",
        cursor:"pointer", position:"relative", overflow:"hidden",
        transition:"border-color 0.18s, background 0.18s",
        display:"flex", flexDirection:"column",
      }}
      onMouseEnter={e => { if (!selected) { (e.currentTarget as HTMLElement).style.borderColor="rgba(255,255,255,0.28)"; (e.currentTarget as HTMLElement).style.background="rgba(255,255,255,0.03)"; }}}
      onMouseLeave={e => { if (!selected) { (e.currentTarget as HTMLElement).style.borderColor="rgba(255,255,255,0.1)"; (e.currentTarget as HTMLElement).style.background="rgba(255,255,255,0.015)"; }}}
    >
      {/* selected top bar */}
      <div style={{ height:3, background: selected ? "#fff" : "transparent", transition:"background 0.18s", flexShrink:0 }} />

      {/* header row */}
      <div style={{ padding:"1.25rem 1.25rem 0.75rem", display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:"0.75rem" }}>
        <div style={{ flex:1 }}>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.16em", color: selected ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.28)", marginBottom:"0.4rem" }}>
            OPTION {id === "browse" ? "01" : id === "upload" ? "02" : "03"}
          </div>
          <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.15rem", letterSpacing:"0.04em", lineHeight:1, marginBottom:"0.5rem" }}>{title}</div>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", lineHeight:1.55, color:"rgba(255,255,255,0.4)", margin:0 }}>{description}</p>
        </div>
        {/* radio */}
        <div style={{ width:20, height:20, borderRadius:"50%", border: selected ? "6px solid #fff" : "1.5px solid rgba(255,255,255,0.28)", background:"transparent", flexShrink:0, transition:"all 0.18s", marginTop:2 }} />
      </div>

      {/* body */}
      <div style={{ padding:"0 1.25rem 1.25rem", flex:1 }}>
        {children}
      </div>
    </div>
  );
}

function UploadZone({
  label, accept, onFiles, hint, files, onRemove, maxFiles = 1, compact = false,
}: {
  label?: string; accept: string; onFiles: (files: File[]) => void;
  hint?: string; files: { name: string; url: string }[];
  onRemove: (i: number) => void; maxFiles?: number; compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault(); setDragging(false);
    const dropped = Array.from(e.dataTransfer.files).slice(0, maxFiles - files.length);
    if (dropped.length) onFiles(dropped);
  }
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []).slice(0, maxFiles - files.length);
    if (selected.length) onFiles(selected);
    e.target.value = "";
  }

  const canAdd = files.length < maxFiles;

  return (
    <div>
      {canAdd && (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          style={{
            border: dragging ? "1.5px dashed rgba(255,255,255,0.55)" : "1.5px dashed rgba(255,255,255,0.18)",
            background: dragging ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.02)",
            padding: compact ? "0.85rem" : "1.5rem 1rem",
            textAlign:"center",
            cursor:"pointer",
            transition:"all 0.18s",
            marginBottom: files.length ? "0.75rem" : 0,
          }}
          onMouseEnter={e => { if (!dragging) { (e.currentTarget as HTMLElement).style.borderColor="rgba(255,255,255,0.35)"; (e.currentTarget as HTMLElement).style.background="rgba(255,255,255,0.04)"; }}}
          onMouseLeave={e => { if (!dragging) { (e.currentTarget as HTMLElement).style.borderColor="rgba(255,255,255,0.18)"; (e.currentTarget as HTMLElement).style.background="rgba(255,255,255,0.02)"; }}}
        >
          {!compact ? (
            <>
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" style={{ display:"block", margin:"0 auto 0.65rem" }}>
                <path d="M14 18V8M9 13l5-5 5 5"/><rect x="4" y="18" width="20" height="6" rx="0" strokeDasharray="3 2"/>
              </svg>
              <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(255,255,255,0.35)", margin:"0 0 0.5rem" }}>
                Drag &amp; drop your file here
              </p>
              <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.22)", margin:"0 0 0.75rem" }}>or</p>
              <div style={{ display:"inline-block", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.18em", padding:"0.4rem 1.1rem", border:"1px solid rgba(255,255,255,0.25)", color:"rgba(255,255,255,0.6)" }}>
                CHOOSE FILE
              </div>
              {hint && <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.08em", color:"rgba(255,255,255,0.2)", margin:"0.65rem 0 0" }}>{hint}</p>}
            </>
          ) : (
            <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:"0.5rem" }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5"><path d="M8 11V5M5 8l3-3 3 3"/><line x1="3" y1="13" x2="13" y2="13"/></svg>
              <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.72rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.45)" }}>
                {label ?? "ADD PHOTOS"}
              </span>
              <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.4rem", letterSpacing:"0.08em", color:"rgba(255,255,255,0.22)" }}>({files.length}/{maxFiles})</span>
            </div>
          )}
        </div>
      )}

      <input ref={inputRef} type="file" accept={accept} multiple={maxFiles > 1} onChange={handleChange} style={{ display:"none" }} />

      {/* thumbnails */}
      {files.length > 0 && (
        <div style={{ display:"flex", flexWrap:"wrap", gap:"0.5rem" }}>
          {files.map((f, i) => (
            <div key={i} style={{ position:"relative", width:72, height:72, background:"#1a1a1a", border:"1px solid rgba(255,255,255,0.1)", overflow:"hidden", flexShrink:0 }}>
              <img src={f.url} alt={f.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
              <button
                onClick={e => { e.stopPropagation(); onRemove(i); }}
                style={{ position:"absolute", top:2, right:2, width:18, height:18, background:"rgba(0,0,0,0.7)", border:"none", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", padding:0 }}
              >
                <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="#fff" strokeWidth="1.5"><line x1="1" y1="1" x2="7" y2="7"/><line x1="7" y1="1" x2="1" y2="7"/></svg>
              </button>
              <div style={{ position:"absolute", bottom:0, left:0, right:0, background:"rgba(0,0,0,0.65)", padding:"2px 4px" }}>
                <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", color:"rgba(255,255,255,0.5)", display:"block", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{f.name}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Step05({
  data, onUpdate, onBack, onContinue, onNavigateLayouts,
}: { data: BookingData; onUpdate: (d: Partial<BookingData>) => void; onBack: () => void; onContinue: () => void; onNavigateLayouts: () => void }) {
  const [submitted, setSubmitted] = useState(false);
  const [layoutFiles, setLayoutFiles] = useState<{ name: string; url: string }[]>([]);
  const [photoFiles, setPhotoFiles] = useState<{ name: string; url: string }[]>([]);

  function addLayoutFiles(files: File[]) {
    const mapped = files.slice(0, 1).map(f => ({ name: f.name, url: URL.createObjectURL(f) }));
    setLayoutFiles(mapped);
    onUpdate({ layoutFileName: mapped[0]?.name ?? "" });
  }
  function removeLayoutFile(i: number) {
    setLayoutFiles(prev => { const next = [...prev]; URL.revokeObjectURL(next[i].url); next.splice(i, 1); return next; });
    onUpdate({ layoutFileName: "" });
  }
  function addPhotoFiles(files: File[]) {
    const remaining = 5 - photoFiles.length;
    const mapped = files.slice(0, remaining).map(f => ({ name: f.name, url: URL.createObjectURL(f) }));
    setPhotoFiles(prev => {
      const next = [...prev, ...mapped];
      onUpdate({ celebrantPhotoNames: next.map(f => f.name) });
      return next;
    });
  }
  function removePhotoFile(i: number) {
    setPhotoFiles(prev => {
      const next = [...prev]; URL.revokeObjectURL(next[i].url); next.splice(i, 1);
      onUpdate({ celebrantPhotoNames: next.map(f => f.name) });
      return next;
    });
  }

  const canContinue = !!data.layoutOption && (
    data.layoutOption !== "upload" || layoutFiles.length > 0
  );

  function handleContinue() {
    setSubmitted(true);
    if (canContinue) onContinue();
  }

  return (
    <div style={{ maxWidth:960, width:"100%", margin:"0 auto", padding:"2.5rem 1.5rem 3rem" }}>
      {/* title block */}
      <div style={{ marginBottom:"2.5rem" }}>
        <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.2em", color:"rgba(255,255,255,0.25)", marginBottom:"0.75rem" }}>STEP 05 OF 07 · LAYOUT</div>
        <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", flexWrap:"wrap", gap:"1rem" }}>
          <h1 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(2rem,5vw,3.5rem)", lineHeight:0.9, letterSpacing:"0.02em", margin:0 }}>
            <span style={{ display:"block" }}>MAKE IT</span>
            <span style={{ display:"block", WebkitTextStroke:"1.5px #fff", color:"transparent" }}>YOURS</span>
            <span style={{ display:"block", background:"#fff", color:"#111", padding:"0 0.06em", width:"fit-content" }}>.</span>
          </h1>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.9rem", lineHeight:1.65, color:"rgba(255,255,255,0.38)", maxWidth:380, margin:0 }}>
            Choose how you'd like your photobooth layout to look.
          </p>
        </div>
      </div>

      {/* three option cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"0.85rem", marginBottom:"2.5rem" }} className="layout-opt-grid">

        {/* OPTION 1 — BROWSE */}
        <LayoutOptionCard
          id="browse"
          title="CHOOSE OUR DESIGN"
          description="Pick from our existing layouts. Our team will prepare it for you."
          selected={data.layoutOption === "browse"}
          onSelect={() => onUpdate({ layoutOption:"browse", layoutFileName:"" })}
        >
          {/* mini layout preview grid */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:4, marginTop:"0.75rem", marginBottom:"1rem", pointerEvents:"none" }}>
            {LAYOUT_PREVIEW_IMGS.map((img, i) => (
              <div key={i} style={{ aspectRatio:"4/3", background:"#1a1a1a", overflow:"hidden", border:"1px solid rgba(255,255,255,0.07)" }}>
                <img src={img} alt="" style={{ width:"100%", height:"100%", objectFit:"cover", filter:"brightness(0.55) grayscale(0.2)", transition:"filter 0.3s" }} />
              </div>
            ))}
          </div>
          <button
            onClick={e => { e.stopPropagation(); onUpdate({ layoutOption:"browse" }); onNavigateLayouts(); }}
            style={{ width:"100%", padding:"0.6rem 0", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.18em", background: data.layoutOption === "browse" ? "#fff" : "rgba(255,255,255,0.07)", border: data.layoutOption === "browse" ? "1px solid #fff" : "1px solid rgba(255,255,255,0.15)", color: data.layoutOption === "browse" ? "#111" : "rgba(255,255,255,0.6)", cursor:"pointer", transition:"all 0.18s" }}>
            BROWSE LAYOUTS
          </button>
        </LayoutOptionCard>

        {/* OPTION 2 — UPLOAD */}
        <LayoutOptionCard
          id="upload"
          title="UPLOAD MY DESIGN"
          description="I already have a preferred layout ready to send."
          selected={data.layoutOption === "upload"}
          onSelect={() => onUpdate({ layoutOption:"upload" })}
        >
          <div style={{ marginTop:"0.75rem" }} onClick={e => e.stopPropagation()}>
            <UploadZone
              accept=".png,.jpg,.jpeg,.pdf"
              onFiles={addLayoutFiles}
              hint="PNG · JPG · JPEG · PDF"
              files={layoutFiles}
              onRemove={removeLayoutFile}
              maxFiles={1}
            />
          </div>
          {submitted && data.layoutOption === "upload" && layoutFiles.length === 0 && (
            <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.08em", color:"rgba(255,100,100,0.75)", marginTop:"0.5rem" }}>Please upload your layout file.</p>
          )}
        </LayoutOptionCard>

        {/* OPTION 3 — TEXT ONLY */}
        <LayoutOptionCard
          id="text-only"
          title="TEXT-ONLY"
          description="No celebrant photo required. We'll design a clean, text-based layout."
          selected={data.layoutOption === "text-only"}
          onSelect={() => onUpdate({ layoutOption:"text-only", layoutFileName:"" })}
        >
          {/* text-only visual mockup */}
          <div style={{ marginTop:"0.75rem", border:"1px solid rgba(255,255,255,0.08)", padding:"0.85rem", pointerEvents:"none", background:"rgba(255,255,255,0.02)", marginBottom:"1rem" }}>
            <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"0.95rem", letterSpacing:"0.06em", color:"rgba(255,255,255,0.5)", marginBottom:"0.35rem", textAlign:"center" }}>HAPPY BIRTHDAY</div>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.65rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.3)", textAlign:"center", marginBottom:"0.5rem" }}>MARIA SANTOS · 18</div>
            <div style={{ display:"flex", justifyContent:"center", gap:4 }}>
              {[1,2,3].map(i => <div key={i} style={{ width:32, height:38, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)" }} />)}
            </div>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.2)", textAlign:"center", marginTop:"0.45rem" }}>PERFECT SHOTS PHOTOBOOTH PH</div>
          </div>
          <button
            onClick={e => { e.stopPropagation(); onUpdate({ layoutOption:"text-only" }); }}
            style={{ width:"100%", padding:"0.6rem 0", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.72rem", letterSpacing:"0.18em", background: data.layoutOption === "text-only" ? "#fff" : "rgba(255,255,255,0.07)", border: data.layoutOption === "text-only" ? "1px solid #fff" : "1px solid rgba(255,255,255,0.15)", color: data.layoutOption === "text-only" ? "#111" : "rgba(255,255,255,0.6)", cursor:"pointer", transition:"all 0.18s" }}>
            USE TEXT-ONLY
          </button>
        </LayoutOptionCard>
      </div>

      {/* validation */}
      {submitted && !data.layoutOption && (
        <div style={{ display:"flex", alignItems:"center", gap:"0.55rem", marginBottom:"1.5rem", padding:"0.75rem 1rem", border:"1px solid rgba(255,80,80,0.22)", background:"rgba(255,80,80,0.04)" }}>
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="rgba(255,100,100,0.7)" strokeWidth="1.3"><circle cx="6.5" cy="6.5" r="5.5"/><line x1="6.5" y1="4" x2="6.5" y2="7"/><line x1="6.5" y1="9" x2="6.51" y2="9" strokeWidth="1.8"/></svg>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", color:"rgba(255,120,120,0.8)", margin:0 }}>Please select a layout option to continue.</p>
        </div>
      )}

      {/* ─── ADD CELEBRANT PHOTOS — optional ─── */}
      <div style={{ borderTop:"1px solid rgba(255,255,255,0.07)", paddingTop:"2rem", marginBottom:"2rem" }}>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:"1rem", marginBottom:"1.25rem", flexWrap:"wrap" }}>
          <div>
            <div style={{ display:"flex", alignItems:"center", gap:"0.75rem", marginBottom:"0.35rem" }}>
              <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.2rem", letterSpacing:"0.04em" }}>ADD CELEBRANT PHOTOS</div>
              <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.3)", padding:"0.2rem 0.5rem", border:"1px solid rgba(255,255,255,0.12)" }}>OPTIONAL</span>
            </div>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", lineHeight:1.6, color:"rgba(255,255,255,0.38)", margin:0, maxWidth:500 }}>
              Optional — upload photos you'd like us to consider for your layout.
            </p>
          </div>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.22)", flexShrink:0 }}>
            UP TO 5 PHOTOS
          </div>
        </div>

        <div style={{ maxWidth:620 }}>
          <UploadZone
            label="ADD PHOTOS"
            accept="image/*"
            onFiles={addPhotoFiles}
            files={photoFiles}
            onRemove={removePhotoFile}
            maxFiles={5}
            compact
          />
        </div>

        {/* important note */}
        <div style={{ display:"flex", alignItems:"flex-start", gap:"0.5rem", marginTop:"1rem", padding:"0.8rem 1rem", border:"1px solid rgba(255,255,255,0.06)", background:"rgba(255,255,255,0.02)", maxWidth:560 }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" style={{ flexShrink:0, marginTop:2 }}><circle cx="6" cy="6" r="5"/><line x1="6" y1="4" x2="6" y2="6.5"/><line x1="6" y1="8.5" x2="6.01" y2="8.5" strokeWidth="1.5"/></svg>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", lineHeight:1.6, color:"rgba(255,255,255,0.3)", margin:0 }}>
            Photos are optional. Your layout can be text-only if no photos are uploaded.
          </p>
        </div>
      </div>

      <ActionBar onBack={onBack} onContinue={handleContinue} canContinue={true} nextLabel="06 LOCATION" />
    </div>
  );
}

/* ══════════════════════════════════════════
   STEP 6 — LOCATION
══════════════════════════════════════════ */
const FREE_AREAS = [
  "Quezon City","Caloocan","Valenzuela","Malabon","Manila","BGC","Taguig",
  "Ortigas","Pasig","Antipolo Lower","Cainta","San Mateo Rizal","Taytay Rizal",
  "Meycauayan","Fairview","North Caloocan","South Caloocan","Pasay",
];

const PAID_AREAS = [
  "Antipolo Upper","Parañaque","Las Piñas","Cavite","Sucat",
  "SJDM Bulacan","Rodriguez Rizal","Baclaran",
];

type TransportStatus = "free" | "paid" | "unknown" | "none";

function detectTransport(address: string): TransportStatus {
  if (!address.trim()) return "none";
  const lower = address.toLowerCase();
  const managedMatch = loadAdminData().areas
    .filter((area) => area.status === "active")
    .find((area) => lower.includes(area.city.toLowerCase()) && (!area.area || lower.includes(area.area.toLowerCase())));
  if (managedMatch) return managedMatch.fee > 0 ? "paid" : "free";
  const isFree = FREE_AREAS.some(a => lower.includes(a.toLowerCase()));
  if (isFree) return "free";
  const isPaid = PAID_AREAS.some(a => lower.includes(a.toLowerCase()));
  if (isPaid) return "paid";
  return "unknown";
}

function TransportBadge({ status }: { status: TransportStatus }) {
  if (status === "none") return null;

  if (status === "free") return (
    <div style={{ border:"1px solid rgba(100,220,130,0.25)", background:"rgba(100,220,130,0.05)", padding:"1.5rem", marginBottom:"1.5rem" }}>
      <div style={{ display:"flex", alignItems:"center", gap:"0.65rem", marginBottom:"0.6rem" }}>
        <div style={{ width:28, height:28, border:"1.5px solid rgba(100,220,130,0.4)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#6ddc82" strokeWidth="2"><polyline points="1.5,6 5,9.5 10.5,2.5"/></svg>
        </div>
        <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.1rem", letterSpacing:"0.06em", color:"#6ddc82" }}>FREE TRANSPORTATION</div>
      </div>
      <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", lineHeight:1.6, color:"rgba(100,220,130,0.6)", margin:0 }}>
        Your location is within our free transportation coverage.
      </p>
    </div>
  );

  if (status === "paid") return (
    <div style={{ border:"1px solid rgba(255,190,80,0.22)", background:"rgba(255,190,80,0.04)", padding:"1.5rem", marginBottom:"1.5rem" }}>
      <div style={{ display:"flex", alignItems:"center", gap:"0.65rem", marginBottom:"0.6rem" }}>
        <div style={{ width:28, height:28, border:"1.5px solid rgba(255,190,80,0.4)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="rgba(255,190,80,0.8)" strokeWidth="1.5"><circle cx="6" cy="6" r="5"/><line x1="6" y1="3.5" x2="6" y2="6.5"/><line x1="6" y1="8.5" x2="6.01" y2="8.5" strokeWidth="1.8"/></svg>
        </div>
        <div>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.14em", color:"rgba(255,190,80,0.6)", marginBottom:"0.25rem" }}>TRANSPORTATION FEE</div>
          <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"1.5rem", letterSpacing:"0.04em", color:"rgba(255,190,80,0.9)", lineHeight:1 }}>₱300+</div>
        </div>
      </div>
      <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", lineHeight:1.6, color:"rgba(255,190,80,0.55)", margin:0 }}>
        Your location is outside our free transportation area. Final transportation fee depends on the exact distance.
      </p>
    </div>
  );

  /* unknown */
  return (
    <div style={{ border:"1px solid rgba(255,255,255,0.1)", background:"rgba(255,255,255,0.02)", padding:"1.25rem", marginBottom:"1.5rem" }}>
      <div style={{ display:"flex", alignItems:"center", gap:"0.65rem", marginBottom:"0.4rem" }}>
        <div style={{ width:24, height:24, border:"1.5px solid rgba(255,255,255,0.25)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5"><circle cx="5.5" cy="5.5" r="4.5"/><line x1="5.5" y1="3" x2="5.5" y2="6"/><line x1="5.5" y1="8" x2="5.51" y2="8" strokeWidth="2"/></svg>
        </div>
        <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.35)" }}>TRANSPORTATION PENDING</div>
      </div>
      <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", lineHeight:1.6, color:"rgba(255,255,255,0.28)", margin:0 }}>
        Area not recognized. Our team will confirm the transportation fee once we verify your exact location.
      </p>
    </div>
  );
}

function AreaList({ title, areas, color }: { title: string; areas: string[]; color: string }) {
  return (
    <div>
      <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.28)", marginBottom:"0.75rem" }}>
        {title}
      </div>
      <div style={{ display:"flex", flexWrap:"wrap", gap:"0.35rem" }}>
        {areas.map(area => (
          <span key={area} style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.76rem", padding:"0.28rem 0.65rem", border:`1px solid ${color}`, color, background:"rgba(255,255,255,0.015)", lineHeight:1.4 }}>
            {area}
          </span>
        ))}
      </div>
    </div>
  );
}

function Step06({
  data, onUpdate, onBack, onContinue,
}: { data: BookingData; onUpdate: (d: Partial<BookingData>) => void; onBack: () => void; onContinue: () => void }) {
  const [submitted, setSubmitted] = useState(false);
  const [addressTouched, setAddressTouched] = useState(false);
  const [mapsError, setMapsError] = useState<string | null>(null);
  const canContinue = data.eventAddress.trim().length >= 5;
  const transportStatus = detectTransport(data.eventAddress);

  function validateMaps(v: string) {
    if (!v.trim()) { setMapsError(null); return; }
    const isLink = v.startsWith("http") || v.includes("maps.google") || v.includes("goo.gl") || v.includes("maps.app");
    setMapsError(isLink ? null : "Enter a valid Google Maps link starting with https://");
  }

  function handleContinue() {
    setSubmitted(true);
    setAddressTouched(true);
    if (canContinue) onContinue();
  }

  return (
    <div style={{ maxWidth:900, width:"100%", margin:"0 auto", padding:"2.5rem 1.5rem 3rem", display:"grid", gridTemplateColumns:"1fr 1fr", gap:"3.5rem", alignItems:"start" }} className="booking-grid">

      {/* LEFT */}
      <div className="booking-left">
        <div style={{ marginBottom:"2.5rem" }}>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.2em", color:"rgba(255,255,255,0.25)", marginBottom:"0.75rem" }}>STEP 06 OF 07 · LOCATION</div>
          <h1 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(2rem,4.5vw,3.5rem)", lineHeight:0.9, letterSpacing:"0.02em" }}>
            <span style={{ display:"block" }}>WHERE&apos;S</span>
            <span style={{ display:"block", WebkitTextStroke:"1.5px #fff", color:"transparent" }}>THE</span>
            <span style={{ display:"block", background:"#fff", color:"#111", padding:"0 0.06em", width:"fit-content" }}>PARTY?</span>
          </h1>
        </div>

        {/* schedule recap */}
        <ScheduleSummary data={data} />

        {/* transport badge — live */}
        <TransportBadge status={transportStatus} />

        {/* coverage map visual */}
        <div style={{ border:"1px solid rgba(255,255,255,0.07)", padding:"1.25rem", background:"rgba(255,255,255,0.01)" }}>
          {/* stylized "map" header */}
          <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginBottom:"1.1rem" }}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.2">
              <path d="M6.5 1C4.015 1 2 3.015 2 5.5c0 3.5 4.5 7 4.5 7s4.5-3.5 4.5-7C11 3.015 8.985 1 6.5 1z"/>
              <circle cx="6.5" cy="5.5" r="1.5"/>
            </svg>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.3)" }}>COVERAGE MAP</span>
          </div>

          {/* abstract map graphic */}
          <div style={{ position:"relative", height:160, background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.05)", overflow:"hidden", marginBottom:"1rem" }}>
            {/* grid lines */}
            {[...Array(5)].map((_,i) => (
              <div key={i} style={{ position:"absolute", top:`${(i+1)*20}%`, left:0, right:0, height:1, background:"rgba(255,255,255,0.04)" }}/>
            ))}
            {[...Array(7)].map((_,i) => (
              <div key={i} style={{ position:"absolute", left:`${(i+1)*14.3}%`, top:0, bottom:0, width:1, background:"rgba(255,255,255,0.04)" }}/>
            ))}
            {/* metro manila silhouette blobs */}
            <svg viewBox="0 0 300 160" style={{ position:"absolute", inset:0, width:"100%", height:"100%" }} fill="none">
              <ellipse cx="150" cy="80" rx="90" ry="55" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.08)" strokeWidth="1"/>
              <ellipse cx="150" cy="80" rx="55" ry="35" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
              {/* free zone fill */}
              <ellipse cx="148" cy="78" rx="52" ry="32" fill={transportStatus === "free" ? "rgba(100,220,130,0.12)" : "rgba(100,220,130,0.05)"} stroke={transportStatus === "free" ? "rgba(100,220,130,0.3)" : "rgba(100,220,130,0.12)"} strokeWidth="1"/>
              {/* paid ring */}
              <ellipse cx="148" cy="79" rx="78" ry="48" fill="none" stroke={transportStatus === "paid" ? "rgba(255,190,80,0.35)" : "rgba(255,190,80,0.1)"} strokeWidth="1" strokeDasharray="4 3"/>
              {/* center pin */}
              <circle cx="148" cy="78" r="4" fill={transportStatus === "free" ? "rgba(100,220,130,0.7)" : transportStatus === "paid" ? "rgba(255,190,80,0.7)" : "rgba(255,255,255,0.25)"}/>
              <line x1="148" y1="74" x2="148" y2="68" stroke={transportStatus === "free" ? "rgba(100,220,130,0.6)" : "rgba(255,255,255,0.2)"} strokeWidth="1"/>
              {/* user pin — appears when address is entered */}
              {transportStatus !== "none" && (
                <>
                  <circle cx={transportStatus === "paid" ? 200 : 160} cy={transportStatus === "paid" ? 55 : 68} r="3.5"
                    fill={transportStatus === "free" ? "rgba(100,220,130,0.9)" : "rgba(255,190,80,0.9)"}/>
                  <line x1={transportStatus === "paid" ? 200 : 160} y1={transportStatus === "paid" ? 51.5 : 64.5}
                        x2={transportStatus === "paid" ? 200 : 160} y2={transportStatus === "paid" ? 45 : 58}
                        stroke={transportStatus === "free" ? "rgba(100,220,130,0.7)" : "rgba(255,190,80,0.7)"} strokeWidth="1"/>
                </>
              )}
            </svg>
            {/* legend */}
            <div style={{ position:"absolute", bottom:"0.5rem", right:"0.5rem", display:"flex", flexDirection:"column", gap:"0.25rem" }}>
              <div style={{ display:"flex", alignItems:"center", gap:"0.3rem" }}>
                <div style={{ width:8, height:8, background:"rgba(100,220,130,0.3)", border:"1px solid rgba(100,220,130,0.4)" }} />
                <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.06em", color:"rgba(255,255,255,0.25)" }}>FREE ZONE</span>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:"0.3rem" }}>
                <div style={{ width:8, height:8, background:"rgba(255,190,80,0.15)", border:"1px dashed rgba(255,190,80,0.4)" }} />
                <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.38rem", letterSpacing:"0.06em", color:"rgba(255,255,255,0.25)" }}>FEE ZONE</span>
              </div>
            </div>
          </div>

          {/* area lists */}
          <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
            <AreaList title="FREE TRANSPORTATION AREAS" areas={FREE_AREAS} color="rgba(100,220,130,0.5)" />
            <AreaList title="PAID TRANSPORTATION AREAS" areas={PAID_AREAS} color="rgba(255,190,80,0.45)" />
          </div>

          {/* disclaimer */}
          <div style={{ display:"flex", alignItems:"flex-start", gap:"0.45rem", marginTop:"1rem", paddingTop:"0.85rem", borderTop:"1px solid rgba(255,255,255,0.06)" }}>
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" style={{ flexShrink:0, marginTop:2 }}><circle cx="5.5" cy="5.5" r="4.5"/><line x1="5.5" y1="3.5" x2="5.5" y2="6"/><line x1="5.5" y1="7.8" x2="5.51" y2="7.8" strokeWidth="1.5"/></svg>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.72rem", lineHeight:1.6, color:"rgba(255,255,255,0.25)", margin:0 }}>
              Transportation pricing is subject to final location verification by our team.
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT — form */}
      <div className="booking-right">

        {/* event address */}
        <div style={{ marginBottom:"1.5rem" }}>
          <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.38)", marginBottom:"0.5rem" }}>
            EVENT ADDRESS <span style={{ color:"rgba(255,120,120,0.8)" }}>*</span>
          </label>
          <div style={{ position:"relative" }}>
            <div style={{ position:"absolute", left:"0.9rem", top:"50%", transform:"translateY(-50%)", pointerEvents:"none" }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2">
                <path d="M7 1C4.791 1 3 2.791 3 5c0 3.5 4 8 4 8s4-4.5 4-8c0-2.209-1.791-4-4-4z"/>
                <circle cx="7" cy="5" r="1.5"/>
              </svg>
            </div>
            <textarea
              placeholder="e.g. 123 Katipunan Ave, Quezon City, Metro Manila"
              value={data.eventAddress}
              onChange={e => { onUpdate({ eventAddress: e.target.value }); setAddressTouched(true); }}
              onBlur={() => setAddressTouched(true)}
              rows={3}
              style={{
                width:"100%",
                background:"rgba(255,255,255,0.035)",
                border: (submitted || addressTouched) && !canContinue
                  ? "1px solid rgba(255,90,90,0.5)"
                  : data.eventAddress.trim()
                  ? "1px solid rgba(255,255,255,0.2)"
                  : "1px solid rgba(255,255,255,0.1)",
                color:"#f0ece3",
                fontFamily:"'DM Sans',sans-serif",
                fontSize:"0.9rem",
                lineHeight:1.6,
                padding:"0.85rem 1rem 0.85rem 2.5rem",
                resize:"vertical",
                outline:"none",
                boxSizing:"border-box",
                transition:"border-color 0.15s",
                minHeight:80,
              }}
              onFocus={e => { e.target.style.borderColor="rgba(255,255,255,0.35)"; }}
              onBlurCapture={e => {
                e.target.style.borderColor = (submitted || addressTouched) && !canContinue
                  ? "rgba(255,90,90,0.5)"
                  : data.eventAddress.trim()
                  ? "rgba(255,255,255,0.2)"
                  : "rgba(255,255,255,0.1)";
              }}
            />
          </div>
          {(submitted || addressTouched) && !data.eventAddress.trim() && (
            <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.08em", color:"rgba(255,100,100,0.75)", marginTop:"0.4rem" }}>Event address is required.</p>
          )}
          {(submitted || addressTouched) && data.eventAddress.trim() && data.eventAddress.trim().length < 5 && (
            <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.08em", color:"rgba(255,100,100,0.75)", marginTop:"0.4rem" }}>Please enter a complete address.</p>
          )}
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.72rem", color:"rgba(255,255,255,0.2)", marginTop:"0.35rem" }}>Include barangay, city, and province if applicable.</p>
        </div>

        {/* google maps link */}
        <div style={{ marginBottom:"2rem" }}>
          <label style={{ display:"block", fontFamily:"'Space Mono',monospace", fontSize:"0.5rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.38)", marginBottom:"0.5rem" }}>
            GOOGLE MAPS LINK
            <span style={{ marginLeft:8, color:"rgba(255,255,255,0.22)", fontSize:"0.44rem" }}>OPTIONAL</span>
          </label>
          <div style={{ position:"relative" }}>
            <div style={{ position:"absolute", left:"0.9rem", top:"50%", transform:"translateY(-50%)", pointerEvents:"none" }}>
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2">
                <path d="M5.5 2.5L2 7.5h4l-.5 3.5 4.5-5H6z"/>
              </svg>
            </div>
            <input
              type="url"
              inputMode="url"
              placeholder="https://maps.google.com/..."
              value={data.mapsLink}
              onChange={e => { onUpdate({ mapsLink: e.target.value }); validateMaps(e.target.value); }}
              style={{
                width:"100%", height:52,
                background:"rgba(255,255,255,0.035)",
                border: mapsError ? "1px solid rgba(255,90,90,0.5)" : data.mapsLink ? "1px solid rgba(255,255,255,0.2)" : "1px solid rgba(255,255,255,0.1)",
                color:"#f0ece3",
                fontFamily:"'DM Sans',sans-serif",
                fontSize:"0.88rem",
                padding:"0 1rem 0 2.5rem",
                outline:"none",
                boxSizing:"border-box",
                transition:"border-color 0.15s",
              }}
              onFocus={e => { e.target.style.borderColor="rgba(255,255,255,0.35)"; }}
              onBlur={e => {
                validateMaps(e.target.value);
                e.target.style.borderColor = mapsError ? "rgba(255,90,90,0.5)" : data.mapsLink ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.1)";
              }}
            />
            {data.mapsLink && !mapsError && (
              <div style={{ position:"absolute", right:"0.85rem", top:"50%", transform:"translateY(-50%)" }}>
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="#6ddc82" strokeWidth="1.8"><polyline points="2,6.5 5.5,10 11,3"/></svg>
              </div>
            )}
          </div>
          {mapsError && (
            <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.08em", color:"rgba(255,100,100,0.75)", marginTop:"0.4rem" }}>{mapsError}</p>
          )}
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.72rem", color:"rgba(255,255,255,0.2)", marginTop:"0.35rem" }}>
            Sharing a pin helps us confirm your exact location faster.
          </p>
        </div>

        {/* transport status inline — mirrors left column on mobile */}
        <div className="transport-inline-mobile">
          <TransportBadge status={transportStatus} />
        </div>

        {/* submit error */}
        {submitted && !canContinue && (
          <div style={{ display:"flex", alignItems:"center", gap:"0.55rem", marginBottom:"1.5rem", padding:"0.75rem 1rem", border:"1px solid rgba(255,80,80,0.22)", background:"rgba(255,80,80,0.04)" }}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="rgba(255,100,100,0.7)" strokeWidth="1.3"><circle cx="6.5" cy="6.5" r="5.5"/><line x1="6.5" y1="4" x2="6.5" y2="7"/><line x1="6.5" y1="9" x2="6.51" y2="9" strokeWidth="1.8"/></svg>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.8rem", color:"rgba(255,120,120,0.8)", margin:0 }}>Please enter your event address to continue.</p>
          </div>
        )}

        <ActionBar onBack={onBack} onContinue={handleContinue} canContinue={true} nextLabel="07 REVIEW" />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   BOOKING CONFIRMATION SCREEN
══════════════════════════════════════════ */
function genRef(dateKey: string | null): string {
  const d = dateKey ? dateKey.replace(/-/g, "") : "00000000";
  return `PS-${d}-0001`;
}

function ConfirmRow({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div style={{ display:"flex", alignItems:"flex-start", gap:"0", borderBottom:"1px solid rgba(255,255,255,0.06)", padding:"0.85rem 0" }}>
      <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.28)", width:130, flexShrink:0, paddingTop:"0.1rem" }}>{label}</span>
      <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.9rem", lineHeight:1.4, color: accent ?? "rgba(255,255,255,0.8)", flex:1 }}>{value}</span>
    </div>
  );
}

function BookingConfirmation({ data, onHome, onCheckStatus }: { data: BookingData; onHome: () => void; onCheckStatus: () => void }) {
  const [copied, setCopied] = useState(false);
  const ref = genRef(data.selectedDate);
  const pkg = PACKAGES.find(p => p.id === data.packageId);
  const addOnTotal = data.addOns.reduce((s, id) => { const a = getAddOns().find(a => a.id === id); return s + (a?.price ?? 0); }, 0);
  const total = (pkg?.price ?? 0) + addOnTotal;
  const transportStatus = detectTransport(data.eventAddress);
  const schedDate = data.selectedDate ? formatDateDisplay(data.selectedDate) : null;
  const contactMethodLabel = CONTACT_METHODS.find(m => m.id === data.contactMethod)?.label ?? "Viber";
  const eventLabel = data.celebrantName
    ? `${data.celebrantName}${data.eventType ? `'s ${data.eventType}` : ""}`
    : data.eventType || "—";

  function copyRef() {
    navigator.clipboard.writeText(ref).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  }

  return (
    <div style={{ background:"#111010", color:"#f0ece3", minHeight:"100vh" }}>
      {/* header */}
      <header style={{ borderBottom:"1px solid rgba(255,255,255,0.07)", padding:"0 1.5rem", height:64, display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100, background:"rgba(17,16,16,0.97)", backdropFilter:"blur(12px)" }}>
        <img src={logoImg} alt="Perfect Shots Photobooth PH" style={{ height:42, width:"auto", objectFit:"contain" }} />
        <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.22)" }}>BOOKING CONFIRMED</span>
      </header>

      <div style={{ maxWidth:780, margin:"0 auto", padding:"4rem 1.5rem 5rem" }}>

        {/* ── animated checkmark ── */}
        <div style={{ display:"flex", flexDirection:"column", alignItems:"center", marginBottom:"3rem" }}>
          <div style={{ position:"relative", width:100, height:100, marginBottom:"1.75rem" }}>
            {/* pulsing ring */}
            <div style={{ position:"absolute", inset:-8, border:"1px solid rgba(100,220,130,0.15)", borderRadius:"50%", animation:"cfm-pulse 2.5s ease-in-out infinite" }} />
            <div style={{ position:"absolute", inset:-18, border:"1px solid rgba(100,220,130,0.07)", borderRadius:"50%", animation:"cfm-pulse 2.5s ease-in-out infinite 0.4s" }} />
            {/* circle */}
            <svg width="100" height="100" viewBox="0 0 100 100" fill="none" style={{ position:"absolute", inset:0 }}>
              <circle cx="50" cy="50" r="48" stroke="rgba(100,220,130,0.25)" strokeWidth="1.5" />
              <circle cx="50" cy="50" r="48" stroke="#6ddc82" strokeWidth="2" strokeDasharray="301" strokeDashoffset="0" strokeLinecap="round" style={{ animation:"cfm-ring 1s ease-out forwards" }} />
            </svg>
            {/* checkmark */}
            <svg width="100" height="100" viewBox="0 0 100 100" fill="none" style={{ position:"absolute", inset:0 }}>
              <polyline points="28,52 43,67 72,35" stroke="#6ddc82" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="60" strokeDashoffset="0" style={{ animation:"cfm-check 0.5s ease-out 0.7s both" }} />
            </svg>
          </div>

          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.52rem", letterSpacing:"0.25em", color:"rgba(100,220,130,0.7)", marginBottom:"1.1rem", textAlign:"center" }}>
            BOOKING REQUEST RECEIVED
          </div>
          <h1 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(2.5rem,7vw,5.5rem)", lineHeight:0.88, letterSpacing:"0.02em", textAlign:"center", marginBottom:0 }}>
            <span style={{ display:"block" }}>BOOKING REQUEST</span>
            <span style={{ display:"block", background:"#fff", color:"#111", padding:"0.02em 0.08em", width:"fit-content", margin:"0 auto" }}>RECEIVED.</span>
          </h1>
        </div>

        {/* ── reference block ── */}
        <div style={{ border:"2px solid rgba(255,255,255,0.14)", padding:"1.5rem", marginBottom:"2.5rem", position:"relative", overflow:"hidden" }}>
          {/* ghost watermark */}
          <div style={{ position:"absolute", top:"50%", right:"-1rem", transform:"translateY(-50%)", fontFamily:"'Anton',sans-serif", fontSize:"5rem", color:"rgba(255,255,255,0.025)", lineHeight:1, pointerEvents:"none", userSelect:"none" }}>REF</div>
          <div style={{ position:"relative", zIndex:1, display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:"1rem" }}>
            <div>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.16em", color:"rgba(255,255,255,0.3)", marginBottom:"0.4rem" }}>BOOKING REFERENCE</div>
              <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(1.5rem,4vw,2.5rem)", letterSpacing:"0.1em", color:"#fff" }}>{ref}</div>
            </div>
            <button
              onClick={copyRef}
              style={{ display:"flex", alignItems:"center", gap:"0.45rem", background: copied ? "rgba(100,220,130,0.12)" : "rgba(255,255,255,0.05)", border: copied ? "1px solid rgba(100,220,130,0.3)" : "1px solid rgba(255,255,255,0.15)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:"0.72rem", letterSpacing:"0.14em", color: copied ? "#6ddc82" : "rgba(255,255,255,0.55)", padding:"0.55rem 1rem", cursor:"pointer", transition:"all 0.2s", flexShrink:0 }}
              onMouseEnter={e => { if (!copied) { e.currentTarget.style.borderColor="rgba(255,255,255,0.35)"; e.currentTarget.style.color="rgba(255,255,255,0.85)"; }}}
              onMouseLeave={e => { if (!copied) { e.currentTarget.style.borderColor="rgba(255,255,255,0.15)"; e.currentTarget.style.color="rgba(255,255,255,0.55)"; }}}
            >
              {copied
                ? <><svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="1.5,5.5 4,8.5 9.5,2.5"/></svg> COPIED</>
                : <><svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="1" y="3" width="7" height="7" rx="0"/><path d="M3 3V1.5h7v7H8.5"/></svg> COPY REF</>
              }
            </button>
          </div>
        </div>

        {/* ── status + message ── */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1rem", marginBottom:"2.5rem" }} className="cfm-status-grid">
          {/* status pill */}
          <div style={{ border:"1px solid rgba(255,255,255,0.1)", padding:"1.25rem", display:"flex", alignItems:"center", gap:"0.75rem" }}>
            <div style={{ width:10, height:10, borderRadius:"50%", background:"rgba(255,200,80,0.9)", flexShrink:0, animation:"cfm-dot 2s ease-in-out infinite", boxShadow:"0 0 0 0 rgba(255,200,80,0.4)" }} />
            <div>
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.28)", marginBottom:"0.25rem" }}>STATUS</div>
              <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"1rem", letterSpacing:"0.1em", color:"rgba(255,200,80,0.9)" }}>PENDING REVIEW</div>
            </div>
          </div>

          {/* confirmation message */}
          <div style={{ border:"1px solid rgba(255,255,255,0.1)", padding:"1.25rem" }}>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.28)", marginBottom:"0.35rem" }}>MESSAGE</div>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", lineHeight:1.55, color:"rgba(255,255,255,0.6)", margin:0 }}>
              Thank you! Your booking request has been successfully submitted.
            </p>
          </div>
        </div>

        {/* ── booking summary card ── */}
        <div style={{ border:"1px solid rgba(255,255,255,0.1)", marginBottom:"2rem" }}>
          <div style={{ padding:"1rem 1.5rem", borderBottom:"1px solid rgba(255,255,255,0.07)", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.82rem", letterSpacing:"0.14em" }}>BOOKING SUMMARY</span>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.28)" }}>{ref}</span>
          </div>
          <div style={{ padding:"0 1.5rem" }}>
            <ConfirmRow label="CLIENT" value={data.clientName || "—"} />
            <ConfirmRow label="EVENT" value={eventLabel} />
            <ConfirmRow label="DATE" value={schedDate ? `${schedDate.dayName}, ${schedDate.monthName} ${schedDate.day}, ${schedDate.year}` : "—"} />
            <ConfirmRow label="TIME" value={data.startHour !== null && data.endHour !== null ? `${HOURS[data.startHour].label} – ${HOURS[data.endHour].label}` : "—"} />
            <ConfirmRow label="PACKAGE" value={pkg?.name ?? "—"} />
            <ConfirmRow
              label="TRANSPORTATION"
              value={transportStatus === "free" ? "FREE" : transportStatus === "paid" ? "₱300+ (TBD)" : "Pending verification"}
              accent={transportStatus === "free" ? "#6ddc82" : transportStatus === "paid" ? "rgba(255,190,80,0.85)" : undefined}
            />
            <ConfirmRow label="ESTIMATED TOTAL" value={pkg ? fmt(total) + (transportStatus === "paid" ? " + transport" : "") : "—"} accent="#fff" />
          </div>
          <div style={{ padding:"1rem 1.5rem", borderTop:"1px solid rgba(255,255,255,0.06)", display:"flex", alignItems:"center", gap:"0.5rem" }}>
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2"><circle cx="5.5" cy="5.5" r="4.5"/><line x1="5.5" y1="3.5" x2="5.5" y2="5.8"/><line x1="5.5" y1="7.5" x2="5.51" y2="7.5" strokeWidth="1.8"/></svg>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.75rem", lineHeight:1.6, color:"rgba(255,255,255,0.3)", margin:0 }}>
              Our team will review your request and contact you using the details you provided.
            </p>
          </div>
        </div>

        {/* ── save reference note ── */}
        <div style={{ display:"flex", alignItems:"flex-start", gap:"0.65rem", padding:"1rem 1.25rem", border:"1px dashed rgba(255,255,255,0.12)", background:"rgba(255,255,255,0.015)", marginBottom:"2.5rem" }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" style={{ flexShrink:0, marginTop:2 }}>
            <path d="M7 1l1.2 3.7H12l-3.1 2.3 1.2 3.7L7 8.4l-3.1 2.3 1.2-3.7L2 4.7h3.8z"/>
          </svg>
          <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", lineHeight:1.65, color:"rgba(255,255,255,0.4)", margin:0 }}>
            <strong style={{ color:"rgba(255,255,255,0.65)", fontWeight:600 }}>Save your booking reference.</strong>{" "}
            You can use <strong style={{ color:"rgba(255,255,255,0.65)", fontWeight:600 }}>{ref}</strong> to check your booking status without creating an account.
          </p>
        </div>

        {/* ── action buttons ── */}
        <div style={{ display:"flex", gap:"0.75rem", flexWrap:"wrap" }} className="cfm-buttons">
          <button
            onClick={onCheckStatus}
            style={{ flex:1, minWidth:200, height:56, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.2)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.9rem", letterSpacing:"0.15em", color:"rgba(255,255,255,0.7)", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:"0.5rem", transition:"all 0.18s" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.45)"; e.currentTarget.style.color="#fff"; e.currentTarget.style.background="rgba(255,255,255,0.09)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.2)"; e.currentTarget.style.color="rgba(255,255,255,0.7)"; e.currentTarget.style.background="rgba(255,255,255,0.06)"; }}
          >
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="6.5" cy="6.5" r="5.5"/><line x1="6.5" y1="4" x2="6.5" y2="7"/><line x1="6.5" y1="9" x2="6.51" y2="9" strokeWidth="2"/></svg>
            CHECK BOOKING STATUS
          </button>

          <button
            onClick={onHome}
            style={{ flex:1, minWidth:200, height:56, background:"#fff", border:"none", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.9rem", letterSpacing:"0.15em", color:"#111", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:"0.5rem", transition:"background 0.18s" }}
            onMouseEnter={e => { e.currentTarget.style.background="#e8e4dc"; }}
            onMouseLeave={e => { e.currentTarget.style.background="#fff"; }}
          >
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="8,1 3,5.5 8,10"/></svg>
            BACK TO HOME
          </button>
        </div>

        {/* contact reminder */}
        <div style={{ marginTop:"2rem", textAlign:"center" }}>
          <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.22)", lineHeight:1.8 }}>
            ✦ Expect a response within 24 hours via {contactMethodLabel}<br/>
            ✦ Please do not make payments until your booking is confirmed<br/>
            ✦ Your slot is reserved only upon full confirmation
          </p>
        </div>
      </div>

      <style>{`
        @keyframes cfm-ring { from { stroke-dashoffset: 301; } to { stroke-dashoffset: 0; } }
        @keyframes cfm-check { from { stroke-dashoffset: 60; } to { stroke-dashoffset: 0; } }
        @keyframes cfm-pulse { 0%,100% { opacity:0.3; transform:scale(1); } 50% { opacity:0.7; transform:scale(1.04); } }
        @keyframes cfm-dot { 0%,100% { box-shadow:0 0 0 0 rgba(255,200,80,0.4); } 50% { box-shadow:0 0 0 8px rgba(255,200,80,0); } }
        @media (max-width:560px) {
          .cfm-status-grid { grid-template-columns: 1fr !important; }
          .cfm-buttons { flex-direction: column; }
        }
      `}</style>
    </div>
  );
}

/* ══════════════════════════════════════════
   STEP 7 — REVIEW
══════════════════════════════════════════ */
function SectionCard({
  title, stepNum, onEdit, children,
}: { title: string; stepNum: number; onEdit: (s: number) => void; children: React.ReactNode }) {
  return (
    <div style={{ borderBottom:"1px solid rgba(255,255,255,0.07)", paddingBottom:"1.5rem", marginBottom:"1.5rem" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"0.85rem" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"0.6rem" }}>
          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.25)" }}>{pad(stepNum)}</span>
          <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:"0.8rem", letterSpacing:"0.14em" }}>{title}</span>
        </div>
        <button
          onClick={() => onEdit(stepNum - 1)}
          style={{ background:"none", border:"1px solid rgba(255,255,255,0.14)", fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.4)", padding:"0.3rem 0.65rem", cursor:"pointer", display:"flex", alignItems:"center", gap:"0.35rem", transition:"all 0.15s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.35)"; e.currentTarget.style.color="rgba(255,255,255,0.8)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.14)"; e.currentTarget.style.color="rgba(255,255,255,0.4)"; }}
        >
          <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 8l1.5-1.5L6 3l1-1 1 1-1 1-3.5 3.5L2 8H1z"/><line x1="5" y1="3" x2="7" y2="5"/></svg>
          EDIT
        </button>
      </div>
      {children}
    </div>
  );
}

function ReviewRow({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div style={{ display:"flex", alignItems:"flex-start", gap:"0.75rem", marginBottom:"0.5rem" }}>
      <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.1em", color:"rgba(255,255,255,0.25)", minWidth:96, flexShrink:0, paddingTop:"0.15rem" }}>{label}</span>
      <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.88rem", color: muted ? "rgba(255,255,255,0.32)" : "rgba(255,255,255,0.8)", lineHeight:1.45 }}>{value}</span>
    </div>
  );
}

function Step07({
  data, onEdit, onSubmit, onHome, onCheckStatus,
}: { data: BookingData; onEdit: (step: number) => void; onSubmit: () => void; onHome: () => void; onCheckStatus: () => void }) {
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState(false);

  const pkg = PACKAGES.find(p => p.id === data.packageId);
  const addOnItems = data.addOns.map(id => getAddOns().find(a => a.id === id)).filter(Boolean) as AddOn[];
  const addOnTotal = addOnItems.reduce((s, a) => s + a.price, 0);
  const total = (pkg?.price ?? 0) + addOnTotal;
  const transportStatus = detectTransport(data.eventAddress);

  /* formatted schedule */
  const schedDate = data.selectedDate ? formatDateDisplay(data.selectedDate) : null;
  const schedStr = schedDate
    ? `${schedDate.monthName} ${schedDate.day}, ${schedDate.year}`
    : "—";
  const timeStr = data.startHour !== null && data.endHour !== null
    ? `${HOURS[data.startHour].label} – ${HOURS[data.endHour].label}`
    : "—";
  const hrs = data.startHour !== null && data.endHour !== null && data.endHour > data.startHour
    ? `${data.endHour - data.startHour} hour${data.endHour - data.startHour !== 1 ? "s" : ""}`
    : "";

  const layoutLabel =
    data.layoutOption === "browse" ? "Choose from our designs"
    : data.layoutOption === "upload" ? (data.layoutFileName || "Custom layout uploaded")
    : data.layoutOption === "text-only" ? "Text-only layout"
    : "—";

  const contactMethodLabel = CONTACT_METHODS.find(m => m.id === data.contactMethod)?.label ?? "—";

  function handleSubmit() {
    setSubmitted(true);
    if (!agreed) return;
    setDone(true);
    onSubmit();
  }

  /* ── success screen ── */
  if (done) return <BookingConfirmation data={data} onHome={onHome} onCheckStatus={onCheckStatus} />;

  return (
    <div style={{ maxWidth:1060, width:"100%", margin:"0 auto", padding:"2.5rem 1.5rem 3rem", display:"grid", gridTemplateColumns:"1fr 320px", gap:"3rem", alignItems:"start" }} className="booking-grid-wide">

      {/* MAIN — summary sections */}
      <div>
        <div style={{ marginBottom:"2.25rem" }}>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.2em", color:"rgba(255,255,255,0.25)", marginBottom:"0.75rem" }}>STEP 07 OF 07 · REVIEW</div>
          <h1 style={{ fontFamily:"'Anton',sans-serif", fontSize:"clamp(2rem,4.5vw,3.5rem)", lineHeight:0.9, letterSpacing:"0.02em" }}>
            <span style={{ display:"block" }}>ONE LAST</span>
            <span style={{ display:"block", WebkitTextStroke:"1.5px #fff", color:"transparent" }}>LOOK</span>
            <span style={{ display:"block", background:"#fff", color:"#111", padding:"0 0.06em", width:"fit-content" }}>.</span>
          </h1>
        </div>

        {/* CLIENT */}
        <SectionCard title="CLIENT DETAILS" stepNum={2} onEdit={onEdit}>
          <ReviewRow label="NAME" value={data.clientName || "—"} />
          <ReviewRow label="CONTACT" value={data.contactNumber || "—"} />
          {data.emailAddress && <ReviewRow label="EMAIL" value={data.emailAddress} />}
          <ReviewRow label="VIA" value={contactMethodLabel} />
        </SectionCard>

        {/* EVENT */}
        <SectionCard title="EVENT" stepNum={3} onEdit={onEdit}>
          <ReviewRow label="CELEBRANT" value={[data.celebrantName, data.celebrantAge ? `Age ${data.celebrantAge}` : ""].filter(Boolean).join(" · ") || "—"} />
          <ReviewRow label="TYPE" value={data.eventType ? `${EVENT_ICONS[data.eventType] ?? ""} ${data.eventType}`.trim() : "—"} />
          {data.eventTheme && <ReviewRow label="THEME" value={data.eventTheme} />}
          {data.customerNotes && <ReviewRow label="NOTES" value={data.customerNotes} />}
        </SectionCard>

        {/* SCHEDULE */}
        <SectionCard title="SCHEDULE" stepNum={1} onEdit={onEdit}>
          <ReviewRow label="DATE" value={schedStr} />
          <ReviewRow label="TIME" value={timeStr} />
          {hrs && <ReviewRow label="DURATION" value={hrs} />}
        </SectionCard>

        {/* PACKAGE */}
        <SectionCard title="PACKAGE" stepNum={4} onEdit={onEdit}>
          <ReviewRow label="PACKAGE" value={pkg ? pkg.name : "—"} />
          <ReviewRow label="PRICE" value={pkg ? fmt(pkg.price) : "—"} />
          <div style={{ marginTop:"0.75rem" }}>
            <ReviewRow label="ADD-ONS" value={addOnItems.length ? "" : "None"} muted={!addOnItems.length} />
            {addOnItems.map(a => (
              <ReviewRow key={a.id} label="" value={`${a.name} · +${fmt(a.price)}`} />
            ))}
          </div>
        </SectionCard>

        {/* LAYOUT */}
        <SectionCard title="LAYOUT" stepNum={5} onEdit={onEdit}>
          <ReviewRow label="OPTION" value={layoutLabel} />
          {data.celebrantPhotoNames.length > 0
            ? <ReviewRow label="PHOTOS" value={`${data.celebrantPhotoNames.length} photo${data.celebrantPhotoNames.length !== 1 ? "s" : ""} uploaded`} />
            : <ReviewRow label="PHOTOS" value="None uploaded" muted />
          }
        </SectionCard>

        {/* LOCATION */}
        <SectionCard title="LOCATION" stepNum={6} onEdit={onEdit}>
          <ReviewRow label="ADDRESS" value={data.eventAddress || "—"} />
          {data.mapsLink && <ReviewRow label="MAP LINK" value="Link provided" />}
          <div style={{ marginTop:"0.75rem", display:"inline-flex", alignItems:"center", gap:"0.45rem", padding:"0.35rem 0.75rem", border: transportStatus === "free" ? "1px solid rgba(100,220,130,0.28)" : transportStatus === "paid" ? "1px solid rgba(255,190,80,0.28)" : "1px solid rgba(255,255,255,0.12)", background: transportStatus === "free" ? "rgba(100,220,130,0.05)" : transportStatus === "paid" ? "rgba(255,190,80,0.05)" : "rgba(255,255,255,0.02)" }}>
            <span style={{ fontSize:"0.7rem", color: transportStatus === "free" ? "#6ddc82" : transportStatus === "paid" ? "rgba(255,190,80,0.9)" : "rgba(255,255,255,0.35)" }}>
              {transportStatus === "free" ? "✓" : transportStatus === "paid" ? "₱" : "?"}
            </span>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.12em", color: transportStatus === "free" ? "#6ddc82" : transportStatus === "paid" ? "rgba(255,190,80,0.8)" : "rgba(255,255,255,0.3)" }}>
              {transportStatus === "free" ? "FREE TRANSPORTATION"
                : transportStatus === "paid" ? "TRANSPORTATION FEE ₱300+"
                : "TRANSPORTATION PENDING"}
            </span>
          </div>
        </SectionCard>

        {/* terms */}
        <div style={{ marginTop:"0.5rem" }}>
          <details style={{ marginBottom:"1rem", border:"1px solid rgba(255,255,255,0.08)", padding:"0.85rem 1rem", color:"rgba(255,255,255,0.48)", fontSize:"0.78rem", lineHeight:1.7, whiteSpace:"pre-line" }}>
            <summary style={{ cursor:"pointer", color:"rgba(255,255,255,0.75)", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, letterSpacing:"0.08em" }}>READ TERMS &amp; CONDITIONS</summary>
            <div style={{ marginTop:"0.85rem" }}>{loadAdminData().terms}</div>
          </details>
          <button
            onClick={() => setAgreed(a => !a)}
            style={{ width:"100%", background:"none", border:"none", padding:0, cursor:"pointer", display:"flex", alignItems:"flex-start", gap:"0.75rem", textAlign:"left" }}
          >
            <div style={{
              width:20, height:20, border: submitted && !agreed ? "1.5px solid rgba(255,90,90,0.6)" : "1.5px solid rgba(255,255,255,0.3)",
              background: agreed ? "#fff" : "transparent",
              flexShrink:0, marginTop:2, display:"flex", alignItems:"center", justifyContent:"center",
              transition:"all 0.15s",
            }}>
              {agreed && <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="#111" strokeWidth="2.2"><polyline points="1.5,5.5 4.5,8.5 9.5,2.5"/></svg>}
            </div>
            <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.88rem", lineHeight:1.6, color: submitted && !agreed ? "rgba(255,120,120,0.8)" : "rgba(255,255,255,0.6)" }}>
              I have read and agree to the{" "}
              <span style={{ color:"#fff", borderBottom:"1px solid rgba(255,255,255,0.3)", paddingBottom:"1px" }}>Terms and Conditions</span>.
            </span>
          </button>
          {submitted && !agreed && (
            <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.44rem", letterSpacing:"0.08em", color:"rgba(255,100,100,0.75)", marginTop:"0.5rem", marginLeft:32 }}>
              You must agree to the Terms and Conditions.
            </p>
          )}
        </div>
      </div>

      {/* RIGHT — sticky price + submit */}
      <div style={{ position:"sticky", top:80 }}>
        {/* price panel */}
        <div style={{ border:"1px solid rgba(255,255,255,0.1)", padding:"1.5rem", marginBottom:"1rem" }}>
          <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.18em", color:"rgba(255,255,255,0.28)", marginBottom:"1.25rem" }}>PRICE SUMMARY</div>

          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:"0.5rem" }}>
            <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(255,255,255,0.5)" }}>Package</span>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.7rem", color:"rgba(255,255,255,0.7)" }}>{pkg ? fmt(pkg.price) : "—"}</span>
          </div>

          {addOnItems.map(a => (
            <div key={a.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:"0.4rem" }}>
              <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.78rem", color:"rgba(255,255,255,0.4)", paddingRight:"0.5rem" }}>{a.name}</span>
              <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.65rem", color:"rgba(255,255,255,0.55)", flexShrink:0 }}>+{fmt(a.price)}</span>
            </div>
          ))}

          {addOnItems.length === 0 && (
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:"0.4rem" }}>
              <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(255,255,255,0.5)" }}>Add-ons</span>
              <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.7rem", color:"rgba(255,255,255,0.35)" }}>₱0</span>
            </div>
          )}

          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"0.4rem" }}>
            <span style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", color:"rgba(255,255,255,0.5)" }}>Transportation</span>
            <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.65rem", letterSpacing:"0.08em", color: transportStatus === "free" ? "#6ddc82" : transportStatus === "paid" ? "rgba(255,190,80,0.8)" : "rgba(255,255,255,0.35)" }}>
              {transportStatus === "free" ? "FREE" : transportStatus === "paid" ? "₱300+" : "TBD"}
            </span>
          </div>

          <div style={{ height:1, background:"rgba(255,255,255,0.08)", margin:"1rem 0" }} />

          <div style={{ marginBottom:"0.3rem" }}>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.28)", marginBottom:"0.3rem" }}>ESTIMATED TOTAL</div>
            <div style={{ fontFamily:"'Anton',sans-serif", fontSize:"2.25rem", lineHeight:1, letterSpacing:"0.02em" }}>
              {pkg ? fmt(total) : "—"}
            </div>
            {transportStatus === "paid" && (
              <div style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.4rem", letterSpacing:"0.07em", color:"rgba(255,190,80,0.5)", marginTop:"0.3rem" }}>+ transport fee TBD</div>
            )}
          </div>
        </div>

        {/* submit */}
        <button
          onClick={handleSubmit}
          style={{
            width:"100%", height:58,
            background: agreed ? "#fff" : "rgba(255,255,255,0.06)",
            border: agreed ? "none" : "1px solid rgba(255,255,255,0.08)",
            color: agreed ? "#111" : "rgba(255,255,255,0.2)",
            fontFamily:"'Anton',sans-serif",
            fontSize:"1rem", letterSpacing:"0.12em",
            cursor: agreed ? "pointer" : "not-allowed",
            transition:"all 0.2s",
            display:"flex", alignItems:"center", justifyContent:"center", gap:"0.6rem",
            marginBottom:"1rem",
          }}
          onMouseEnter={e => { if (agreed) e.currentTarget.style.background="#e8e4dc"; }}
          onMouseLeave={e => { if (agreed) e.currentTarget.style.background="#fff"; }}
        >
          SUBMIT BOOKING REQUEST
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="5,2 10,6.5 5,11"/></svg>
        </button>

        {/* trust warning */}
        <div style={{ border:"1px solid rgba(255,255,255,0.08)", padding:"1rem", background:"rgba(255,255,255,0.015)" }}>
          <div style={{ display:"flex", alignItems:"flex-start", gap:"0.5rem" }}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" style={{ flexShrink:0, marginTop:2 }}>
              <path d="M6.5 1.5L1.5 4v4.5c0 2 2.5 3.5 5 4 2.5-.5 5-2 5-4V4L6.5 1.5z"/>
            </svg>
            <p style={{ fontFamily:"'DM Sans',sans-serif", fontSize:"0.75rem", lineHeight:1.65, color:"rgba(255,255,255,0.32)", margin:0 }}>
              Your booking request is not confirmed until reviewed and approved by <strong style={{ color:"rgba(255,255,255,0.5)", fontWeight:500 }}>Perfect Shots Photobooth PH</strong>.
            </p>
          </div>
        </div>

        {/* confirmation note */}
        <div style={{ marginTop:"0.75rem", padding:"0 0.25rem" }}>
          <p style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.42rem", letterSpacing:"0.08em", color:"rgba(255,255,255,0.18)", lineHeight:1.75, margin:0 }}>
            ✦ You will receive a response within 24 hours via {contactMethodLabel}.<br/>
            ✦ Please do not make any payments until your booking is confirmed.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   MAIN BOOKING PAGE
══════════════════════════════════════════ */
export default function BookingPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<BookingData>({
    selectedDate: null, startHour: null, endHour: null,
    clientName: "", contactNumber: "", emailAddress: "",
    contactMethod: "viber",
    celebrantName: "", celebrantAge: "", eventType: "", eventTheme: "", customerNotes: "",
    packageId: "", addOns: [],
    layoutOption: "", layoutFileName: "", celebrantPhotoNames: [],
    eventAddress: "", mapsLink: "",
  });

  function update(partial: Partial<BookingData>) {
    setData(d => ({ ...d, ...partial }));
  }

  function scrollTop() { window.scrollTo({ top: 0, behavior: "smooth" }); }

  function goNext() { setStep(s => s + 1); scrollTop(); }
  function goBack() {
    if (step === 0) onNavigate("home");
    else { setStep(s => s - 1); scrollTop(); }
  }
  function goToStep(s: number) { setStep(s); scrollTop(); }

  return (
    <div style={{ background:"#111010", color:"#f0ece3", minHeight:"100vh", display:"flex", flexDirection:"column" }}>
      {/* header */}
      <header style={{ borderBottom:"1px solid rgba(255,255,255,0.07)", padding:"0 1.5rem", height:64, display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0, position:"sticky", top:0, zIndex:100, background:"rgba(17,16,16,0.97)", backdropFilter:"blur(12px)" }}>
        <button onClick={() => onNavigate("home")} style={{ background:"none", border:"none", cursor:"pointer", padding:0 }}>
          <img src={logoImg} alt="Perfect Shots Photobooth PH" style={{ height:42, width:"auto", objectFit:"contain" }} />
        </button>
        <div style={{ display:"flex", alignItems:"center", gap:"1.25rem" }}>
          <span style={{ fontFamily:"'Space Mono',monospace", fontSize:"0.46rem", letterSpacing:"0.14em", color:"rgba(255,255,255,0.22)" }}>
            STEP {pad(step + 1)} OF 07
          </span>
          <button onClick={() => onNavigate("home")} style={{ background:"none", border:"none", fontFamily:"'Space Mono',monospace", fontSize:"0.48rem", letterSpacing:"0.12em", color:"rgba(255,255,255,0.28)", cursor:"pointer", display:"flex", alignItems:"center", gap:"0.35rem", padding:0 }}>
            <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor" strokeWidth="1.5"><polyline points="6,1 2.5,4.5 6,8"/></svg>
            EXIT
          </button>
        </div>
      </header>

      {/* progress */}
      <StepProgress currentStep={step} />

      {/* step content */}
      <div style={{ flex:1 }}>
        {step === 0 && <Step01 data={data} onUpdate={update} onContinue={goNext} onExit={() => onNavigate("home")} />}
        {step === 1 && <Step02 data={data} onUpdate={update} onBack={goBack} onContinue={goNext} />}
        {step === 2 && <Step03 data={data} onUpdate={update} onBack={goBack} onContinue={goNext} />}
        {step === 3 && <Step04 data={data} onUpdate={update} onBack={goBack} onContinue={goNext} />}
        {step === 4 && <Step05 data={data} onUpdate={update} onBack={goBack} onContinue={goNext} onNavigateLayouts={() => onNavigate("layouts")} />}
        {step === 5 && <Step06 data={data} onUpdate={update} onBack={goBack} onContinue={goNext} />}
        {step === 6 && <Step07 data={data} onEdit={goToStep} onSubmit={() => {}} onHome={() => onNavigate("home")} onCheckStatus={() => onNavigate("booking-status")} />}
      </div>

      <style>{`
        @media (max-width: 680px) {
          .booking-grid { grid-template-columns: 1fr !important; gap: 0 !important; }
          .booking-left { order: 2; padding-top: 2rem !important; }
          .booking-right { order: 1; }
        }
        @media (max-width: 860px) {
          .booking-grid-wide { grid-template-columns: 1fr !important; }
          .pkg-grid { grid-template-columns: repeat(2,1fr) !important; }
          .layout-opt-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 520px) {
          .pkg-grid { grid-template-columns: 1fr !important; }
        }
        input::placeholder { color: rgba(255,255,255,0.2); }
        textarea::placeholder { color: rgba(255,255,255,0.2); }
        .transport-inline-mobile { display: none; }
        @media (max-width: 680px) { .transport-inline-mobile { display: block; } }
        input { -webkit-appearance: none; appearance: none; border-radius: 0 !important; }
      `}</style>
    </div>
  );
}
