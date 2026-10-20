import { useState } from "react";
import PublicShell from "@/components/PublicShell";
import { Badge, Button, Field, Notice } from "@/components/UI";
import { api } from "@/lib/api";
import { type Booking, money, displayDate } from "@/lib/types";
export default function BookingStatusPage() {
  const [reference, setRef] = useState(
      new URLSearchParams(location.hash.split("?")[1] || "").get("reference") || "",
    ),
    [contact, setContact] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [booking, setBooking] = useState<Booking | null>(null);
  return (
    <PublicShell
      eyebrow="Stay in the loop"
      title="CHECK YOUR BOOKING."
      description="Enter your booking reference and the email or mobile number used when booking."
    >
      <form
        className="ps-narrow aw-card ps-panel"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          setBusy(true);
          setError("");
          setBooking(null);
          try {
            setBooking(
              await api<Booking>("/public/booking-status", {
                method: "POST",
                body: JSON.stringify({ reference, contact }),
              }),
            );
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field
          label="Booking reference"
          required
          value={reference}
          onChange={(e) => setRef(e.target.value)}
          maxLength={40}
        />
        <Field
          label="Email or mobile number"
          required
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          maxLength={190}
        />
        {error && <Notice message={error} />}
        <Button type="submit" variant="primary" disabled={busy}>
          {busy ? "Checking…" : "Find my booking"}
        </Button>
      </form>
      {booking && (
        <section className="ps-narrow aw-card ps-panel" aria-live="polite">
          <Badge status={booking.status} />
          <h2>{booking.clientName}</h2>
          <dl className="ps-summary">
            {[
              ["Reference", booking.reference],
              ["Event", booking.eventType],
              ["Date", displayDate(booking.eventDate)],
              ["Time", booking.startTime.slice(0, 5) + "–" + booking.endTime.slice(0, 5) + " PHT"],
              ["Package", booking.packageName],
              ["Total", money(booking.totalAmount)],
              ["Received", money(booking.amountPaid)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <Badge status={booking.paymentStatus} />
          <h3>Status history</h3>
          <ol className="ps-timeline">
            {booking.history.map((h, i) => (
              <li key={i}>
                <Badge status={h.status} />
                <span>{h.createdAt} UTC</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </PublicShell>
  );
}
