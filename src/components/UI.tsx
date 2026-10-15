import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
} from "react";
import { createPortal } from "react-dom";
import { title } from "@/lib/types";
export function Button({
  variant = "secondary",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "quiet";
}) {
  return (
    <button type={type} className={`aw-button aw-button--${variant} ${className}`} {...props} />
  );
}
export function Field({
  label,
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  const id = useId();
  return (
    <label className="aw-field" htmlFor={id}>
      <span id={id + "-label"}>
        {label}
        {props.required && <span aria-hidden="true"> *</span>}
      </span>
      <input
        id={id}
        aria-labelledby={id + "-label"}
        aria-invalid={!!error}
        aria-describedby={error ? id + "-error" : undefined}
        {...props}
      />
      {error && (
        <small id={id + "-error"} className="ps-error">
          {error}
        </small>
      )}
    </label>
  );
}
export function Select({
  label,
  error,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <label className="aw-field" htmlFor={id}>
      <span id={id + "-label"}>
        {label}
        {props.required && <span aria-hidden="true"> *</span>}
      </span>
      <select
        id={id}
        aria-labelledby={id + "-label"}
        aria-invalid={!!error}
        aria-describedby={error ? id + "-error" : undefined}
        {...props}
      >
        {children}
      </select>
      {error && (
        <small id={id + "-error"} className="ps-error">
          {error}
        </small>
      )}
    </label>
  );
}
export function TextArea({
  label,
  error,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string }) {
  const id = useId();
  return (
    <label className="aw-field">
      <span id={id + "-label"}>
        {label}
        {props.required && <span aria-hidden="true"> *</span>}
      </span>
      <textarea aria-labelledby={id + "-label"} aria-invalid={!!error} aria-describedby={error ? id + "-error" : undefined} rows={4} {...props} />
      {error && <small id={id + "-error"} className="ps-error">{error}</small>}
    </label>
  );
}
export function Badge({ status }: { status: string }) {
  return (
    <span className={`aw-status aw-status--${status}`}>
      <i />
      {title(status)}
    </span>
  );
}
export function Empty({ title: heading, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="aw-empty">
      <div className="aw-empty__mark">PS</div>
      <h3>{heading}</h3>
      <p>{children}</p>
    </div>
  );
}
export function Notice({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="ps-notice" role="alert">
      <span>{message}</span>
      {retry && <Button onClick={retry}>Try again</Button>}
    </div>
  );
}
export function Loading() {
  return (
    <div className="ps-loading" role="status">
      <span className="ps-spinner" />
      Loading…
    </div>
  );
}
export function Picture({ src, alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return failed || !src ? (
    <div className="ps-image-fallback" role="img" aria-label={alt || "Image unavailable"}>
      Perfect Shots
      <br />
      <small>Preview unavailable</small>
    </div>
  ) : (
    <img
      src={src}
      alt={alt || "Perfect Shots output"}
      loading="lazy"
      onError={() => setFailed(true)}
      {...props}
    />
  );
}
export function Modal({
  title: heading,
  onClose,
  children,
  wide = false,
  busy = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  busy?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = useRef(onClose);
  close.current = onClose;
  const busyRef = useRef(busy);
  busyRef.current = busy;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusable = () =>
      Array.from(
        ref.current?.querySelectorAll<HTMLElement>(
          'button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]',
        ) || [],
      );
    focusable()[0]?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busyRef.current) close.current();
      if (e.key === "Tab") {
        const nodes = focusable();
        if (!nodes.length) return;
        if (e.shiftKey && document.activeElement === nodes[0]) {
          e.preventDefault();
          nodes.at(-1)?.focus();
        } else if (!e.shiftKey && document.activeElement === nodes.at(-1)) {
          e.preventDefault();
          nodes[0]?.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, []);
  return createPortal(
    <div
      className="ps-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className={`ps-modal ${wide ? "ps-modal--wide" : ""}`}
      >
        <header>
          <h2 id={id}>{heading}</h2>
          <Button aria-label="Close dialog" disabled={busy} onClick={onClose}>
            ✕
          </Button>
        </header>
        {children}
      </div>
    </div>,
    document.body,
  );
}
export function Pagination({
  page,
  total,
  onChange,
}: {
  page: number;
  total: number;
  onChange: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / 10));
  return (
    <nav aria-label="Pagination" className="ps-pagination">
      <span>
        {total} result{total === 1 ? "" : "s"} · Page {page} of {pages}
      </span>
      <Button disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      <Button disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next
      </Button>
    </nav>
  );
}
