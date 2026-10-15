import { useState } from "react";
import PublicShell from "@/components/PublicShell";
import { Empty, Field, Modal, Picture, Select } from "@/components/UI";
import { useCatalog } from "@/lib/api";
import type { Media } from "@/lib/types";
export default function LayoutsPage() {
  const { data } = useCatalog();
  const [query, setQuery] = useState(""),
    [event, setEvent] = useState(""),
    [selected, setSelected] = useState<Media | null>(null);
  const items = data.layouts.filter(
    (l) =>
      (!event || l.eventTypeId === event) && l.name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <PublicShell
      eyebrow="Made for your celebration"
      title="YOUR STORY. YOUR LAYOUT."
      description="Choose an available preview, or request a customized layout with your booking."
    >
      <div className="ps-filter-row">
        <Field label="Search layouts" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Select label="Event type" value={event} onChange={(e) => setEvent(e.target.value)}>
          <option value="">All Event Types</option>
          {data.eventTypes.map((t) => (
            <option value={t.id} key={t.id}>
              {t.name}
            </option>
          ))}
        </Select>
      </div>
      {items.length ? (
        <div className="ps-gallery">
          {items.map((l) => (
            <button className="ps-gallery-card" key={l.id} onClick={() => setSelected(l)}>
              <Picture src={l.image} alt={l.name} />
              <span>{l.name}</span>
            </button>
          ))}
        </div>
      ) : (
        <Empty
          title={data.layouts.length ? "No matching layouts" : "Let’s create something for you"}
        >
          {data.layouts.length
            ? "Try a different search."
            : "Customized layout design is included with every package. Tell us your theme, colors, and wording when you book. Available template previews will appear here."}
        </Empty>
      )}
      <div className="ps-cta">
        <a className="ps-book-link" href="#/booking">
          Request a customized layout
        </a>
        <a href="#/samples">See real sample outputs →</a>
      </div>
      {selected && (
        <Modal title={selected.name} onClose={() => setSelected(null)}>
          <Picture className="ps-lightbox-image" src={selected.image} alt={selected.name} />
          <div className="ps-modal-actions">
            <a
              className="ps-book-link"
              href={"#/booking" + (selected.packageId ? "?package=" + selected.packageId : "")}
            >
              Select during booking
            </a>
          </div>
        </Modal>
      )}
    </PublicShell>
  );
}
