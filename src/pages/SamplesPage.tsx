import { useState } from "react";
import PublicShell from "@/components/PublicShell";
import { Button, Empty, Modal, Picture, Select } from "@/components/UI";
import { useCatalog } from "@/lib/api";
export default function SamplesPage() {
  const { data } = useCatalog();
  const [pkg, setPackage] = useState(""),
    [event, setEvent] = useState(""),
    [visible, setVisible] = useState(16),
    [selected, setSelected] = useState<string | null>(null);
  const samples = data.samples.filter(
    (s) => (!pkg || s.packageId === pkg) && (!event || s.eventTypeId === event),
  );
  const index = samples.findIndex((s) => s.id === selected),
    sample = samples[index];
  return (
    <PublicShell
      eyebrow="Perfect Shots · Real event outputs"
      title="GOOD TIMES. GREAT SHOTS."
      description="Strips, 4R prints, magnets, and Polaroids from real Perfect Shots events."
    >
      <div className="ps-filter-row">
        <Select
          label="Package"
          value={pkg}
          onChange={(e) => {
            setPackage(e.target.value);
            setVisible(16);
            setSelected(null);
          }}
        >
          <option value="">All Packages</option>
          {data.packages.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
        <Select
          label="Event Type"
          value={event}
          onChange={(e) => {
            setEvent(e.target.value);
            setVisible(16);
            setSelected(null);
          }}
        >
          <option value="">All Event Types</option>
          {data.eventTypes.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </Select>
        <span>{samples.length} real outputs</span>
        {(pkg || event) && (
          <Button
            onClick={() => {
              setPackage("");
              setEvent("");
            }}
          >
            Clear filters
          </Button>
        )}
      </div>
      {samples.length ? (
        <div className="ps-gallery">
          {samples.slice(0, visible).map((s) => (
            <button key={s.id} className="ps-gallery-card" onClick={() => setSelected(s.id)}>
              <Picture src={s.image} alt={s.name} />
              <span>
                {s.name}
                <small>
                  {data.eventTypes.find((t) => t.id === s.eventTypeId)?.name || "Perfect Shots"}
                </small>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <Empty title="No matching samples">Try another package or event type.</Empty>
      )}
      {visible < samples.length && (
        <div className="ps-center">
          <Button onClick={() => setVisible((n) => n + 16)}>
            Load more · {samples.length - visible} remaining
          </Button>
        </div>
      )}
      <div className="ps-cta">
        <h2>YOUR EVENT. YOUR MEMORIES.</h2>
        <a className="ps-book-link" href="#/booking">
          Book your date
        </a>
      </div>
      {sample && (
        <Modal wide title={sample.name} onClose={() => setSelected(null)}>
          <Picture className="ps-lightbox-image" src={sample.image} alt={sample.name} />
          <div className="ps-modal-actions">
            <Button disabled={index === 0} onClick={() => setSelected(samples[index - 1].id)}>
              ← Previous
            </Button>
            <span>
              {index + 1} / {samples.length}
            </span>
            <Button
              disabled={index === samples.length - 1}
              onClick={() => setSelected(samples[index + 1].id)}
            >
              Next →
            </Button>
          </div>
        </Modal>
      )}
    </PublicShell>
  );
}
