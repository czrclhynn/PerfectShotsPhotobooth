import { useState } from "react";
import { api, ApiError, catalogChanged, useCatalog } from "@/lib/api";
import { Button, Field, Modal, Notice, Picture, Select, TextArea } from "./UI";
export type Entity =
  | "packages"
  | "addons"
  | "layouts"
  | "samples"
  | "areas"
  | "blocked"
  | "accounts"
  | "feedback";
type Value = string | number | boolean | null | string[];
export type ManagedRecord = { id: string; [key: string]: Value | undefined };
export const defaults: Record<Entity, Record<string, Value>> = {
  packages: {
    name: "",
    description: "",
    price: 0,
    image: "",
    inclusions: [],
    durationHours: 2,
    outputType: "4R",
    status: "active",
  },
  addons: {
    name: "",
    description: "",
    price: 0,
    image: "",
    durationHours: 0,
    packageKind: "all",
    status: "active",
  },
  layouts: {
    name: "",
    image: "",
    eventTypeId: null,
    packageId: null,
    status: "active",
  },
  samples: {
    name: "",
    image: "",
    eventTypeId: null,
    packageId: null,
    featured: false,
    displayOrder: 0,
    status: "active",
  },
  areas: { name: "", fee: 0, notes: "", status: "active" },
  blocked: {
    date: "",
    startTime: null,
    endTime: null,
    fullDay: true,
    reason: "",
  },
  accounts: { name: "", email: "", role: "Staff", status: "active" },
  feedback: { status: "pending" },
};
export function recordPayload(entity: Entity, item: ManagedRecord) {
  return Object.fromEntries(
    Object.entries(defaults[entity]).map(([key, fallback]) => [key, item[key] ?? fallback]),
  );
}
export default function RecordEditor({
  entity,
  item,
  onClose,
  onSaved,
}: {
  entity: Entity;
  item?: ManagedRecord;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { data } = useCatalog();
  const [form, setForm] = useState<Record<string, Value>>(() =>
    item ? recordPayload(entity, item) : { ...defaults[entity] },
  );
  const [password, setPassword] = useState(""),
    [busy, setBusy] = useState(false),
    [uploading, setUploading] = useState(false),
    [error, setError] = useState(""),
    [errors, setErrors] = useState<Record<string, string>>({});
  const change = (key: string, value: Value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };
  const field = (key: string, label: string, type = "text", required = true) => (
    <Field
      label={label}
      value={String(form[key] ?? "")}
      type={type}
      required={required}
      min={type === "number" ? 0 : undefined}
      step={type === "number" ? "0.01" : undefined}
      maxLength={type === "text" ? (key === "reason" ? 250 : 120) : undefined}
      error={errors[key]}
      onChange={(e) => change(key, type === "number" ? Number(e.target.value) : e.target.value)}
    />
  );
  const select = (key: string, label: string, options: string[]) => (
    <Select
      label={label}
      value={String(form[key] || "")}
      onChange={(e) => change(key, e.target.value)}
    >
      {options.map((s) => (
        <option value={s} key={s}>
          {s.replaceAll("_", " ")}
        </option>
      ))}
    </Select>
  );
  return (
    <Modal
      title={
        (item ? "Edit " : "Add ") +
        {
          samples: "sample output",
          areas: "service area",
          blocked: "blocked schedule",
          accounts: "administrator",
          addons: "add-on",
          packages: "package",
          layouts: "layout",
          feedback: "feedback",
        }[entity]
      }
      onClose={onClose}
      busy={busy || uploading}
    >
      <form
        className="ps-modal-body"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy || uploading) return;
          setBusy(true);
          setError("");
          setErrors({});
          try {
            const payload = { ...form, ...(password ? { password } : {}) };
            await api("/admin/" + entity + (item ? "/" + item.id : ""), {
              method: item ? "PUT" : "POST",
              body: JSON.stringify(payload),
            });
            catalogChanged();
            onSaved();
          } catch (e) {
            const err = e as ApiError;
            setError(err.message);
            setErrors(err.fields);
          } finally {
            setBusy(false);
          }
        }}
      >
        <fieldset disabled={busy || uploading}>
          {entity !== "blocked" &&
            entity !== "feedback" &&
            field("name", entity === "areas" ? "Location" : "Name")}
          {["packages", "addons"].includes(entity) && (
            <>
              <TextArea
                label="Description" error={errors.description}
                required
                maxLength={2000}
                value={String(form.description)}
                onChange={(e) => change("description", e.target.value)}
              />
              <div className="aw-form-grid">
                {field("price", "Price (PHP)", "number")}
                {field(
                  "durationHours",
                  entity === "addons" ? "Additional schedule hours" : "Coverage hours",
                  "number",
                )}
              </div>
            </>
          )}
          {entity === "packages" && (
            <>
              {field("outputType", "Output type")}
              <TextArea
                label="Inclusions (one per line)" error={errors.inclusions}
                required
                value={(form.inclusions as string[]).join("\n")}
                onChange={(e) => change("inclusions", e.target.value.split("\n"))}
              />
            </>
          )}
          {entity === "addons" && select("packageKind", "Applies to", ["all", "standee", "magnet"])}
          {["samples", "layouts"].includes(entity) && (
            <div className="aw-form-grid">
              <Select
                label="Package"
                value={String(form.packageId || "")}
                error={errors.packageId}
                onChange={(e) => change("packageId", e.target.value || null)}
              >
                <option value="">Not package-specific</option>
                {data.packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
                {form.packageId && !data.packages.some((p) => p.id === form.packageId) && (
                  <option value={String(form.packageId)}>Inactive package (keep existing)</option>
                )}
              </Select>
              <Select
                label="Event type"
                value={String(form.eventTypeId || "")}
                onChange={(e) => change("eventTypeId", e.target.value || null)}
              >
                <option value="">All event types</option>
                {data.eventTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </div>
          )}
          {entity === "samples" && (
            <>
              <Field
                label="Display order (lower appears first within featured group)"
                type="number"
                min={0}
                max={100000}
                step={1}
                required
                value={Number(form.displayOrder)}
                error={errors.displayOrder}
                onChange={(e) => change("displayOrder", Number(e.target.value))}
              />
              <label className="ps-check">
                <input
                  type="checkbox"
                  checked={!!form.featured}
                  onChange={(e) => change("featured", e.target.checked)}
                />
                Feature this sample
              </label>
            </>
          )}
          {["packages", "addons", "layouts", "samples"].includes(entity) && (
            <div className="ps-image-editor">
              <Picture src={String(form.image || "")} alt="Selected image preview" />
              <label className="aw-field">
                <span>{uploading ? "Uploading…" : "Choose image (JPG, PNG, WebP · max 4 MB)"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.size > 4 * 1024 * 1024) {
                      setError("Choose an image under 4 MB.");
                      return;
                    }
                    setUploading(true);
                    setError("");
                    try {
                      const body = new FormData();
                      body.append("image", file);
                      const result = await api<{ image: string }>("/admin/uploads", {
                        method: "POST",
                        body,
                      });
                      change("image", result.image);
                    } catch (e) {
                      setError((e as Error).message);
                    } finally {
                      setUploading(false);
                    }
                  }}
                />
              </label>
              {errors.image && <p className="ps-error">{errors.image}</p>}
            </div>
          )}
          {entity === "areas" && (
            <>
              {field("fee", "Travel fee (PHP)", "number")}
              <TextArea
                label="Coverage notes" error={errors.notes}
                value={String(form.notes)}
                onChange={(e) => change("notes", e.target.value)}
              />
            </>
          )}
          {entity === "blocked" && (
            <>
              {field("date", "Date", "date")}
              <label className="ps-check">
                <input
                  type="checkbox"
                  checked={!!form.fullDay}
                  onChange={(e) => {
                    change("fullDay", e.target.checked);
                    if (e.target.checked) {
                      change("startTime", null);
                      change("endTime", null);
                    }
                  }}
                />
                Block the full day
              </label>
              {!form.fullDay && (
                <div className="aw-form-grid">
                  {field("startTime", "Start time", "time")}
                  {field("endTime", "End time", "time")}
                </div>
              )}
              {field("reason", "Reason")}
            </>
          )}
          {entity === "accounts" && (
            <>
              {field("email", "Email address", "email")}
              {select("role", "Role", ["Super Admin", "Manager", "Staff"])}
              <Field
                label={item ? "New password (leave blank to keep current)" : "Password"}
                type="password"
                minLength={12}
                maxLength={128}
                required={!item}
                value={password}
                error={errors.password}
                autoComplete="new-password"
                onChange={(e) => setPassword(e.target.value)}
              />
              <p>
                Use at least 12 characters. Changing an account revokes its sessions. Staff can
                manage bookings; Managers can manage business content; Super Admins also manage
                accounts.
              </p>
            </>
          )}
          {entity !== "blocked" &&
            select(
              "status",
              entity === "feedback" ? "Visibility" : "Status",
              entity === "feedback"
                ? ["pending", "approved", "hidden", "archived"]
                : ["active", "inactive", "archived"],
            )}
        </fieldset>
        {error && <Notice message={error} />}
        <div className="ps-modal-actions">
          <Button disabled={busy || uploading} onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={busy || uploading}>
            {busy ? "Saving…" : uploading ? "Uploading…" : "Save changes"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
