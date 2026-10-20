import { useState } from "react";
import PublicShell from "@/components/PublicShell";
import { Button, Empty, Field, Notice, Select, TextArea } from "@/components/UI";
import { api, useCatalog } from "@/lib/api";
export default function FeedbackPage() {
  const { data } = useCatalog();
  const [form, setForm] = useState({
      reference: "",
      contact: "",
      rating: 5,
      message: "",
      consent: false,
    }),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState("");
  return (
    <PublicShell
      eyebrow="Real celebrations · Real experiences"
      title="THEY HAD A BLAST."
      description="Stories from our customers, shared with their permission."
    >
      {data.feedback.length ? (
        <div className="ps-review-grid">
          {data.feedback.map((f) => (
            <article className="aw-card ps-panel" key={f.id}>
              <span aria-label={f.rating + " out of 5 stars"}>{"★".repeat(f.rating)}</span>
              <blockquote>{f.message}</blockquote>
              <strong>{f.name}</strong>
              <small>{f.eventType}</small>
            </article>
          ))}
        </div>
      ) : (
        <Empty title="No feedback yet">
          Customer feedback will appear here after it is submitted and reviewed.
        </Empty>
      )}
      <section className="ps-narrow aw-card ps-panel">
        <h2>How was your Perfect Shots experience?</h2>
        <p>
          Use the reference and contact details from your completed booking. Your review will be
          moderated before publication.
        </p>
        {success ? (
          <div role="status">
            <p>{success}</p>
            <a href="#/home">Back to home →</a>
          </div>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (busy) return;
              setBusy(true);
              setError("");
              try {
                const response = await api<{ message: string }>("/public/feedback", {
                  method: "POST",
                  body: JSON.stringify(form),
                });
                setSuccess(response.message);
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <fieldset disabled={busy}>
              <Field
                label="Booking reference"
                required
                maxLength={40}
                value={form.reference}
                onChange={(e) => setForm({ ...form, reference: e.target.value })}
              />
              <Field
                label="Email or mobile number"
                required
                maxLength={190}
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
              />
              <Select
                label="Rating"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option value={n} key={n}>
                    {n} out of 5
                  </option>
                ))}
              </Select>
              <TextArea
                label="Your experience"
                required
                minLength={10}
                maxLength={2000}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
              <label className="ps-check">
                <input
                  type="checkbox"
                  required
                  checked={form.consent}
                  onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                />
                I agree to have my name, rating, and review published after moderation.
              </label>
            </fieldset>
            {error && <Notice message={error} />}
            <Button variant="primary" type="submit" disabled={busy}>
              {busy ? "Submitting…" : "Submit feedback"}
            </Button>
          </form>
        )}
      </section>
    </PublicShell>
  );
}
