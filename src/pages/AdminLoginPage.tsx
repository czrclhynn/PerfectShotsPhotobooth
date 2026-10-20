import { useState } from "react";
import logo from "@/imports/image.png";
import { api, setCsrf, ApiError } from "@/lib/api";
import type { User } from "@/lib/types";
import { Button, Field, Notice } from "@/components/UI";
export default function AdminLoginPage({ onLogin }: { onLogin: (user: User) => void }) {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [visible, setVisible] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [fields, setFields] = useState<Record<string, string>>({});
  return (
    <main id="main-content" tabIndex={-1} className="ps-login">
      <a href="#/home" className="ps-login-back">
        ← Back to website
      </a>
      <div className="ps-login-brand">
        <img src={logo} alt="Perfect Shots Photobooth PH" />
        <span>THE PEOPLE BEHIND THE MEMORIES.</span>
      </div>
      <form
        className="ps-login-card"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          setBusy(true);
          setError("");
          setFields({});
          try {
            const result = await api<{ user: User; csrfToken: string }>("/auth/login", {
              method: "POST",
              body: JSON.stringify({ email, password }),
            });
            setCsrf(result.csrfToken);
            setPassword("");
            onLogin(result.user);
          } catch (err) {
            const e = err as ApiError;
            setError(e.message);
            setFields(e.fields);
          } finally {
            setBusy(false);
          }
        }}
      >
        <span className="ps-eyebrow">ADMIN ACCESS</span>
        <h1>WELCOME BACK.</h1>
        <p>Sign in to manage your Perfect Shots events.</p>
        <fieldset disabled={busy}>
          <Field
            label="Email address"
            type="email"
            required
            autoComplete="username"
            value={email}
            error={fields.email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Field
            label="Password"
            type={visible ? "text" : "password"}
            required
            autoComplete="current-password"
            value={password}
            error={fields.password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <label className="ps-check">
            <input
              type="checkbox"
              checked={visible}
              onChange={(e) => setVisible(e.target.checked)}
            />
            Show password
          </label>
        </fieldset>
        {error && <Notice message={error} />}
        <Button variant="primary" type="submit" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </Button>
        <p className="ps-muted">
          Need access or a password reset? Contact your system administrator.
        </p>
      </form>
    </main>
  );
}
