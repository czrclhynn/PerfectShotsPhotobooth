import { useState } from "react";
import logoImg from "@/imports/image-2.png";

/* ══════════════════════════════════════════
   TYPES
══════════════════════════════════════════ */
type Field = "email" | "password";

interface FormState {
  email: string;
  password: string;
  remember: boolean;
}

/* ══════════════════════════════════════════
   CONSTANTS
══════════════════════════════════════════ */
/* Simulated valid credentials — replace with real auth */
const VALID_EMAIL = "admin@perfectshots.ph";
const VALID_PASSWORD = "admin2024";

/* ══════════════════════════════════════════
   INPUT COMPONENT
══════════════════════════════════════════ */
function AdminInput({
  label,
  type,
  value,
  placeholder,
  onChange,
  onBlur,
  hasError,
  autoComplete,
  trailing,
}: {
  label: string;
  type: string;
  value: string;
  placeholder: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  hasError?: boolean;
  autoComplete?: string;
  trailing?: React.ReactNode;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
      <label style={{
        fontFamily: "'Space Mono',monospace",
        fontSize: "0.48rem",
        letterSpacing: "0.16em",
        color: focused ? "rgba(240,236,227,0.55)" : "rgba(240,236,227,0.35)",
        transition: "color 0.15s",
      }}>
        {label.toUpperCase()}
      </label>
      <div style={{ position: "relative" }}>
        <input
          type={type}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); onBlur(); }}
          style={{
            width: "100%",
            height: 48,
            background: focused ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.03)",
            border: `1px solid ${hasError
              ? "rgba(255,100,80,0.45)"
              : focused
              ? "rgba(240,236,227,0.3)"
              : "rgba(255,255,255,0.1)"}`,
            color: "#f0ece3",
            fontFamily: "'DM Sans',sans-serif",
            fontSize: "0.9rem",
            letterSpacing: "0.01em",
            padding: trailing ? "0 3rem 0 1rem" : "0 1rem",
            outline: "none",
            boxSizing: "border-box",
            borderRadius: 0,
            transition: "border-color 0.15s, background 0.15s",
          }}
        />
        {trailing && (
          <div style={{ position: "absolute", right: "0.85rem", top: "50%", transform: "translateY(-50%)" }}>
            {trailing}
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════ */
export default function AdminLoginPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [form, setForm] = useState<FormState>({ email: "", password: "", remember: false });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  function touch(f: Field) {
    setTouched((t) => ({ ...t, [f]: true }));
  }

  const emailInvalid = touched.email && !form.email.trim();
  const passwordInvalid = touched.password && !form.password;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setAuthError(false);
    if (!form.email.trim() || !form.password) return;

    setSubmitting(true);
    /* Simulated auth delay */
    setTimeout(() => {
      if (form.email.trim() === VALID_EMAIL && form.password === VALID_PASSWORD) {
        onNavigate("admin-dashboard");
      } else {
        setAuthError(true);
      }
      setSubmitting(false);
    }, 900);
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#16181c",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem 1.5rem",
      position: "relative",
      overflow: "hidden",
    }}>

      {/* ── subtle grid texture ── */}
      <div style={{
        position: "absolute",
        inset: 0,
        backgroundImage: `
          linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)
        `,
        backgroundSize: "40px 40px",
        pointerEvents: "none",
      }} />

      {/* ── radial glow ── */}
      <div style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%,-60%)",
        width: 600,
        height: 600,
        background: "radial-gradient(circle, rgba(255,255,255,0.025) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      {/* ── corner mark TL ── */}
      <div style={{ position: "absolute", top: 24, left: 24, opacity: 0.1, pointerEvents: "none" }}>
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="white" strokeWidth="1.2">
          <line x1="0" y1="0" x2="12" y2="0" /><line x1="0" y1="0" x2="0" y2="12" />
        </svg>
      </div>
      {/* ── corner mark BR ── */}
      <div style={{ position: "absolute", bottom: 24, right: 24, opacity: 0.1, pointerEvents: "none" }}>
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="white" strokeWidth="1.2">
          <line x1="32" y1="32" x2="20" y2="32" /><line x1="32" y1="32" x2="32" y2="20" />
        </svg>
      </div>

      {/* ── CARD ── */}
      <div style={{
        position: "relative",
        zIndex: 1,
        width: "100%",
        maxWidth: 420,
        background: "#1e2026",
        border: "1px solid rgba(255,255,255,0.08)",
        padding: "2.75rem 2.5rem",
        animation: "al-fadein 0.35s ease-out",
        boxShadow: "0 32px 80px rgba(0,0,0,0.5), 0 4px 16px rgba(0,0,0,0.3)",
      }}>

        {/* top rule accent */}
        <div style={{ position: "absolute", top: 0, left: "2.5rem", right: "2.5rem", height: 1, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)" }} />

        {/* ── LOGO + BRAND ── */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "2.25rem" }}>
          <div style={{
            width: 64,
            height: 64,
            border: "1px solid rgba(255,255,255,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "1rem",
            background: "rgba(255,255,255,0.03)",
          }}>
            <img
              src={logoImg}
              alt="Perfect Shots Photobooth PH"
              style={{ width: 48, height: 48, objectFit: "contain", filter: "brightness(0.95)" }}
            />
          </div>

          <div style={{
            fontFamily: "'Space Mono',monospace",
            fontSize: "0.48rem",
            letterSpacing: "0.2em",
            color: "rgba(240,236,227,0.35)",
            textAlign: "center",
            lineHeight: 1.7,
            marginBottom: "0.15rem",
          }}>
            PERFECT SHOTS PHOTOBOOTH PH
          </div>
          <div style={{
            width: 28,
            height: 1,
            background: "rgba(255,255,255,0.12)",
          }} />
        </div>

        {/* ── HEADING ── */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h1 style={{
            fontFamily: "'Anton',sans-serif",
            fontSize: "1.75rem",
            letterSpacing: "0.1em",
            color: "#f0ece3",
            margin: 0,
            lineHeight: 1,
          }}>
            ADMIN LOGIN
          </h1>
          <p style={{
            fontFamily: "'DM Sans',sans-serif",
            fontSize: "0.78rem",
            color: "rgba(240,236,227,0.3)",
            margin: "0.6rem 0 0",
          }}>
            Authorized personnel only
          </p>
        </div>

        {/* ── ERROR BANNER ── */}
        {authError && (
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "0.6rem",
            padding: "0.75rem 1rem",
            border: "1px solid rgba(255,90,70,0.25)",
            background: "rgba(255,90,70,0.06)",
            marginBottom: "1.5rem",
            animation: "al-shake 0.35s ease-out",
          }}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="rgba(255,110,90,0.8)" strokeWidth="1.3" style={{ flexShrink: 0 }}>
              <circle cx="6.5" cy="6.5" r="5.5" />
              <line x1="6.5" y1="4" x2="6.5" y2="7" />
              <line x1="6.5" y1="9.5" x2="6.51" y2="9.5" strokeWidth="2" />
            </svg>
            <span style={{
              fontFamily: "'DM Sans',sans-serif",
              fontSize: "0.82rem",
              color: "rgba(255,130,110,0.85)",
              lineHeight: 1.4,
            }}>
              Invalid email or password.
            </span>
          </div>
        )}

        {/* ── FORGOT SUCCESS ── */}
        {forgotSent && (
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "0.6rem",
            padding: "0.75rem 1rem",
            border: "1px solid rgba(100,210,130,0.2)",
            background: "rgba(100,210,130,0.05)",
            marginBottom: "1.5rem",
          }}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="rgba(100,210,130,0.7)" strokeWidth="1.3" style={{ flexShrink: 0 }}>
              <circle cx="6.5" cy="6.5" r="5.5" />
              <polyline points="4,6.5 6,8.5 9.5,4.5" />
            </svg>
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "0.82rem", color: "rgba(120,210,150,0.75)" }}>
              Reset link sent. Check your inbox.
            </span>
          </div>
        )}

        {/* ── FORM ── */}
        <form onSubmit={handleSubmit} noValidate>
          <div style={{ display: "flex", flexDirection: "column", gap: "1.15rem", marginBottom: "1.25rem" }}>

            {/* email */}
            <AdminInput
              label="Email"
              type="email"
              value={form.email}
              placeholder="admin@perfectshots.ph"
              autoComplete="email"
              onChange={(v) => { setForm((f) => ({ ...f, email: v })); setAuthError(false); }}
              onBlur={() => touch("email")}
              hasError={!!emailInvalid || authError}
            />
            {emailInvalid && (
              <span style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.44rem", letterSpacing: "0.08em", color: "rgba(255,110,90,0.75)", marginTop: -6 }}>
                Email is required.
              </span>
            )}

            {/* password */}
            <AdminInput
              label="Password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              placeholder="••••••••"
              autoComplete="current-password"
              onChange={(v) => { setForm((f) => ({ ...f, password: v })); setAuthError(false); }}
              onBlur={() => touch("password")}
              hasError={!!passwordInvalid || authError}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  style={{ background: "none", border: "none", padding: 0, cursor: "pointer", display: "flex", alignItems: "center", color: "rgba(255,255,255,0.28)", transition: "color 0.15s" }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.6)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.28)"; }}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              }
            />
            {passwordInvalid && (
              <span style={{ fontFamily: "'Space Mono',monospace", fontSize: "0.44rem", letterSpacing: "0.08em", color: "rgba(255,110,90,0.75)", marginTop: -6 }}>
                Password is required.
              </span>
            )}
          </div>

          {/* ── REMEMBER ME + FORGOT ── */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.75rem" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "0.55rem", cursor: "pointer" }}>
              <div
                onClick={() => setForm((f) => ({ ...f, remember: !f.remember }))}
                style={{
                  width: 16,
                  height: 16,
                  border: `1px solid ${form.remember ? "rgba(240,236,227,0.55)" : "rgba(255,255,255,0.2)"}`,
                  background: form.remember ? "rgba(240,236,227,0.1)" : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                {form.remember && (
                  <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="rgba(240,236,227,0.75)" strokeWidth="1.5">
                    <polyline points="1,4.5 3.5,7 8,1.5" />
                  </svg>
                )}
              </div>
              <span style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: "0.8rem",
                color: "rgba(240,236,227,0.45)",
                userSelect: "none",
              }}>
                Remember me
              </span>
            </label>

            <button
              type="button"
              onClick={() => { setForgotSent(true); setTimeout(() => setForgotSent(false), 4000); }}
              style={{
                background: "none",
                border: "none",
                fontFamily: "'DM Sans',sans-serif",
                fontSize: "0.8rem",
                color: "rgba(240,236,227,0.38)",
                cursor: "pointer",
                padding: 0,
                transition: "color 0.15s",
                textDecoration: "none",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "rgba(240,236,227,0.75)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(240,236,227,0.38)"; }}
            >
              Forgot password?
            </button>
          </div>

          {/* ── SUBMIT ── */}
          <button
            type="submit"
            disabled={submitting}
            style={{
              width: "100%",
              height: 50,
              background: submitting ? "rgba(240,236,227,0.8)" : "#f0ece3",
              border: "none",
              fontFamily: "'Barlow Condensed',sans-serif",
              fontWeight: 800,
              fontSize: "0.88rem",
              letterSpacing: "0.2em",
              color: "#16181c",
              cursor: submitting ? "wait" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.6rem",
              transition: "background 0.18s, transform 0.1s",
              borderRadius: 0,
            }}
            onMouseEnter={(e) => { if (!submitting) e.currentTarget.style.background = "#e2ddd5"; }}
            onMouseLeave={(e) => { if (!submitting) e.currentTarget.style.background = "#f0ece3"; }}
            onMouseDown={(e) => { e.currentTarget.style.transform = "scale(0.99)"; }}
            onMouseUp={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
          >
            {submitting ? (
              <>
                <div style={{
                  width: 14,
                  height: 14,
                  border: "2px solid #16181c",
                  borderTopColor: "transparent",
                  borderRadius: "50%",
                  animation: "al-spin 0.65s linear infinite",
                }} />
                SIGNING IN...
              </>
            ) : (
              <>
                SIGN IN
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="2" y1="6" x2="10" y2="6" />
                  <polyline points="7,3 10,6 7,9" />
                </svg>
              </>
            )}
          </button>
        </form>

        {/* ── DIVIDER ── */}
        <div style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "1.75rem 0 1.25rem" }} />

        {/* ── BACK LINK ── */}
        <div style={{ textAlign: "center" }}>
          <button
            onClick={() => onNavigate("home")}
            style={{
              background: "none",
              border: "none",
              fontFamily: "'Space Mono',monospace",
              fontSize: "0.46rem",
              letterSpacing: "0.14em",
              color: "rgba(240,236,227,0.22)",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.45rem",
              padding: 0,
              transition: "color 0.15s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = "rgba(240,236,227,0.5)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(240,236,227,0.22)"; }}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.8">
              <polyline points="7,1 3,5 7,9" />
            </svg>
            BACK TO WEBSITE
          </button>
        </div>

        {/* bottom rule accent */}
        <div style={{ position: "absolute", bottom: 0, left: "2.5rem", right: "2.5rem", height: 1, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)" }} />
      </div>

      {/* ── FOOTER NOTE ── */}
      <p style={{
        position: "relative",
        zIndex: 1,
        fontFamily: "'Space Mono',monospace",
        fontSize: "0.44rem",
        letterSpacing: "0.12em",
        color: "rgba(255,255,255,0.14)",
        marginTop: "1.75rem",
        textAlign: "center",
        lineHeight: 1.8,
      }}>
        PERFECT SHOTS PHOTOBOOTH PH · ADMIN PORTAL<br />
        UNAUTHORIZED ACCESS IS STRICTLY PROHIBITED
      </p>

      <style>{`
        input::placeholder { color: rgba(240,236,227,0.2); }
        input { border-radius: 0 !important; -webkit-appearance: none; appearance: none; }
        @keyframes al-fadein { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes al-spin   { to { transform: rotate(360deg); } }
        @keyframes al-shake  {
          0%,100% { transform: translateX(0); }
          20%     { transform: translateX(-5px); }
          40%     { transform: translateX(5px); }
          60%     { transform: translateX(-3px); }
          80%     { transform: translateX(3px); }
        }
      `}</style>
    </div>
  );
}
