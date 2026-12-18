/**
 * AdminAuthGuard
 *
 * Wraps the /admin route subtree. On mount, polls GET /api/auth/me.
 * - authenticated: true  → renders children (Outlet)
 * - authenticated: false → redirects to /admin/login
 * - service unavailable  → renders a service-unavailable notice (not a login redirect)
 *
 * This is a soft client-side guard only. The server-side authorizeAdmin remains
 * the authoritative gate for all data access. A user who bypasses this redirect
 * will still receive 401/503 from every /api/admin/* endpoint.
 *
 * The guard does NOT extend the session idle timeout (uses updateLastSeen=false
 * semantics via the getSession() helper which calls GET /api/auth/me).
 */

import { useState, useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { Shield, Unplug } from "lucide-react";
import { getSession } from "../../lib/content-api";
import "../admin.css";

type GuardState = "loading" | "authenticated" | "unauthenticated" | "unavailable";

export default function AdminAuthGuard() {
  const [state, setState] = useState<GuardState>("loading");

  useEffect(() => {
    const expired=()=>setState('unauthenticated');
    window.addEventListener('blueoak:session-expired',expired);
    getSession().then((s) => {
      if (s.serviceUnavailable) { setState('unavailable'); }
      else if (s.authenticated) {
        setState("authenticated");
      } else {
        setState("unauthenticated");
      }
    });
    return ()=>window.removeEventListener('blueoak:session-expired',expired);
  }, []);

  if (state === "loading") {
    return (
      <div
        className="admin-shell"
        style={{ minHeight: "100vh", alignItems: "center", justifyContent: "center" }}
        role="status"
        aria-label="Checking administrator session"
      >
        <div className="admin-loading" />
        <span className="sr-only">Checking administrator session…</span>
      </div>
    );
  }

  if (state === "unauthenticated") {
    return <Navigate to="/admin/login" replace />;
  }

  if (state === "unavailable") {
    return (
      <div
        className="admin-shell"
        style={{ minHeight: "100vh", alignItems: "center", justifyContent: "center" }}
      >
        <div className="admin-panel" style={{ maxWidth: 480, margin: "auto", textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
            <Unplug size={32} aria-hidden="true" />
          </div>
          <h2 style={{ marginBottom: 8 }}>Authentication service unavailable</h2>
          <p className="admin-muted" style={{ marginBottom: 16 }}>
            The authentication service could not be reached. This is different from being
            signed out — your session may still be valid. Reload the page to try again.
          </p>
          <button
            className="admin-button admin-button-outline"
            onClick={() => window.location.reload()}
          >
            Reload
          </button>
        </div>
      </div>
    );
  }

  return <Outlet />;
}

export function AdminBrandHeader() {
  return (
    <div className="admin-brand">
      <Shield size={28} aria-hidden="true" />
      <div>
        <strong>Blue Oak</strong>
        <small>Content administration</small>
      </div>
    </div>
  );
}
