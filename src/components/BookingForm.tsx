import { useEffect, useRef, useState } from "react";
import { api, ApiError, useCatalog } from "@/lib/api";
import {
  type Booking,
  type BookingInput,
  type Catalog,
  bookingStatuses,
  money,
  title,
  today,
} from "@/lib/types";
import { Button, Field, Select, TextArea, Notice, Badge } from "./UI";

export function createBookingInput(catalog: Catalog, packageId = ""): BookingInput {
  return {
    clientName: "",
    email: "",
    phone: "",
    packageId,
    addonIds: [],
    eventTypeId: "",
    eventDate: "",
    startTime: "16:00",
    endTime: "18:00",
    venue: "",
    serviceAreaId: "",
    layoutId: null,
    celebrant: "",
    theme: "",
    notes: "",
    acceptedTerms: false,
    termsVersion: catalog.terms.version,
    idempotencyKey: crypto.randomUUID(),
  };
}
export default function BookingForm({
  existing,
  admin = false,
  onSaved,
  onCancel,
}: {
  existing?: Booking;
  admin?: boolean;
  onSaved: (receipt: { reference: string; status: string; totalAmount: number }) => void;
  onCancel?: () => void;
}) {
  const { data: catalog } = useCatalog();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<BookingInput>(() =>
    existing
      ? {
          clientName: existing.clientName,
          email: existing.email,
          phone: existing.phone,
          packageId: existing.packageId,
          addonIds: existing.addons.map((a) => a.addonId),
          eventTypeId: existing.eventTypeId,
          eventDate: existing.eventDate,
          startTime: existing.startTime,
          endTime: existing.endTime,
          venue: existing.venue,
          serviceAreaId: existing.serviceAreaId,
          layoutId: existing.layoutId,
          celebrant: existing.celebrant,
          theme: existing.theme,
          notes: existing.notes,
          acceptedTerms: true,
          termsVersion: catalog.terms.version,
          idempotencyKey: crypto.randomUUID(),
        }
      : createBookingInput(
          catalog,
          new URLSearchParams(location.hash.split("?")[1] || "").get("package") || "",
        ),
  );
  const [status, setStatus] = useState(existing?.status || "pending");
  const [paymentStatus, setPayment] = useState(existing?.paymentStatus || "unpaid");
  const [amountPaid, setPaid] = useState(existing?.amountPaid || 0);
  const [adminNotes, setAdminNotes] = useState(existing?.adminNotes || "");
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [fields, setFields] = useState<Record<string, string>>({});
  const inFlight = useRef(false);
  const [availability, setAvailability] = useState<
      | {
          startTime: string;
          endTime: string;
        }[]
      | null
    >(null),
    [availabilityError, setAvailabilityError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  function change<K extends keyof BookingInput>(key: K, value: BookingInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setFields((f) => ({ ...f, [key]: "" }));
  }
  const pkg = catalog.packages.find((p) => p.id === form.packageId);
  const availableAddons = [...catalog.addons.map(a => {const old=existing?.addons.find(x=>x.addonId===a.id);return old?{...a,name:old.name,price:old.price,durationHours:old.durationHours}:a;}), ...(existing?.addons.filter(a=>!catalog.addons.some(x=>x.id===a.addonId)).map(a=>({...a,id:a.addonId,description:'Historical add-on retained with this booking.',packageKind:'all'}))||[])];
  const selectedAddons = availableAddons.filter((a) => form.addonIds.includes(a.id));
  const duration =
    (pkg?.durationHours || 2) + selectedAddons.reduce((s, a) => s + a.durationHours, 0);
  const area = catalog.areas.find((a) => a.id === form.serviceAreaId);
  const packagePrice =
    existing && existing.packageId === form.packageId ? existing.packagePrice : pkg?.price || 0;
  const total =
    packagePrice +
    (existing && existing.serviceAreaId === form.serviceAreaId
      ? existing.travelFee
      : area?.fee || 0) +
    form.addonIds.reduce(
      (sum, id) =>
        sum +
        (existing?.addons.find((a) => a.addonId === id)?.price ??
          catalog.addons.find((a) => a.id === id)?.price ??
          0),
      0,
    );
  useEffect(() => {
    if (admin) return;
    const [h, m] = form.startTime.split(":").map(Number);
    const end = h * 60 + m + duration * 60;
    if (end < 1440)
      change(
        "endTime",
        `${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`,
      );
    else change("endTime", "");
  }, [duration, form.startTime, admin]);
  useEffect(() => {
    if (!form.eventDate || admin) return;
    let active = true;
    setAvailability(null);
    setAvailabilityError("");
    api<{ unavailable: { startTime: string; endTime: string }[] }>(
      "/public/availability?date=" + form.eventDate,
    )
      .then((r) => {
        if (active) setAvailability(r.unavailable);
      })
      .catch((e) => {
        if (active) setAvailabilityError(e.message);
      });
    return () => {
      active = false;
    };
  }, [form.eventDate, admin]);
  const conflict = availability?.some(
    (s) => form.startTime < s.endTime && form.endTime > s.startTime,
  );
  const steps = ["Package", "Schedule", "Your details", "Layout & venue", "Review"];
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (inFlight.current) return;
    if (!admin && step < 4) {
      if (step === 1 && (conflict || !availability || availabilityError)) return;
      setStep((s) => s + 1);
      setError("");
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setError("");
    setFields({});
    try {
      const payload = existing
        ? {
            ...form,
            status,
            paymentStatus,
            amountPaid,
            adminNotes,
            version: existing.version,
          }
        : form;
      const receipt = await api<{
        reference: string;
        status: string;
        totalAmount: number;
      }>(admin ? "/admin/bookings" + (existing ? "/" + existing.id : "") : "/public/bookings", {
        method: existing ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      onSaved(receipt);
    } catch (err) {
      const e = err as ApiError;
      setError(e.message);
      setFields(e.fields || {});
      if (!admin && Object.keys(e.fields || {}).length) {
        const key = Object.keys(e.fields)[0];
        setStep(
          ["packageId", "addonIds"].includes(key)
            ? 0
            : ["eventDate", "startTime", "endTime"].includes(key)
              ? 1
              : ["clientName", "email", "phone", "eventTypeId"].includes(key)
                ? 2
                : 3,
        );
      }
    } finally {
      setBusy(false);
      inFlight.current = false;
    }
  }
  const input = (key: keyof BookingInput, label: string, type = "text", required = true) => (
    <Field
      label={label}
      type={type}
      value={String(form[key] ?? "")}
      required={required}
      error={fields[key]}
      maxLength={
        ["clientName", "celebrant"].includes(key) ? 120 : key === "venue" ? 500 : undefined
      }
      onChange={(e) => change(key, e.target.value as never)}
    />
  );
  return (
    <form ref={formRef} onSubmit={submit} className="ps-booking-form">
      {!admin && (
        <ol className="ps-steps" aria-label="Booking steps">
          {steps.map((label, i) => (
            <li
              className={i === step ? "active" : i < step ? "done" : ""}
              key={label}
              aria-current={i === step ? "step" : undefined}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {label}
            </li>
          ))}
        </ol>
      )}
      {error && <Notice message={error} />}
      <fieldset disabled={busy}>
        {(admin || step === 0) && (
          <section>
            <h2>Choose your package</h2>
            <p>
              Package prices include the coverage listed below. Add travel and optional extras to
              see your estimate.
            </p>
            <Select
              label="Package"
              value={form.packageId}
              required
              error={fields.packageId}
              onChange={(e) => {
                change("packageId", e.target.value);
                change("addonIds", []);
                change("layoutId", null);
              }}
            >
              <option value="">Select a package</option>
              {existing && !catalog.packages.some((p) => p.id === existing.packageId) && (
                <option value={existing.packageId}>{existing.packageName} (historical)</option>
              )}
              {catalog.packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {money(p.price)}
                </option>
              ))}
            </Select>
            {pkg && (
              <ul className="ps-inclusions">
                {pkg.inclusions.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            )}
            <h3>Optional add-ons</h3>
            <div className="ps-addon-list">
              {availableAddons
                .filter(
                  (a) =>
                    a.packageKind === "all" ||
                    a.packageKind === (/magnet/i.test(pkg?.name || "") ? "magnet" : "standee"),
                )
                .map((a) => (
                  <label className="ps-choice" key={a.id}>
                    <input
                      type="checkbox"
                      checked={form.addonIds.includes(a.id)}
                      onChange={(e) =>
                        change(
                          "addonIds",
                          e.target.checked
                            ? [...form.addonIds, a.id]
                            : form.addonIds.filter((id) => id !== a.id),
                        )
                      }
                    />
                    <span>
                      <strong>{a.name}</strong>
                      <small>{a.description}</small>
                    </span>
                    <b>{money(a.price)}</b>
                  </label>
                ))}
              {!catalog.addons.length && <p>No add-ons are currently available.</p>}
            </div>
            {fields.addonIds && <p className="ps-error">{fields.addonIds}</p>}
          </section>
        )}
        {(admin || step === 1) && (
          <section>
            <h2>Set the schedule</h2>
            <p>
              All times are Philippine time (Asia/Manila).{" "}
              {admin
                ? "Review availability before saving."
                : `Please allow ${catalog.settings.bookingLeadDays} days before your event. Your selection covers ${duration} hours.`}
            </p>
            <div className="aw-form-grid">
              <Field
                label="Event date"
                type="date"
                min={admin ? undefined : today(catalog.settings.bookingLeadDays)}
                max={today(730)}
                required
                value={form.eventDate}
                error={fields.eventDate}
                onChange={(e) => change("eventDate", e.target.value)}
              />
              {input("startTime", "Start time", "time")}
              {input("endTime", "End time", "time")}
            </div>
            {!admin && form.eventDate && (
              <div className="ps-availability" role="status">
                {availabilityError ? (
                  <span className="ps-error">{availabilityError}</span>
                ) : !availability ? (
                  "Checking availability…"
                ) : conflict ? (
                  <span className="ps-error">
                    This time overlaps an unavailable period. Choose another time.
                  </span>
                ) : (
                  <span>
                    ✓ This time is currently available. Availability is checked again when you
                    submit.
                  </span>
                )}
                {!!availability?.length && (
                  <p>
                    Unavailable: {availability.map((s) => `${s.startTime}–${s.endTime}`).join(", ")}
                  </p>
                )}
              </div>
            )}
          </section>
        )}
        {(admin || step === 2) && (
          <section>
            <h2>Tell us about your event</h2>
            <div className="aw-form-grid">
              {input("clientName", "Full name")}
              {input("email", "Email address", "email")}
              {input("phone", "Mobile number", "tel")}
              <Select
                label="Event type"
                required
                value={form.eventTypeId}
                error={fields.eventTypeId}
                onChange={(e) => change("eventTypeId", e.target.value)}
              >
                <option value="">Select event type</option>
                {catalog.eventTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
              {input("celebrant", "Celebrant / couple", "text", false)}
              {input("theme", "Event theme", "text", false)}
            </div>
          </section>
        )}
        {(admin || step === 3) && (
          <section>
            <h2>Layout & event venue</h2>
            <div className="aw-form-grid">
              <Select
                label="Layout preference"
                value={form.layoutId || ""}
                error={fields.layoutId}
                onChange={(e) => change("layoutId", e.target.value || null)}
              >
                <option value="">Request a customized layout</option>
                {existing?.layoutId && !catalog.layouts.some((l) => l.id === existing.layoutId) && (
                  <option value={existing.layoutId}>{existing.layoutName} (historical)</option>
                )}
                {catalog.layouts
                  .filter((l) => !l.packageId || l.packageId === form.packageId)
                  .map((l) => (
                    <option value={l.id} key={l.id}>
                      {l.name}
                    </option>
                  ))}
              </Select>
              <Select
                label="Service area"
                required
                value={form.serviceAreaId}
                error={fields.serviceAreaId}
                onChange={(e) => change("serviceAreaId", e.target.value)}
              >
                <option value="">Select your area</option>
                {existing && !catalog.areas.some((a) => a.id === existing.serviceAreaId) && (
                  <option value={existing.serviceAreaId}>
                    {existing.serviceAreaName} (historical)
                  </option>
                )}
                {catalog.areas.map((a) => (
                  <option value={a.id} key={a.id}>
                    {a.name} — {a.fee ? money(a.fee) + " travel" : "Free travel"}
                  </option>
                ))}
              </Select>
            </div>
            {area?.notes && <p>{area.notes}</p>}
            {input("venue", "Venue name and complete address")}
            <TextArea
              label="Layout request & other notes" error={fields.notes}
              value={form.notes}
              maxLength={4000}
              onChange={(e) => change("notes", e.target.value)}
              placeholder="Tell us your preferred colors, wording, or any venue access details."
            />
            <p>
              Have your own artwork or celebrant photos? Mention them here; the team will coordinate
              files after reviewing your booking.
            </p>
          </section>
        )}
        {(admin || step === 4) && (
          <section>
            <h2>{admin ? "Booking summary" : "Review your request"}</h2>
            <dl className="ps-summary">
              <div>
                <dt>Client</dt>
                <dd>{form.clientName}</dd>
              </div>
              <div>
                <dt>Package</dt>
                <dd>{pkg?.name || existing?.packageName}</dd>
              </div>
              <div>
                <dt>Schedule</dt>
                <dd>
                  {form.eventDate} · {form.startTime}–{form.endTime}
                </dd>
              </div>
              <div>
                <dt>Venue</dt>
                <dd>{form.venue}</dd>
              </div>
              <div>
                <dt>Package</dt>
                <dd>{money(packagePrice)}</dd>
              </div>
              {selectedAddons.map((a) => (
                <div key={a.id}>
                  <dt>{a.name}</dt>
                  <dd>
                    {money(existing?.addons.find((x) => x.addonId === a.id)?.price ?? a.price)}
                  </dd>
                </div>
              ))}
              <div>
                <dt>Transportation</dt>
                <dd>
                  {money(
                    existing?.serviceAreaId === form.serviceAreaId
                      ? existing.travelFee
                      : area?.fee || 0,
                  )}
                </dd>
              </div>
              <div className="ps-total">
                <dt>Estimated total</dt>
                <dd>{money(total)}</dd>
              </div>
            </dl>
            {existing && (
              <>
                <div className="aw-form-grid">
                  <Select
                    label="Booking status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Booking["status"])}
                  >
                    {bookingStatuses.map((s) => (
                      <option key={s} value={s}>
                        {title(s)}
                      </option>
                    ))}
                  </Select>
                  <Select
                    label="Payment status"
                    value={paymentStatus}
                    onChange={(e) => setPayment(e.target.value)}
                  >
                    {["unpaid", "deposit_paid", "paid", "refunded"].map((s) => (
                      <option key={s} value={s}>
                        {title(s)}
                      </option>
                    ))}
                  </Select>
                  <Field
                    label="Amount received (PHP)"
                    type="number"
                    min={0}
                    max={total}
                    step="0.01"
                    value={amountPaid}
                    error={fields.amountPaid}
                    onChange={(e) => setPaid(Number(e.target.value))}
                  />
                </div>
                <TextArea
                  label="Internal notes (admin only)"
                  value={adminNotes}
                  maxLength={4000}
                  onChange={(e) => setAdminNotes(e.target.value)}
                />
                <details>
                  <summary>Booking history</summary>
                  {existing.history.map((h, i) => (
                    <p key={i}>
                      <Badge status={h.status} /> {h.createdAt} · {h.note}
                    </p>
                  ))}
                </details>
              </>
            )}
            {!existing && (
              <>
                <div className="ps-terms">
                  <h3>Terms & conditions</h3>
                  <p>{catalog.terms.content}</p>
                </div>
                <label className="ps-check">
                  <input
                    type="checkbox"
                    required
                    checked={form.acceptedTerms}
                    onChange={(e) => change("acceptedTerms", e.target.checked)}
                  />
                  I have read and accept the terms and the use of my details to manage this booking.
                </label>
                <p>
                  Submitting a request does not confirm your booking. Keep the reference number
                  provided after submission.
                </p>
              </>
            )}
          </section>
        )}
      </fieldset>
      <div className="ps-form-footer">
        {onCancel && (
          <Button disabled={busy} onClick={onCancel}>
            Cancel
          </Button>
        )}
        {!admin && step > 0 && (
          <Button
            disabled={busy}
            onClick={() => {
              setStep((s) => s - 1);
              setError("");
            }}
          >
            Back
          </Button>
        )}
        <span>{money(total)} estimated</span>
        <Button
          variant="primary"
          type="submit"
          disabled={
            busy || (!admin && step === 1 && (!availability || !!availabilityError || !!conflict))
          }
        >
          {busy
            ? "Saving…"
            : admin
              ? "Save booking"
              : step === 4
                ? "Submit booking request"
                : "Continue →"}
        </Button>
      </div>
    </form>
  );
}
