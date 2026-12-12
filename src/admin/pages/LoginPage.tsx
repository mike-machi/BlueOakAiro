/**
 * Administrator login page.
 *
 * Rendered outside AdminShell (no sidebar, no PreviewProvider).
 * Uses admin.css variables directly for visual consistency with the shell.
 *
 * Cookie note: the session cookie is HttpOnly/Secure/SameSite=Strict/Path=/api.
 * In the embedded builder preview the iframe origin may differ from the API origin,
 * which can prevent the cookie from being sent. If login succeeds (200) but
 * subsequent /api/admin/* requests return 401, the cookie is being blocked by the
 * browser's third-party cookie policy. Test through the top-level HTTPS preview URL
 * (https://<appid>.preview.c37.airoapp.ai) where the page and API share the same origin.
 * Do not relax Secure or SameSite to work around an embedded-preview restriction.
 */

import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Shield } from "lucide-react";
import { Button } from "../../components/ui/button";
import { login, getSession } from "../../lib/content-api";
import "../admin.css";

type LoginState =
  | { phase: "idle" }
  | { phase: "submitting" }
  | { phase: "error"; code: string; message: string }
  | { phase: "redirecting" };

export default function LoginPage() {
  const navigate = useNavigate();
  const emailRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<LoginState>({ phase: "idle" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // If already authenticated, redirect immediately.
  useEffect(() => {
    getSession().then((s) => {
      if (s.authenticated) navigate("/admin", { replace: true });
    });
  }, [navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (state.phase === "submitting") return;
    setState({ phase: "submitting" });
    try {
      await login(email.trim(), password);
      setState({ phase: "redirecting" });
      navigate("/admin", { replace: true });
    } catch (err: unknown) {
      const code = (err as { code?: string }).code ?? "LOGIN_FAILED";
      const message = (err as { message?: string }).message ?? "Login failed.";
      setState({ phase: "error", code, message });
      // Refocus email on credential error so the user can correct it.
      if (code === "INVALID_CREDENTIALS") emailRef.current?.focus();
    }
  }

  const busy = state.phase === "submitting" || state.phase === "redirecting";

  return (
    <div className="admin-shell" style={{ minHeight: "100vh", alignItems: "center", justifyContent: "center" }}>
      <div className="admin-panel" style={{ width: "100%", maxWidth: 400, margin: "auto" }}>
        <div className="admin-brand" style={{ marginBottom: 24 }}>
          <Shield size={28} aria-hidden="true" />
          <div>
            <strong>Blue Oak</strong>
            <small>Content administration</small>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="admin-field" style={{ marginBottom: 16 }}>
            <label htmlFor="login-email" className="admin-label">
              Email address
            </label>
            <input
              ref={emailRef}
              id="login-email"
              type="email"
              autoComplete="username"
              className="admin-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={busy}
              required
              maxLength={254}
              aria-describedby={state.phase === "error" ? "login-error" : undefined}
            />
          </div>

          <div className="admin-field" style={{ marginBottom: 24 }}>
            <label htmlFor="login-password" className="admin-label">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              className="admin-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={busy}
              required
              maxLength={1024}
            />
          </div>

          {state.phase === "error" && (
            <div
              id="login-error"
              role="alert"
              className="admin-banner admin-banner--error"
              style={{ marginBottom: 16 }}
            >
              {state.code === "RATE_LIMITED" || state.code === "ACCOUNT_LOCKED"
                ? "Too many failed attempts. Please wait before trying again."
                : state.code === "AUTH_UNAVAILABLE"
                  ? "Authentication service is temporarily unavailable. Try again shortly."
                  : "Invalid credentials."}
            </div>
          )}

          <Button type="submit" disabled={busy} style={{ width: "100%" }}>
            {state.phase === "submitting" ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <p className="admin-help" style={{ marginTop: 16, textAlign: "center" }}>
          This portal is restricted to approved administrators.
        </p>

        {/* Cookie limitation notice — shown only in contexts where cookies may be blocked */}
        <p className="admin-help" style={{ marginTop: 8, textAlign: "center" }}>
          If sign-in succeeds but you are immediately redirected back here, open the
          site at its top-level HTTPS preview URL where page and API share the same origin.
          Do not disable cookie security to work around an embedded-preview restriction.
        </p>
      </div>
    </div>
  );
}
