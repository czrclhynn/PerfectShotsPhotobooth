import { useMemo, useRef, useState } from "react";
import logoImg from "@/imports/image-2.png";
import {
  AdminAccountRecord,
  AdminData,
  AddOnRecord,
  BlockedScheduleRecord,
  FeedbackRecord,
  MediaRecord,
  RecordStatus,
  ServiceAreaRecord,
  loadAdminData,
  makeId,
  saveAdminData,
} from "@/data/adminData";
import { SYSTEM_EVENT_TYPES, SYSTEM_PACKAGE_TYPES } from "@/data/catalog";

export type AdminSection =
  | "addons"
  | "layouts"
  | "samples"
  | "feedback"
  | "areas"
  | "blocked"
  | "reports"
  | "terms"
  | "accounts"
  | "settings";

type IconName =
  | "dashboard" | "bookings" | "calendar" | "packages" | "addons" | "layouts"
  | "samples" | "feedback" | "areas" | "blocked" | "reports" | "terms"
  | "accounts" | "settings" | "logout" | "menu" | "plus" | "close"
  | "edit" | "archive" | "check" | "more" | "arrow-up" | "arrow-down";

const SECTION_META: Record<AdminSection, { title: string; eyebrow: string; description: string; action?: string }> = {
  addons: { title: "Add-ons", eyebrow: "Services", description: "Manage optional upgrades customers can select during booking.", action: "Add add-on" },
  layouts: { title: "Layouts", eyebrow: "Services", description: "Organize customer-facing layout previews and availability.", action: "Add layout" },
  samples: { title: "Sample outputs", eyebrow: "Services", description: "Curate real Perfect Shots work shown in the public gallery.", action: "Add sample" },
  feedback: { title: "Feedback", eyebrow: "Operations", description: "Review submissions and control what may appear publicly." },
  areas: { title: "Service areas", eyebrow: "Operations", description: "Maintain coverage, travel fees, and booking guidance.", action: "Add area" },
  blocked: { title: "Blocked schedules", eyebrow: "Operations", description: "Prevent bookings for unavailable dates or time ranges.", action: "Block schedule" },
  reports: { title: "Reports", eyebrow: "Operations", description: "A focused view of booking volume, status, packages, and revenue." },
  terms: { title: "Terms & conditions", eyebrow: "Administration", description: "Edit the terms customers must accept before submitting a booking." },
  accounts: { title: "Admin accounts", eyebrow: "Administration", description: "Manage access, roles, and account status without storing passwords.", action: "Add admin" },
  settings: { title: "Settings", eyebrow: "Administration", description: "Business information, booking rules, payment, and notifications." },
};

const NAV = [
  { group: "Main", items: [["dashboard", "Dashboard"], ["bookings", "Bookings"], ["calendar", "Calendar"]] },
  { group: "Services", items: [["packages", "Packages"], ["addons", "Add-ons"], ["layouts", "Layouts"], ["samples", "Sample Outputs"]] },
  { group: "Operations", items: [["feedback", "Feedback"], ["areas", "Service Areas"], ["blocked", "Blocked Schedules"], ["reports", "Reports"]] },
  { group: "Administration", items: [["terms", "Terms & Conditions"], ["accounts", "Admin Accounts"], ["settings", "Settings"]] },
] as const;

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7 };
  const paths: Partial<Record<IconName, React.ReactNode>> = {
    dashboard: <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>,
    bookings: <><path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h4"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16"/><path d="M8 3v4M16 3v4M3 10h18"/></>,
    packages: <><path d="M4 7l8-4 8 4v10l-8 4-8-4z"/><path d="M4 7l8 4 8-4M12 11v10"/></>,
    addons: <><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></>,
    layouts: <><rect x="3" y="3" width="18" height="18"/><path d="M3 9h18M9 9v12"/></>,
    samples: <><rect x="3" y="4" width="18" height="16"/><circle cx="9" cy="9" r="2"/><path d="M4 18l5-5 3 3 3-4 5 6"/></>,
    feedback: <><path d="M4 4h16v13H9l-5 4z"/><path d="M8 9h8M8 13h5"/></>,
    areas: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1116 0z"/><circle cx="12" cy="10" r="2.5"/></>,
    blocked: <><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></>,
    reports: <><path d="M5 20V11M12 20V4M19 20v-6"/></>,
    terms: <><path d="M6 3h9l3 3v15H6z"/><path d="M14 3v5h4M9 12h6M9 16h6"/></>,
    accounts: <><circle cx="9" cy="8" r="4"/><path d="M2 21v-2a6 6 0 0112 0v2M16 11a4 4 0 014 4v6"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 00-.1-1l2-1.5-2-3.4-2.4 1a8 8 0 00-1.8-1L14.5 3h-5l-.3 3.1a8 8 0 00-1.8 1L5 6.1 3 9.5 5.1 11a7 7 0 000 2L3 14.5l2 3.4 2.4-1a8 8 0 001.8 1l.3 3.1h5l.3-3.1a8 8 0 001.8-1l2.4 1 2-3.4-2.1-1.5a7 7 0 00.1-1z"/></>,
    logout: <><path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10"/></>,
    menu: <path d="M4 7h16M4 12h16M4 17h16"/>,
    plus: <path d="M12 5v14M5 12h14"/>,
    close: <path d="M6 6l12 12M18 6L6 18"/>,
    edit: <><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></>,
    archive: <><path d="M4 7h16v13H4zM3 4h18v3M9 12h6"/></>,
    check: <path d="M5 12l4 4L19 6"/>,
    more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
    "arrow-up": <path d="M12 19V5M6 11l6-6 6 6"/>,
    "arrow-down": <path d="M12 5v14M6 13l6 6 6-6"/>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function Button({ children, onClick, variant = "secondary", type = "button", disabled = false }: {
  children: React.ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "danger" | "quiet"; type?: "button" | "submit"; disabled?: boolean;
}) {
  return <button className={`aw-button aw-button--${variant}`} onClick={onClick} type={type} disabled={disabled}>{children}</button>;
}

function Field({ label, value, onChange, type = "text", placeholder = "", required = false }: {
  label: string; value: string | number; onChange: (value: string) => void; type?: string; placeholder?: string; required?: boolean;
}) {
  return <label className="aw-field"><span>{label}{required ? " *" : ""}</span><input type={type} value={value} placeholder={placeholder} required={required} onChange={(e) => onChange(e.target.value)} /></label>;
}

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return <label className="aw-field"><span>{label}</span><select value={value} onChange={(e) => onChange(e.target.value)}>{options.map((option) => <option value={option} key={option || "uncategorized"}>{option || "Multiple package types"}</option>)}</select></label>;
}

function TextArea({ label, value, onChange, rows = 4 }: { label: string; value: string; onChange: (value: string) => void; rows?: number }) {
  return <label className="aw-field"><span>{label}</span><textarea value={value} rows={rows} onChange={(e) => onChange(e.target.value)} /></label>;
}

function StatusBadge({ status }: { status: string }) {
  return <span className={`aw-status aw-status--${status.replace(" ", "-").toLowerCase()}`}><i />{status}</span>;
}

function EmptyState({ title, detail, action, onAction }: { title: string; detail: string; action?: string; onAction?: () => void }) {
  return <div className="aw-empty"><div className="aw-empty__mark">PS</div><h3>{title}</h3><p>{detail}</p>{action && <Button onClick={onAction}><Icon name="plus" size={14}/>{action}</Button>}</div>;
}

function Drawer({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return <div className="aw-drawer-layer" role="dialog" aria-modal="true"><div className="aw-drawer-backdrop" onClick={onClose}/><aside className="aw-drawer"><div className="aw-drawer__head"><div><span>Perfect Shots Admin</span><h2>{title}</h2></div><Button variant="quiet" onClick={onClose}><Icon name="close"/></Button></div>{children}</aside></div>;
}

function ImagePicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  function handleFile(file?: File) {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.readAsDataURL(file);
  }
  return <div className="aw-image-picker">
    <div className="aw-image-picker__preview">{value ? <img src={value} alt="Upload preview"/> : <Icon name="samples" size={24}/>}</div>
    <div><Button onClick={() => inputRef.current?.click()}>Choose image</Button><p>JPG, PNG, or WebP up to 4 MB. Original proportions are preserved.</p></div>
    <input ref={inputRef} hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => handleFile(e.target.files?.[0])}/>
  </div>;
}

function RecordActions({ onEdit, onToggle, onArchive, status }: { onEdit: () => void; onToggle: () => void; onArchive: () => void; status: RecordStatus }) {
  const [open, setOpen] = useState(false);
  return <div className="aw-actions">
    <Button variant="quiet" onClick={() => setOpen(!open)}><Icon name="more"/></Button>
    {open && <div className="aw-actions__menu">
      <button onClick={() => { onEdit(); setOpen(false); }}><Icon name="edit" size={14}/>Edit</button>
      <button onClick={() => { onToggle(); setOpen(false); }}><Icon name="check" size={14}/>{status === "active" ? "Deactivate" : "Activate"}</button>
      <button className="danger" onClick={() => { onArchive(); setOpen(false); }}><Icon name="archive" size={14}/>Archive</button>
    </div>}
  </div>;
}

export default function AdminWorkspacePage({ section, onNavigate }: { section: AdminSection; onNavigate: (page: string) => void }) {
  const [data, setData] = useState<AdminData>(() => loadAdminData());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editing, setEditing] = useState<{ kind: AdminSection; id?: string } | null>(null);
  const [toast, setToast] = useState("");
  const [query, setQuery] = useState("");
  const [confirmAction, setConfirmAction] = useState<{ title: string; detail: string; run: () => void } | null>(null);
  const meta = SECTION_META[section];

  function commit(next: AdminData, message: string) {
    setData(next);
    saveAdminData(next);
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  }

  function navigate(id: string) {
    setSidebarOpen(false);
    const fixed: Record<string, string> = { dashboard: "admin-dashboard", bookings: "admin-bookings", calendar: "admin-calendar", packages: "admin-packages" };
    onNavigate(fixed[id] || `admin-${id}`);
  }

  const sidebar = <aside className="aw-sidebar">
    <div className="aw-brand"><img src={logoImg} alt="Perfect Shots"/><div><strong>PERFECT SHOTS</strong><span>OPERATIONS</span></div></div>
    <nav>{NAV.map((group) => <div className="aw-nav-group" key={group.group}><span>{group.group}</span>{group.items.map(([id, label]) => <button className={section === id ? "active" : ""} key={id} onClick={() => navigate(id)}><Icon name={id as IconName} size={16}/>{label}</button>)}</div>)}</nav>
    <button className="aw-signout" onClick={() => onNavigate("admin")}><Icon name="logout" size={16}/>Sign out</button>
  </aside>;

  return <div className="aw-shell">
    <div className="aw-sidebar-desktop">{sidebar}</div>
    {sidebarOpen && <div className="aw-sidebar-mobile"><div className="aw-sidebar-scrim" onClick={() => setSidebarOpen(false)}/>{sidebar}</div>}
    <div className="aw-main">
      <header className="aw-topbar">
        <Button variant="quiet" onClick={() => setSidebarOpen(true)}><span className="aw-mobile-only"><Icon name="menu"/></span></Button>
        <div className="aw-breadcrumb"><span>Admin</span><i>/</i><strong>{meta.title}</strong></div>
        <div className="aw-topbar__spacer"/>
        <div className="aw-profile"><span>A</span><div><strong>Admin</strong><small>SUPER ADMIN</small></div></div>
      </header>
      <main className="aw-content">
        <div className="aw-pagehead">
          <div><span>{meta.eyebrow}</span><h1>{meta.title}</h1><p>{meta.description}</p></div>
          {meta.action && <Button variant="primary" onClick={() => setEditing({ kind: section })}><Icon name="plus" size={15}/>{meta.action}</Button>}
        </div>
        {(["addons", "layouts", "samples", "areas", "accounts"] as AdminSection[]).includes(section) && <div className="aw-toolbar"><div className="aw-search"><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${meta.title.toLowerCase()}…`}/></div><span>{getCount(data, section)} records</span></div>}
        {section === "addons" && <AddOnsView data={data} query={query} edit={(id) => setEditing({ kind: section, id })} update={(next, message) => commit(next, message)} confirm={setConfirmAction}/>}
        {section === "layouts" && <MediaView kind="layouts" data={data} query={query} edit={(id) => setEditing({ kind: section, id })} update={(next, message) => commit(next, message)} confirm={setConfirmAction}/>}
        {section === "samples" && <MediaView kind="samples" data={data} query={query} edit={(id) => setEditing({ kind: section, id })} update={(next, message) => commit(next, message)} confirm={setConfirmAction}/>}
        {section === "feedback" && <FeedbackView data={data} update={(next, message) => commit(next, message)} confirm={setConfirmAction}/>}
        {section === "areas" && <AreasView data={data} query={query} edit={(id) => setEditing({ kind: section, id })} update={(next, message) => commit(next, message)} confirm={setConfirmAction}/>}
        {section === "blocked" && <BlockedView data={data} edit={(id) => setEditing({ kind: section, id })} update={(next, message) => commit(next, message)} confirm={setConfirmAction}/>}
        {section === "reports" && <ReportsView/>}
        {section === "terms" && <TermsView data={data} save={(terms) => commit({ ...data, terms }, "Terms updated and published.")}/>}
        {section === "accounts" && <AccountsView data={data} query={query} edit={(id) => setEditing({ kind: section, id })} update={(next, message) => commit(next, message)} confirm={setConfirmAction}/>}
        {section === "settings" && <SettingsView data={data} save={(settings) => commit({ ...data, settings }, "Business settings saved.")}/>}
      </main>
    </div>
    {editing && <Editor kind={editing.kind} id={editing.id} data={data} close={() => setEditing(null)} save={(next, message) => { commit(next, message); setEditing(null); }}/>}
    {confirmAction && <div className="aw-confirm-layer"><div className="aw-confirm"><span>Confirm action</span><h2>{confirmAction.title}</h2><p>{confirmAction.detail}</p><div><Button onClick={() => setConfirmAction(null)}>Cancel</Button><Button variant="danger" onClick={() => { confirmAction.run(); setConfirmAction(null); }}>Confirm</Button></div></div></div>}
    {toast && <div className="aw-toast"><Icon name="check" size={16}/>{toast}</div>}
  </div>;
}

function getCount(data: AdminData, section: AdminSection) {
  if (section === "addons") return data.addons.length;
  if (section === "layouts" || section === "samples") return data[section].length;
  if (section === "areas") return data.areas.length;
  if (section === "accounts") return data.accounts.length;
  return 0;
}

type Commit = (data: AdminData, message: string) => void;
type Confirm = (value: { title: string; detail: string; run: () => void } | null) => void;

function AddOnsView({ data, query, edit, update, confirm }: { data: AdminData; query: string; edit: (id: string) => void; update: Commit; confirm: Confirm }) {
  const rows = data.addons.filter((item) => `${item.name} ${item.description}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="aw-card"><div className="aw-table-wrap"><table><thead><tr><th>Add-on</th><th>Price</th><th>Status</th><th aria-label="Actions"/></tr></thead><tbody>{rows.map((item) => <tr key={item.id}><td><div className="aw-record"><div className="aw-thumb">{item.image ? <img src={item.image} alt=""/> : <Icon name="addons"/>}</div><div><strong>{item.name}</strong><span>{item.description}</span></div></div></td><td className="aw-price">₱{item.price.toLocaleString("en-PH")}</td><td><StatusBadge status={item.status}/></td><td><RecordActions status={item.status} onEdit={() => edit(item.id)} onToggle={() => update({ ...data, addons: data.addons.map((x) => x.id === item.id ? { ...x, status: x.status === "active" ? "inactive" : "active" } : x) }, "Add-on availability updated.")} onArchive={() => confirm({ title: `Archive ${item.name}?`, detail: "It will no longer be selectable, but historical booking references remain intact.", run: () => update({ ...data, addons: data.addons.map((x) => x.id === item.id ? { ...x, status: "archived" } : x) }, "Add-on archived.") })}/></td></tr>)}</tbody></table></div></div>;
}

function MediaView({ kind, data, query, edit, update, confirm }: { kind: "layouts" | "samples"; data: AdminData; query: string; edit: (id: string) => void; update: Commit; confirm: Confirm }) {
  const items = [...data[kind]].sort((a, b) => a.order - b.order).filter((item) => `${item.name} ${item.category} ${item.packageType || ""} ${item.eventType || ""}`.toLowerCase().includes(query.toLowerCase()));
  function move(id: string, direction: -1 | 1) {
    const ordered = [...data[kind]].sort((a, b) => a.order - b.order);
    const index = ordered.findIndex((item) => item.id === id);
    const target = index + direction;
    if (target < 0 || target >= ordered.length) return;
    [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
    update({ ...data, [kind]: ordered.map((item, order) => ({ ...item, order })) }, "Display order updated.");
  }
  if (!items.length) return <EmptyState title={`No ${kind === "samples" ? "sample outputs" : "layouts"} yet`} detail={kind === "samples" ? "Upload real Perfect Shots outputs here. No stock or synthetic defaults have been inserted." : "Upload the real layout assets when they are available in the repository."} action={kind === "samples" ? "Add sample" : "Add layout"} onAction={() => edit("")}/>;
  return <div className="aw-media-grid">{items.map((item) => <article className="aw-media-card" key={item.id}><div className="aw-media-card__image">{item.image ? <img src={item.image} alt={item.name}/> : <div><Icon name="samples" size={28}/><span>No preview</span></div>}{item.featured && <b>Featured</b>}</div><div className="aw-media-card__body"><div><span>{kind === "samples" ? [item.packageType, item.eventType].filter(Boolean).join(" · ") || item.category : item.category}</span><h3>{item.name}</h3></div><StatusBadge status={item.status}/><div className="aw-media-card__footer"><div><Button variant="quiet" onClick={() => move(item.id, -1)}><Icon name="arrow-up" size={15}/></Button><Button variant="quiet" onClick={() => move(item.id, 1)}><Icon name="arrow-down" size={15}/></Button></div><RecordActions status={item.status} onEdit={() => edit(item.id)} onToggle={() => update({ ...data, [kind]: data[kind].map((x) => x.id === item.id ? { ...x, status: x.status === "active" ? "inactive" : "active" } : x) }, "Visibility updated.")} onArchive={() => confirm({ title: `Archive ${item.name}?`, detail: "The asset will be hidden without removing its record.", run: () => update({ ...data, [kind]: data[kind].map((x) => x.id === item.id ? { ...x, status: "archived" } : x) }, "Asset archived.") })}/></div></div></article>)}</div>;
}

function FeedbackView({ data, update, confirm }: { data: AdminData; update: Commit; confirm: Confirm }) {
  const [filter, setFilter] = useState("All");
  const rows = data.feedback.filter((item) => filter === "All" || (filter === "Public" ? item.public : filter === "Unreviewed" ? !item.reviewed : !item.public));
  return <><div className="aw-filterbar">{["All", "Unreviewed", "Public", "Hidden"].map((item) => <button className={filter === item ? "active" : ""} onClick={() => setFilter(item)} key={item}>{item}</button>)}</div>{rows.length ? <div className="aw-feedback-list">{rows.map((item) => <article key={item.id}><div className="aw-feedback-list__head"><div><strong>{item.name}</strong><span>{item.event} · {item.createdAt}</span></div><span>{"★".repeat(item.rating)}</span></div><p>{item.message}</p><div><StatusBadge status={item.reviewed ? "Reviewed" : "Unreviewed"}/><StatusBadge status={item.public ? "Public" : "Hidden"}/><div className="aw-row-spacer"/><Button onClick={() => update({ ...data, feedback: data.feedback.map((x) => x.id === item.id ? { ...x, reviewed: true } : x) }, "Feedback marked reviewed.")}>Mark reviewed</Button><Button onClick={() => update({ ...data, feedback: data.feedback.map((x) => x.id === item.id ? { ...x, public: !x.public, reviewed: true } : x) }, item.public ? "Feedback hidden." : "Feedback approved for public display.")}>{item.public ? "Hide" : "Approve"}</Button><Button variant="danger" onClick={() => confirm({ title: "Delete feedback?", detail: "This removes the feedback record permanently.", run: () => update({ ...data, feedback: data.feedback.filter((x) => x.id !== item.id) }, "Feedback deleted.") })}>Delete</Button></div></article>)}</div> : <EmptyState title="No feedback in this view" detail="Customer feedback submissions will appear here for moderation."/>}</>;
}

function AreasView({ data, query, edit, update, confirm }: { data: AdminData; query: string; edit: (id: string) => void; update: Commit; confirm: Confirm }) {
  const rows = data.areas.filter((item) => `${item.city} ${item.area}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="aw-card"><div className="aw-table-wrap"><table><thead><tr><th>Location</th><th>Travel fee</th><th>Notes</th><th>Status</th><th/></tr></thead><tbody>{rows.map((item) => <tr key={item.id}><td><strong>{item.city}</strong>{item.area && <small>{item.area}</small>}</td><td className="aw-price">{item.fee ? `₱${item.fee.toLocaleString("en-PH")}` : "Free"}</td><td>{item.notes}</td><td><StatusBadge status={item.status}/></td><td><RecordActions status={item.status} onEdit={() => edit(item.id)} onToggle={() => update({ ...data, areas: data.areas.map((x) => x.id === item.id ? { ...x, status: x.status === "active" ? "inactive" : "active" } : x) }, "Service area updated.")} onArchive={() => confirm({ title: `Archive ${item.city}?`, detail: "The location will no longer be used for booking fee guidance.", run: () => update({ ...data, areas: data.areas.map((x) => x.id === item.id ? { ...x, status: "archived" } : x) }, "Service area archived.") })}/></td></tr>)}</tbody></table></div></div>;
}

function BlockedView({ data, edit, update, confirm }: { data: AdminData; edit: (id: string) => void; update: Commit; confirm: Confirm }) {
  const rows = [...data.blocked].sort((a, b) => a.date.localeCompare(b.date));
  return rows.length ? <div className="aw-card"><div className="aw-table-wrap"><table><thead><tr><th>Date</th><th>Time</th><th>Reason</th><th/></tr></thead><tbody>{rows.map((item) => <tr key={item.id}><td><strong>{new Date(`${item.date}T12:00:00`).toLocaleDateString("en-PH", { month: "long", day: "numeric", year: "numeric" })}</strong></td><td>{item.allDay ? "Entire day" : `${item.startTime}–${item.endTime}`}</td><td>{item.reason}</td><td><div className="aw-inline-actions"><Button onClick={() => edit(item.id)}>Edit</Button><Button variant="danger" onClick={() => confirm({ title: "Unblock this schedule?", detail: "Customers will be able to select this date or time again.", run: () => update({ ...data, blocked: data.blocked.filter((x) => x.id !== item.id) }, "Schedule unblocked.") })}>Unblock</Button></div></td></tr>)}</tbody></table></div></div> : <EmptyState title="No blocked schedules" detail="All future dates are currently available for booking." action="Block schedule" onAction={() => edit("")}/>;
}

const REPORT_BOOKINGS = [
  { month: "Aug", count: 9, revenue: 28500 }, { month: "Sep", count: 14, revenue: 42500 },
  { month: "Oct", count: 12, revenue: 39000 }, { month: "Nov", count: 7, revenue: 24500 }, { month: "Dec", count: 3, revenue: 10500 },
];

function ReportsView() {
  const [range, setRange] = useState("Last 6 months");
  const total = REPORT_BOOKINGS.reduce((sum, item) => sum + item.count, 0);
  const revenue = REPORT_BOOKINGS.reduce((sum, item) => sum + item.revenue, 0);
  const max = Math.max(...REPORT_BOOKINGS.map((item) => item.count));
  return <><div className="aw-report-filter"><SelectField label="Date range" value={range} onChange={setRange} options={["Last 30 days", "Last 6 months", "This year"]}/><Button>Export CSV</Button></div><div className="aw-kpis"><article><span>Total bookings</span><strong>{total}</strong><small>Current report period</small></article><article><span>Estimated revenue</span><strong>₱{revenue.toLocaleString("en-PH")}</strong><small>Excludes pending travel fees</small></article><article><span>Cancellation rate</span><strong>8.9%</strong><small>4 of 45 bookings</small></article><article><span>Top package</span><strong>4R Magnet</strong><small>31% of selections</small></article></div><div className="aw-report-grid"><section className="aw-card aw-chart"><div className="aw-section-title"><div><span>Booking volume</span><h2>Bookings by month</h2></div></div><div className="aw-bars">{REPORT_BOOKINGS.map((item) => <div key={item.month}><span>{item.count}</span><i style={{ height: `${(item.count / max) * 100}%` }}/><small>{item.month}</small></div>)}</div></section><section className="aw-card aw-breakdown"><div className="aw-section-title"><div><span>Booking status</span><h2>Operational breakdown</h2></div></div>{[["Confirmed", 19], ["Under review", 10], ["Pending", 8], ["Completed", 4], ["Cancelled", 4]].map(([label, value]) => <div key={label}><span>{label}</span><div><i style={{ width: `${Number(value) / 19 * 100}%` }}/></div><strong>{value}</strong></div>)}</section></div><div className="aw-card aw-report-table"><div className="aw-section-title"><div><span>Package performance</span><h2>Most selected packages</h2></div></div><table><thead><tr><th>Package</th><th>Bookings</th><th>Share</th><th>Estimated revenue</th></tr></thead><tbody><tr><td>4R Magnet</td><td>14</td><td>31%</td><td>₱49,000</td></tr><tr><td>4R Standee</td><td>12</td><td>27%</td><td>₱30,000</td></tr><tr><td>Strip with Message Magnet</td><td>8</td><td>18%</td><td>₱28,000</td></tr></tbody></table></div></>;
}

function TermsView({ data, save }: { data: AdminData; save: (terms: string) => void }) {
  const [terms, setTerms] = useState(data.terms);
  return <div className="aw-editor-layout"><section className="aw-card aw-form-card"><div className="aw-section-title"><div><span>Published content</span><h2>Booking terms</h2></div><small>{terms.length} characters</small></div><TextArea label="Terms and conditions" value={terms} onChange={setTerms} rows={18}/><div className="aw-form-actions"><Button onClick={() => setTerms(data.terms)}>Discard changes</Button><Button variant="primary" onClick={() => save(terms)} disabled={!terms.trim()}>Save and publish</Button></div></section><aside className="aw-note"><strong>Where this appears</strong><p>Customers must accept these terms in the final booking review. Changes are published to the shared booking data immediately.</p><span>Last edited in this browser</span></aside></div>;
}

function AccountsView({ data, query, edit, update, confirm }: { data: AdminData; query: string; edit: (id: string) => void; update: Commit; confirm: Confirm }) {
  const rows = data.accounts.filter((item) => `${item.name} ${item.email} ${item.role}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="aw-card"><div className="aw-table-wrap"><table><thead><tr><th>Administrator</th><th>Role</th><th>Last active</th><th>Status</th><th/></tr></thead><tbody>{rows.map((item) => <tr key={item.id}><td><div className="aw-admin-cell"><span>{item.name.charAt(0)}</span><div><strong>{item.name}</strong><small>{item.email}</small></div></div></td><td>{item.role}</td><td>{item.lastActive}</td><td><StatusBadge status={item.status}/></td><td><div className="aw-inline-actions"><Button onClick={() => edit(item.id)}>Edit</Button><Button onClick={() => update(data, `Secure reset link queued for ${item.email}.`)}>Reset access</Button>{item.id !== "primary-admin" && <Button variant="danger" onClick={() => confirm({ title: `Deactivate ${item.name}?`, detail: "The administrator will no longer be able to sign in.", run: () => update({ ...data, accounts: data.accounts.map((x) => x.id === item.id ? { ...x, status: "inactive" } : x) }, "Admin account deactivated.") })}>Deactivate</Button>}</div></td></tr>)}</tbody></table></div><div className="aw-security-note"><strong>Security note</strong><span>Passwords are never displayed or stored in this client-side management record. Production password resets require a server-side authentication provider.</span></div></div>;
}

function SettingsView({ data, save }: { data: AdminData; save: (settings: AdminData["settings"]) => void }) {
  const [form, setForm] = useState(data.settings);
  const change = (key: keyof typeof form, value: string | number | boolean) => setForm((current) => ({ ...current, [key]: value }));
  return <div className="aw-settings-grid"><section className="aw-card aw-form-card"><div className="aw-section-title"><div><span>Business profile</span><h2>Contact information</h2></div></div><div className="aw-form-grid"><Field label="Business name" value={form.businessName} onChange={(v) => change("businessName", v)}/><Field label="Email" type="email" value={form.email} onChange={(v) => change("email", v)}/><Field label="Phone number" value={form.phone} onChange={(v) => change("phone", v)}/><Field label="Facebook / social link" value={form.facebook} onChange={(v) => change("facebook", v)}/></div></section><section className="aw-card aw-form-card"><div className="aw-section-title"><div><span>Booking operations</span><h2>Rules and payment</h2></div></div><div className="aw-form-grid"><Field label="Minimum booking lead time (days)" type="number" value={form.bookingLeadDays} onChange={(v) => change("bookingLeadDays", Number(v))}/><Field label="Operating information" value={form.operatingHours} onChange={(v) => change("operatingHours", v)}/></div><TextArea label="Payment instructions" value={form.paymentInstructions} onChange={(v) => change("paymentInstructions", v)} rows={5}/><label className="aw-toggle"><input type="checkbox" checked={form.notifications} onChange={(e) => change("notifications", e.target.checked)}/><span/><div><strong>Booking notifications</strong><small>Notify administrators when a new booking request is submitted.</small></div></label></section><div className="aw-settings-save"><span>Settings are stored for this prototype in the current browser.</span><Button variant="primary" onClick={() => save(form)}>Save settings</Button></div></div>;
}

function Editor({ kind, id, data, close, save }: { kind: AdminSection; id?: string; data: AdminData; close: () => void; save: Commit }) {
  if (kind === "addons") return <AddOnEditor item={data.addons.find((x) => x.id === id)} close={close} save={(item) => save({ ...data, addons: id ? data.addons.map((x) => x.id === id ? item : x) : [...data.addons, item] }, id ? "Add-on updated." : "Add-on created.")}/>;
  if (kind === "layouts" || kind === "samples") return <MediaEditor label={kind === "layouts" ? "layout" : "sample"} item={data[kind].find((x) => x.id === id)} close={close} save={(item) => save({ ...data, [kind]: id ? data[kind].map((x) => x.id === id ? item : x) : [...data[kind], item] }, id ? "Asset updated." : "Asset added.")}/>;
  if (kind === "areas") return <AreaEditor item={data.areas.find((x) => x.id === id)} close={close} save={(item) => save({ ...data, areas: id ? data.areas.map((x) => x.id === id ? item : x) : [...data.areas, item] }, id ? "Service area updated." : "Service area added.")}/>;
  if (kind === "blocked") return <BlockedEditor item={data.blocked.find((x) => x.id === id)} close={close} save={(item) => save({ ...data, blocked: id ? data.blocked.map((x) => x.id === id ? item : x) : [...data.blocked, item] }, id ? "Blocked schedule updated." : "Schedule blocked.")}/>;
  if (kind === "accounts") return <AccountEditor item={data.accounts.find((x) => x.id === id)} close={close} save={(item) => save({ ...data, accounts: id ? data.accounts.map((x) => x.id === id ? item : x) : [...data.accounts, item] }, id ? "Admin account updated." : "Admin invitation prepared.")}/>;
  return null;
}

function AddOnEditor({ item, close, save }: { item?: AddOnRecord; close: () => void; save: (item: AddOnRecord) => void }) {
  const [form, setForm] = useState<AddOnRecord>(item || { id: makeId("addon"), name: "", description: "", price: 0, image: "", status: "active" });
  return <Drawer title={item ? "Edit add-on" : "New add-on"} onClose={close}><form className="aw-drawer__form" onSubmit={(e) => { e.preventDefault(); save(form); }}><Field label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required/><TextArea label="Description" value={form.description} onChange={(v) => setForm({ ...form, description: v })}/><Field label="Price" type="number" value={form.price} onChange={(v) => setForm({ ...form, price: Number(v) })} required/><SelectField label="Availability" value={form.status} onChange={(v) => setForm({ ...form, status: v as RecordStatus })} options={["active", "inactive"]}/><ImagePicker value={form.image} onChange={(image) => setForm({ ...form, image })}/><div className="aw-drawer__actions"><Button onClick={close}>Cancel</Button><Button variant="primary" type="submit" disabled={!form.name.trim() || form.price < 0}>Save add-on</Button></div></form></Drawer>;
}

function MediaEditor({ label, item, close, save }: { label: "layout" | "sample"; item?: MediaRecord; close: () => void; save: (item: MediaRecord) => void }) {
  const [form, setForm] = useState<MediaRecord>(item || { id: makeId(label), name: "", category: label === "layout" ? "General" : "Repository sample", packageType: label === "sample" ? SYSTEM_PACKAGE_TYPES[0] : "", eventType: "Other", image: "", status: "active", featured: false, order: 999 });
  return <Drawer title={item ? `Edit ${label}` : `New ${label}`} onClose={close}><form className="aw-drawer__form" onSubmit={(e) => { e.preventDefault(); save(form); }}><Field label="Display name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required/>{label === "sample" ? <><SelectField label="Package" value={form.packageType || ""} onChange={(v) => setForm({ ...form, packageType: v })} options={["", ...SYSTEM_PACKAGE_TYPES]}/><SelectField label="Event type" value={form.eventType || "Other"} onChange={(v) => setForm({ ...form, eventType: v })} options={[...SYSTEM_EVENT_TYPES]}/></> : <Field label="Category" value={form.category} onChange={(v) => setForm({ ...form, category: v })} required/>}<SelectField label="Visibility" value={form.status} onChange={(v) => setForm({ ...form, status: v as RecordStatus })} options={["active", "inactive"]}/><ImagePicker value={form.image} onChange={(image) => setForm({ ...form, image })}/><label className="aw-toggle"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })}/><span/><div><strong>Featured</strong><small>Prioritize this item on customer-facing pages.</small></div></label><div className="aw-drawer__actions"><Button onClick={close}>Cancel</Button><Button variant="primary" type="submit" disabled={!form.name.trim() || !form.image}>Save {label}</Button></div></form></Drawer>;
}

function AreaEditor({ item, close, save }: { item?: ServiceAreaRecord; close: () => void; save: (item: ServiceAreaRecord) => void }) {
  const [form, setForm] = useState<ServiceAreaRecord>(item || { id: makeId("area"), city: "", area: "", fee: 0, notes: "", status: "active" });
  return <Drawer title={item ? "Edit service area" : "New service area"} onClose={close}><form className="aw-drawer__form" onSubmit={(e) => { e.preventDefault(); save(form); }}><Field label="City / municipality" value={form.city} onChange={(v) => setForm({ ...form, city: v })} required/><Field label="Specific area (optional)" value={form.area} onChange={(v) => setForm({ ...form, area: v })}/><Field label="Travel fee" type="number" value={form.fee} onChange={(v) => setForm({ ...form, fee: Number(v) })}/><TextArea label="Notes" value={form.notes} onChange={(v) => setForm({ ...form, notes: v })}/><SelectField label="Status" value={form.status} onChange={(v) => setForm({ ...form, status: v as RecordStatus })} options={["active", "inactive"]}/><div className="aw-drawer__actions"><Button onClick={close}>Cancel</Button><Button variant="primary" type="submit" disabled={!form.city.trim()}>Save area</Button></div></form></Drawer>;
}

function BlockedEditor({ item, close, save }: { item?: BlockedScheduleRecord; close: () => void; save: (item: BlockedScheduleRecord) => void }) {
  const [form, setForm] = useState<BlockedScheduleRecord>(item || { id: makeId("block"), date: "", allDay: true, startTime: "", endTime: "", reason: "" });
  const valid = form.date && form.reason.trim() && (form.allDay || (form.startTime && form.endTime && form.endTime > form.startTime));
  return <Drawer title={item ? "Edit blocked schedule" : "Block schedule"} onClose={close}><form className="aw-drawer__form" onSubmit={(e) => { e.preventDefault(); if (valid) save(form); }}><Field label="Date" type="date" value={form.date} onChange={(v) => setForm({ ...form, date: v })} required/><label className="aw-toggle"><input type="checkbox" checked={form.allDay} onChange={(e) => setForm({ ...form, allDay: e.target.checked })}/><span/><div><strong>Block entire day</strong><small>Customers cannot select any time on this date.</small></div></label>{!form.allDay && <div className="aw-form-grid"><Field label="Start time" type="time" value={form.startTime} onChange={(v) => setForm({ ...form, startTime: v })}/><Field label="End time" type="time" value={form.endTime} onChange={(v) => setForm({ ...form, endTime: v })}/></div>}<TextArea label="Reason" value={form.reason} onChange={(v) => setForm({ ...form, reason: v })}/><div className="aw-drawer__actions"><Button onClick={close}>Cancel</Button><Button variant="primary" type="submit" disabled={!valid}>Save block</Button></div></form></Drawer>;
}

function AccountEditor({ item, close, save }: { item?: AdminAccountRecord; close: () => void; save: (item: AdminAccountRecord) => void }) {
  const [form, setForm] = useState<AdminAccountRecord>(item || { id: makeId("admin"), name: "", email: "", role: "Staff", status: "active", lastActive: "Invitation pending" });
  return <Drawer title={item ? "Edit admin" : "Invite admin"} onClose={close}><form className="aw-drawer__form" onSubmit={(e) => { e.preventDefault(); save(form); }}><Field label="Full name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required/><Field label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required/><SelectField label="Role" value={form.role} onChange={(v) => setForm({ ...form, role: v as AdminAccountRecord["role"] })} options={["Super Admin", "Manager", "Staff"]}/><SelectField label="Status" value={form.status} onChange={(v) => setForm({ ...form, status: v as RecordStatus })} options={["active", "inactive"]}/><div className="aw-security-note"><strong>No password field</strong><span>A production implementation must send a short-lived server-generated invitation or reset link.</span></div><div className="aw-drawer__actions"><Button onClick={close}>Cancel</Button><Button variant="primary" type="submit" disabled={!form.name.trim() || !form.email.includes("@")}>{item ? "Save account" : "Prepare invitation"}</Button></div></form></Drawer>;
}
