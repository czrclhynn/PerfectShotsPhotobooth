import { useEffect, useState } from "react";
import logo from "@/imports/image.png";
import { api, catalogChanged, setCsrf, useCatalog, useResource } from "@/lib/api";
import {
  type User,
  type Booking,
  type Block,
  type Report,
  type Settings,
  bookingStatuses,
  money,
  title,
  today,
  displayDate,
} from "@/lib/types";
import {
  Badge,
  Button,
  Empty,
  Field,
  Loading,
  Modal,
  Notice,
  Pagination,
  Picture,
  Select,
  TextArea,
} from "@/components/UI";
import RecordEditor, { type Entity, type ManagedRecord } from "@/components/RecordEditor";
import BookingForm from "@/components/BookingForm";

const nav = [
  {
    group: "Main",
    items: [
      ["dashboard", "Dashboard"],
      ["bookings", "Bookings"],
      ["calendar", "Calendar"],
    ],
  },
  {
    group: "Services",
    items: [
      ["packages", "Packages"],
      ["addons", "Add-ons"],
      ["layouts", "Layouts"],
      ["samples", "Sample Outputs"],
    ],
  },
  {
    group: "Operations",
    items: [
      ["feedback", "Feedback"],
      ["areas", "Service Areas"],
      ["blocked", "Blocked Schedules"],
      ["reports", "Reports"],
    ],
  },
  {
    group: "Administration",
    items: [
      ["terms", "Terms & Conditions"],
      ["accounts", "Admin Accounts"],
      ["settings", "Settings"],
    ],
  },
];
const descriptions: Record<string, string> = {
  dashboard: "A clear view of your bookings and upcoming events.",
  bookings: "Review requests, manage schedules, and keep clients up to date.",
  calendar: "Bookings and blocked schedules in Philippine time.",
  packages: "Manage your packages while preserving booking history.",
  addons: "Optional upgrades and additional coverage.",
  layouts: "Publish real layout previews for your customers.",
  samples: "Manage the built-in gallery and future sample outputs.",
  feedback: "Review customer experiences before publication.",
  areas: "Maintain locations, travel fees, and coverage notes.",
  blocked: "Keep unavailable dates and time ranges out of customer bookings.",
  reports: "Booking volume and revenue from saved business records.",
  terms: "Publish the terms customers accept when booking.",
  accounts: "Manage administrator roles and access.",
  settings: "Business contact details, booking rules, and payment instructions.",
};
export default function AdminPage({
  section,
  user,
  onLogout,
}: {
  section: string;
  user: User;
  onLogout: () => void;
}) {
  const [sidebar, setSidebar] = useState(false),
    [logoutBusy, setLogoutBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => setSidebar(false), [section]);
  const heading = nav.flatMap((g) => g.items).find(([id]) => id === section)?.[1];
  const links = (
    <>
      <div className="aw-brand">
        <img src={logo} alt="Perfect Shots" />
        <div>
          <strong>PERFECT SHOTS</strong>
          <span>OPERATIONS</span>
        </div>
      </div>
      <nav aria-label="Admin navigation">
        {nav.map((g) => (
          <div className="aw-nav-group" key={g.group}>
            <span>{g.group}</span>
            {g.items
              .filter(([id]) => id !== "accounts" || user.role === "Super Admin")
              .map(([id, label]) => (
                <a
                  className={id === section ? "active" : ""}
                  aria-current={id === section ? "page" : undefined}
                  key={id}
                  href={"#/admin-" + id}
                >
                  <span className="ps-nav-mark" aria-hidden="true">
                    {id === section ? "◈" : "◇"}
                  </span>
                  {label}
                </a>
              ))}
          </div>
        ))}
      </nav>
      <a className="ps-back-site" href="#/home">
        ← View website
      </a>
      <button
        className="aw-signout"
        disabled={logoutBusy}
        onClick={async () => {
          setLogoutBusy(true);
          try {
            await api("/auth/logout", { method: "POST" });
            setCsrf("");
            onLogout();
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setLogoutBusy(false);
          }
        }}
      >
        {logoutBusy ? "Signing out…" : "Sign out"}
      </button>
    </>
  );
  return (
    <div className="aw-shell">
      <div className="aw-sidebar-desktop">
        <aside className="aw-sidebar">{links}</aside>
      </div>
      {sidebar && (
        <Modal title="Navigation" onClose={() => setSidebar(false)}>
          <aside className="aw-sidebar ps-sidebar-dialog">{links}</aside>
        </Modal>
      )}
      <div className="aw-main">
        <header className="aw-topbar">
          <Button aria-label="Open admin navigation" onClick={() => setSidebar(true)}>
            ☰
          </Button>
          <div className="aw-breadcrumb">
            <span>Admin</span>
            <i>/</i>
            <strong>{heading || "Not found"}</strong>
          </div>
          <div className="aw-topbar__spacer" />
          <div className="aw-profile">
            <span>{user.name[0]}</span>
            <div>
              <strong>{user.name}</strong>
              <small>{user.role}</small>
            </div>
          </div>
        </header>
        <main tabIndex={-1} id="main-content" className="aw-content">
          <div className="aw-pagehead">
            <div>
              <span>Perfect Shots · Operations</span>
              <h1>{heading || "Page not found"}</h1>
              <p>{descriptions[section]}</p>
            </div>
          </div>
          {error && <Notice message={error} />}
          <AdminContent key={section} section={section} user={user} />
        </main>
      </div>
    </div>
  );
}
function AdminContent({ section, user }: { section: string; user: User }) {
  if (section === "dashboard") return <Dashboard />;
  if (section === "bookings") return <Bookings />;
  if (section === "calendar") return <Calendar />;
  if (section === "reports") return <Reports />;
  if (section === "terms" || section === "settings")
    return <SettingsPage section={section} canEdit={user.role !== "Staff"} />;
  if (section === "accounts" && user.role !== "Super Admin")
    return <Notice message="Only Super Admins can manage accounts." />;
  if (
    [
      "packages",
      "addons",
      "layouts",
      "samples",
      "areas",
      "blocked",
      "accounts",
      "feedback",
    ].includes(section)
  )
    return <Records entity={section as Entity} canEdit={user.role !== "Staff"} />;
  return (
    <Empty title="This admin page does not exist">
      <a href="#/admin-dashboard">Go to dashboard</a>
    </Empty>
  );
}
function Kpis({ report }: { report: Report }) {
  const s = report.summary;
  return (
    <div className="aw-kpis">
      {[
        ["Total bookings", s.total],
        ["Confirmed", s.confirmed],
        ["Awaiting review", s.pending],
        ["Payments received", money(s.collectedRevenue)],
      ].map(([label, value]) => (
        <article key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
          <small>Selected event dates</small>
        </article>
      ))}
    </div>
  );
}
function Dashboard() {
  const year = today().slice(0, 4);
  const report = useResource<Report>(
    "/admin/reports?from=" + year + "-01-01&to=" + year + "-12-31",
  );
  const recent = useResource<{ items: Booking[]; total: number }>("/admin/bookings");
  if (report.loading || recent.loading) return <Loading />;
  if (report.error || recent.error)
    return (
      <Notice
        message={report.error || recent.error}
        retry={() => {
          report.reload();
          recent.reload();
        }}
      />
    );
  return (
    <>
      <div className="ps-admin-actions">
        <span>Event year {year}</span>
        <a className="aw-button aw-button--primary" href="#/admin-bookings?new=1">
          + New booking
        </a>
        <a className="aw-button" href="#/admin-blocked">
          Block a schedule
        </a>
        <a className="aw-button" href="#/admin-reports">
          View reports
        </a>
      </div>
      {report.data && <Kpis report={report.data} />}
      <section className="aw-card ps-panel">
        <div className="aw-section-title">
          <h2>Recent bookings</h2>
          <a href="#/admin-bookings">View all →</a>
        </div>
        {recent.data?.items.length ? (
          <BookingTable
            items={recent.data.items.slice(0, 5)}
            onOpen={(id) => {
              location.hash = "/admin-bookings?id=" + id;
            }}
          />
        ) : (
          <Empty title="No bookings yet">New customer requests will appear here.</Empty>
        )}
      </section>
    </>
  );
}
function BookingTable({ items, onOpen }: { items: Booking[]; onOpen: (id: string) => void }) {
  return (
    <div
      className="aw-table-wrap"
      tabIndex={0}
      role="region"
      aria-label="Bookings; scroll to see all columns"
    >
      <table>
        <thead>
          <tr>
            <th>Client / reference</th>
            <th>Event & date</th>
            <th>Package</th>
            <th>Status</th>
            <th>Total</th>
            <th>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((b) => (
            <tr key={b.id}>
              <td>
                <strong>{b.clientName}</strong>
                <small>{b.reference}</small>
              </td>
              <td>
                {b.eventType}
                <small>
                  {displayDate(b.eventDate)} · {b.startTime.slice(0, 5)}
                </small>
              </td>
              <td>{b.packageName}</td>
              <td>
                <Badge status={b.status} />
              </td>
              <td>{money(b.totalAmount)}</td>
              <td>
                <Button onClick={() => onOpen(b.id)}>View / edit</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function BookingDialog({
  id,
  onClose,
  onSaved,
}: {
  id: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const resource = useResource<Booking>("/admin/bookings/" + id);
  return (
    <Modal wide title={resource.data?.reference || "Booking details"} onClose={onClose}>
      {resource.loading ? (
        <Loading />
      ) : resource.error ? (
        <Notice message={resource.error} retry={resource.reload} />
      ) : (
        resource.data && (
          <BookingForm existing={resource.data} admin onSaved={onSaved} onCancel={onClose} />
        )
      )}
    </Modal>
  );
}
function Bookings() {
  const { data } = useCatalog();
  const [q, setQuery] = useState(""),
    [search, setSearch] = useState(""),
    [status, setStatus] = useState(""),
    [pkg, setPackage] = useState(""),
    [page, setPage] = useState(1),
    [editing, setEditing] = useState(
      new URLSearchParams(location.hash.split("?")[1] || "").get("id"),
    ),
    [creating, setCreating] = useState(location.hash.includes("new=1")),
    [success, setSuccess] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(q);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [q]);
  const resource = useResource<{ items: Booking[]; total: number }>(
    `/admin/bookings?q=${encodeURIComponent(search)}&status=${status}&packageId=${pkg}&page=${page}`,
  );
  const saved = () => {
    setEditing(null);
    setCreating(false);
    setSuccess("Booking saved successfully.");
    resource.reload();
  };
  return (
    <>
      <div className="ps-admin-actions">
        <Button variant="primary" onClick={() => setCreating(true)}>
          + New booking
        </Button>
        <Button onClick={resource.reload}>Refresh</Button>
      </div>
      <div className="ps-filter-row">
        <Field
          label="Search bookings"
          value={q}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Reference, client, event, or package"
        />
        <Select
          label="Status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {bookingStatuses.map((s) => (
            <option value={s} key={s}>
              {title(s)}
            </option>
          ))}
        </Select>
        <Select
          label="Package"
          value={pkg}
          onChange={(e) => {
            setPackage(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All packages</option>
          {data.packages.map((p) => (
            <option value={p.id} key={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      </div>
      {success && (
        <p className="ps-success" role="status">
          {success}
        </p>
      )}
      {resource.loading ? (
        <Loading />
      ) : resource.error ? (
        <Notice message={resource.error} retry={resource.reload} />
      ) : resource.data?.items.length ? (
        <div className="aw-card">
          <BookingTable items={resource.data.items} onOpen={setEditing} />
          <Pagination page={page} total={resource.data.total} onChange={setPage} />
        </div>
      ) : (
        <Empty title="No matching bookings">Adjust your filters or create a booking.</Empty>
      )}
      {editing && <BookingDialog id={editing} onClose={() => setEditing(null)} onSaved={saved} />}{" "}
      {creating && (
        <Modal wide title="New booking" onClose={() => setCreating(false)}>
          <BookingForm admin onCancel={() => setCreating(false)} onSaved={saved} />
        </Modal>
      )}
    </>
  );
}
function Calendar() {
  const [month, setMonth] = useState(today().slice(0, 7)),
    [editing, setEditing] = useState<string | null>(null);
  const resource = useResource<{ bookings: Booking[]; blocks: Block[] }>(
    "/admin/calendar?month=" + month,
  );
  const [year, m] = month.split("-").map(Number);
  const days = new Date(year, m, 0).getDate();
  const offset = new Date(year, m - 1, 1).getDay();
  function move(delta: number) {
    const d = new Date(year, m - 1 + delta, 1);
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return (
    <>
      <div className="ps-calendar-tools">
        <Button onClick={() => move(-1)}>← Previous</Button>
        <Field
          label="Month"
          type="month"
          value={month}
          required
          onChange={(e) => {
            if (e.target.value) setMonth(e.target.value);
          }}
        />
        <Button onClick={() => move(1)}>Next →</Button>
        <Button onClick={() => setMonth(today().slice(0, 7))}>Today</Button>
        <a className="aw-button" href="#/admin-blocked">
          Manage blocks
        </a>
      </div>
      {resource.loading ? (
        <Loading />
      ) : resource.error ? (
        <Notice message={resource.error} retry={resource.reload} />
      ) : (
        <>
          <div className="ps-calendar-scroll">
            <div className="ps-calendar" role="region" aria-label="Monthly bookings">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div className="ps-calendar-label" key={d}>
                  {d}
                </div>
              ))}
              {Array.from({ length: offset }, (_, i) => (
                <div className="ps-calendar-day is-outside" key={"empty" + i} />
              ))}
              {Array.from({ length: days }, (_, i) => {
                const date = month + "-" + String(i + 1).padStart(2, "0");
                return (
                  <div
                    className={"ps-calendar-day " + (date === today() ? "is-today" : "")}
                    key={date}
                  >
                    <strong>{i + 1}</strong>
                    {resource.data?.bookings
                      .filter((b) => b.eventDate === date)
                      .map((b) => (
                        <button
                          key={b.id}
                          className="ps-calendar-event"
                          onClick={() => setEditing(b.id)}
                        >
                          <b>
                            {b.startTime.slice(0, 5)} · {b.clientName}
                          </b>
                          <Badge status={b.status} />
                        </button>
                      ))}
                    {resource.data?.blocks
                      .filter((b) => b.date === date)
                      .map((b) => (
                        <a href="#/admin-blocked" className="ps-calendar-block" key={b.id}>
                          Unavailable ·{" "}
                          {b.fullDay
                            ? "Full day"
                            : b.startTime?.slice(0, 5) + "–" + b.endTime?.slice(0, 5)}
                          <small>{b.reason}</small>
                        </a>
                      ))}
                  </div>
                );
              })}
            </div>
          </div>
          <section className="aw-card ps-panel ps-calendar-agenda">
            <h2>This month</h2>
            {!resource.data?.bookings.length && !resource.data?.blocks.length && (
              <p>No bookings or blocked schedules this month.</p>
            )}
            {resource.data?.bookings.map((b) => (
              <div className="ps-agenda-row" key={b.id}>
                <span>
                  {displayDate(b.eventDate)} · {b.startTime.slice(0, 5)}
                </span>
                <strong>{b.clientName}</strong>
                <Badge status={b.status} />
                <Button onClick={() => setEditing(b.id)}>Open</Button>
              </div>
            ))}
            {resource.data?.blocks.map((b) => (
              <div className="ps-agenda-row" key={b.id}>
                <span>{displayDate(b.date)}</span>
                <strong>Unavailable</strong>
                <span>{b.reason}</span>
              </div>
            ))}
          </section>
        </>
      )}
      {editing && (
        <BookingDialog
          id={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            resource.reload();
          }}
        />
      )}
    </>
  );
}
function Reports() {
  const [from, setFrom] = useState(today().slice(0, 4) + "-01-01"),
    [to, setTo] = useState(today().slice(0, 4) + "-12-31");
  const resource = useResource<Report>(`/admin/reports?from=${from}&to=${to}`);
  function download() {
    if (!resource.data) return;
    const rows = [
      ["Metric", "Value"],
      ...Object.entries(resource.data.summary),
      ["", ""],
      ["Month", "Bookings"],
      ...resource.data.monthly.map((x) => [x.label, x.count]),
      ["", ""],
      ["Package", "Bookings"],
      ...resource.data.packages.map((x) => [x.label, x.count]),
      ["", ""],
      ["Event type", "Bookings"],
      ...resource.data.events.map((x) => [x.label, x.count]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map((x) => {
            let value = String(x);
            if (/^[=+@\-\t\r]/.test(value)) value = "'" + value;
            return '"' + value.replaceAll('"', '""') + '"';
          })
          .join(","),
      )
      .join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `perfect-shots-report-${from}-${to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <>
      <div className="ps-filter-row">
        <Field
          label="From event date"
          type="date"
          required
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
        <Field
          label="Through event date"
          type="date"
          required
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
        <Button
          disabled={!resource.data || resource.loading || !!resource.error}
          onClick={download}
        >
          Download CSV
        </Button>
      </div>
      {resource.loading ? (
        <Loading />
      ) : resource.error ? (
        <Notice message={resource.error} retry={resource.reload} />
      ) : (
        resource.data && (
          <>
            <Kpis report={resource.data} />
            <div className="ps-report-totals">
              <span>
                Cancelled: <strong>{resource.data.summary.cancelled}</strong>
              </span>
              <span>
                Completed: <strong>{resource.data.summary.completed}</strong>
              </span>
              <span>
                Confirmed + completed booking value:{" "}
                <strong>{money(resource.data.summary.bookedRevenue)}</strong>
              </span>
            </div>
            <p className="ps-muted">
              Payments received reflect recorded amounts, not an online payment processor. Booking
              value excludes unconfirmed and cancelled events.
            </p>
            {!resource.data.summary.total ? (
              <Empty title="No bookings in this period">
                Choose another date range to see activity.
              </Empty>
            ) : (
              <div className="ps-report-grid">
                {[
                  ["Monthly bookings", resource.data.monthly],
                  ["Package popularity", resource.data.packages],
                  ["Event types", resource.data.events],
                ].map(([heading, values]) => (
                  <section className="aw-card ps-panel" key={String(heading)}>
                    <h2>{String(heading)}</h2>
                    {(values as { label: string; count: number }[]).map((v) => (
                      <div className="ps-report-bar" key={v.label}>
                        <span>{v.label}</span>
                        <progress
                          aria-label={v.label}
                          value={v.count}
                          max={resource.data!.summary.total}
                        />
                        <strong>{v.count}</strong>
                      </div>
                    ))}
                  </section>
                ))}
              </div>
            )}
          </>
        )
      )}
    </>
  );
}
function Records({ entity, canEdit }: { entity: Entity; canEdit: boolean }) {
  const resource = useResource<ManagedRecord[]>("/admin/" + entity);
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState(""),
    [editing, setEditing] = useState<ManagedRecord | null | undefined>(undefined),
    [deleting, setDeleting] = useState<ManagedRecord | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState(""),
    [page, setPage] = useState(1);
  const { data } = useCatalog();
  const records = (resource.data || []).filter(
    (r) =>
      (!filter || r.status === filter) &&
      (
        String(r.name || r.reason || "") +
        " " +
        String(r.message || "") +
        " " +
        String(r.email || "")
      )
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const current = records.slice((page - 1) * 10, page * 10);
  async function moderate(item: ManagedRecord, status: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api("/admin/feedback/" + item.id, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      catalogChanged();
      resource.reload();
      setSuccess("Feedback updated.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="ps-admin-actions">
        {canEdit && entity !== "feedback" && (
          <Button variant="primary" onClick={() => setEditing(null)}>
            + Add{" "}
            {entity === "blocked"
              ? "blocked schedule"
              : entity === "samples"
                ? "sample"
                : entity === "accounts"
                  ? "administrator"
                  : entity === "areas"
                    ? "service area"
                    : entity === "addons"
                      ? "add-on"
                      : entity.slice(0, -1)}
          </Button>
        )}
        <Button onClick={resource.reload}>Refresh</Button>
      </div>
      <div className="ps-filter-row">
        <Field
          label={"Search " + entity}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
        />
        {entity !== "blocked" && (
          <Select
            label="Status"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {(entity === "feedback"
              ? ["pending", "approved", "hidden", "archived"]
              : ["active", "inactive", "archived"]
            ).map((s) => (
              <option value={s} key={s}>
                {title(s)}
              </option>
            ))}
          </Select>
        )}
      </div>
      {success && (
        <p className="ps-success" role="status">
          {success}
        </p>
      )}
      {error && <Notice message={error} />}{" "}
      {resource.loading ? (
        <Loading />
      ) : resource.error ? (
        <Notice message={resource.error} retry={resource.reload} />
      ) : !records.length ? (
        <Empty title={entity === "feedback" ? "No feedback yet" : "No matching " + entity}>
          {entity === "feedback"
            ? "Customer feedback will appear here once submitted."
            : "Create a record or adjust your filters."}
        </Empty>
      ) : (
        <>
          {["packages", "samples", "layouts"].includes(entity) ? (
            <div className="aw-media-grid">
              {current.map((r) => (
                <article className="aw-media-card" key={r.id}>
                  <div className="aw-media-card__image">
                    <Picture src={String(r.image)} alt={String(r.name)} />
                    {!!r.featured && <b>Featured</b>}
                  </div>
                  <div className="aw-media-card__body">
                    <h3>{String(r.name)}</h3>
                    {entity === "packages" ? (
                      <p>
                        {money(Number(r.price))} · {String(r.durationHours)} hours
                      </p>
                    ) : (
                      <p>
                        {data.packages.find((p) => p.id === r.packageId)?.name || "General output"}{" "}
                        ·{" "}
                        {data.eventTypes.find((t) => t.id === r.eventTypeId)?.name || "All events"}
                      </p>
                    )}
                    {entity === "samples" && <p>Display order: {String(r.displayOrder)}</p>}
                    <div className="aw-media-card__footer">
                      <Badge status={String(r.status)} />
                      {canEdit && <Button onClick={() => setEditing(r)}>Edit</Button>}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : entity === "feedback" ? (
            <div className="aw-feedback-list">
              {current.map((r) => (
                <article key={r.id}>
                  <div className="aw-feedback-list__head">
                    <strong>{String(r.name)}</strong>
                    <span>{"★".repeat(Number(r.rating))}</span>
                  </div>
                  <p>{String(r.message)}</p>
                  <div>
                    <Badge status={String(r.status)} />
                    <div className="aw-row-spacer" />
                    {canEdit && (
                      <div className="aw-inline-actions">
                        {["approved", "hidden", "archived"]
                          .filter((s) => s !== r.status)
                          .map((s) => (
                            <Button key={s} disabled={busy} onClick={() => moderate(r, s)}>
                              {s === "approved" ? "Approve" : s === "hidden" ? "Hide" : "Archive"}
                            </Button>
                          ))}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="aw-card aw-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{entity === "blocked" ? "Schedule" : "Name"}</th>
                    <th>Details</th>
                    <th>{entity === "blocked" ? "Reason" : "Status"}</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {current.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <strong>{String(entity === "blocked" ? r.date : r.name)}</strong>
                        {entity === "accounts" && <small>{String(r.email)}</small>}
                      </td>
                      <td>
                        {entity === "addons"
                          ? money(Number(r.price)) + " · " + String(r.description)
                          : entity === "areas"
                            ? money(Number(r.fee)) + " · " + String(r.notes)
                            : entity === "blocked"
                              ? r.fullDay
                                ? "Full day"
                                : String(r.startTime).slice(0, 5) +
                                  "–" +
                                  String(r.endTime).slice(0, 5)
                              : String(r.role)}
                      </td>
                      <td>
                        {entity === "blocked" ? (
                          String(r.reason)
                        ) : (
                          <Badge status={String(r.status)} />
                        )}
                      </td>
                      <td>
                        <div className="ps-inline-actions">
                          {canEdit && <Button onClick={() => setEditing(r)}>Edit</Button>}
                          {entity === "blocked" && canEdit && (
                            <Button variant="danger" onClick={() => setDeleting(r)}>
                              Remove block
                            </Button>
                          )}
                          {!canEdit && <span>View only</span>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination page={page} total={records.length} onChange={setPage} />
        </>
      )}
      {editing !== undefined && (
        <RecordEditor
          entity={entity}
          item={editing || undefined}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined);
            setSuccess("Changes saved.");
            resource.reload();
          }}
        />
      )}
      {deleting && (
        <Modal
          title="Remove blocked schedule?"
          onClose={() => {
            if (!busy) setDeleting(null);
          }}
          busy={busy}
        >
          <div className="ps-modal-body">
            <p>
              This makes {String(deleting.date)} available for booking, subject to other schedules.
            </p>
            {error && <Notice message={error} />}
            <div className="ps-modal-actions">
              <Button disabled={busy} onClick={() => setDeleting(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setError("");
                  try {
                    await api("/admin/blocked/" + deleting.id, {
                      method: "DELETE",
                    });
                    setDeleting(null);
                    resource.reload();
                    setSuccess("Blocked schedule removed.");
                  } catch (e) {
                    setError((e as Error).message);
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                {busy ? "Removing…" : "Remove block"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
function SettingsPage({ section, canEdit }: { section: "terms" | "settings"; canEdit: boolean }) {
  const resource = useResource<Settings | { content: string }>("/admin/" + section);
  if (resource.loading) return <Loading />;
  if (resource.error) return <Notice message={resource.error} retry={resource.reload} />;
  return resource.data ? (
    <SettingsForm section={section} initial={resource.data} canEdit={canEdit} />
  ) : null;
}
function SettingsForm({
  section,
  initial,
  canEdit,
}: {
  section: "terms" | "settings";
  initial: Settings | { content: string };
  canEdit: boolean;
}) {
  const [form, setForm] = useState<Record<string, string | number>>({
      ...initial,
    }),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  return (
    <form
      className="aw-card ps-panel"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        setError("");
        setSuccess("");
        try {
          const payload = section === "terms" ? { content: form.content } : form;
          await api("/admin/" + section, {
            method: "PUT",
            body: JSON.stringify(payload),
          });
          catalogChanged();
          setSuccess(
            section === "terms"
              ? "Terms published. Existing bookings retain their accepted terms."
              : "Settings saved.",
          );
        } catch (e) {
          setError((e as Error).message);
          setErrors((e as { fields?: Record<string, string> }).fields || {});
        } finally {
          setBusy(false);
        }
      }}
    >
      <fieldset disabled={!canEdit || busy}>
        {section === "terms" ? (
          <TextArea
            label="Terms & conditions" error={errors.content}
            rows={18}
            required
            minLength={30}
            maxLength={20000}
            value={String(form.content)}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
          />
        ) : (
          <>
            <div className="aw-form-grid">
              {[
                ["businessName", "Business name", "text"],
                ["email", "Public contact email", "email"],
                ["phone", "Public contact number", "tel"],
                ["facebook", "Facebook URL", "url"],
                ["bookingLeadDays", "Minimum booking lead days", "number"],
                ["operatingHours", "Operating hours", "text"],
              ].map(([key, label, type]) => (
                <Field
                  key={key}
                  label={label}
                  type={type}
                  min={type === "number" ? 0 : undefined}
                  max={type === "number" ? 365 : undefined}
                  error={errors[key]}
                  value={form[key] ?? ""}
                  required={["businessName", "bookingLeadDays", "operatingHours"].includes(key)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      [key]: type === "number" ? Number(e.target.value) : e.target.value,
                    })
                  }
                />
              ))}
            </div>
            <TextArea
              label="Payment instructions" error={errors.paymentInstructions}
              required
              value={String(form.paymentInstructions)}
              onChange={(e) => setForm({ ...form, paymentInstructions: e.target.value })}
            />
            <p>
              Customer contact is handled by your team. Payment records here are entered manually.
            </p>
          </>
        )}
      </fieldset>
      {error && <Notice message={error} />}{" "}
      {success && (
        <p role="status" className="ps-success">
          {success}
        </p>
      )}
      {canEdit && (
        <div className="ps-modal-actions">
          <Button
            disabled={busy}
            onClick={() => {
              setForm({ ...initial });
              setError("");
              setSuccess("");
            }}
          >
            Discard changes
          </Button>
          <Button type="submit" disabled={busy} variant="primary">
            {busy ? "Saving…" : "Save changes"}
          </Button>
        </div>
      )}
    </form>
  );
}
