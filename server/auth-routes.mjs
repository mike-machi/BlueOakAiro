/**
 * Auth route handler factory.
 *
 * createAuthRoutes({ authService }) returns an async handler:
 *   (req, res, pathname) => Promise<boolean>
 *
 * Returns true if the request was handled (regardless of status), false otherwise.
 * Mount this BEFORE createContentApi in both server.mjs and vite.config.ts.
 *
 * Routes:
 *   POST /api/auth/login   — issue session
 *   POST /api/auth/logout  — invalidate session
 *   GET  /api/auth/me      — session status (does not extend idle timeout)
 *
 * CSRF, throttling, and body-size enforcement are handled by auth-service.mjs.
 * This module only dispatches and serializes responses.
 *
 * Error code contract (for UI distinction):
 *   AUTH_UNAVAILABLE      — 503: DB or service outage; retry later
 *   AUTH_NOT_CONFIGURED   — 503: ADMIN_AUTH_MODE != password (from content-api)
 *   INVALID_CREDENTIALS   — 401: wrong email/password
 *   ACCOUNT_LOCKED        — 429: per-account DB cooldown
 *   RATE_LIMITED          — 429: per-IP in-process throttle
 *   CSRF_REQUIRED         — 403: missing X-Requested-With
 *   ORIGIN_FORBIDDEN      — 403: bad Origin or cross-site Fetch Metadata
 *   JSON_REQUIRED         — 415: wrong Content-Type
 *   UNAUTHENTICATED       — 401: no valid session (from content-api on /api/admin/*)
 */

const AUTH_PATHS = new Set(['/api/auth/login', '/api/auth/logout', '/api/auth/me', '/api/auth/accounts', '/api/auth/complete-setup', '/api/auth/change-password']);

function send(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(JSON.stringify(payload));
}

/**
 * @param {object} opts
 * @param {object} opts.authService  — result of createAuthService(...)
 * @param {object} [opts.logger]     — logger with .error (default: console)
 */
export function createAuthRoutes({ authService, logger = console }) {
  return async function handleAuthRoute(req, res, pathname) {
    if (!AUTH_PATHS.has(pathname)) return false;

    try {
      if (!authService) {
        send(res, 503, { error: { code: 'AUTH_NOT_CONFIGURED', message: 'Administrator sign-in is not configured.' } });
        return true;
      }
      if (['/api/auth/accounts','/api/auth/complete-setup','/api/auth/change-password'].includes(pathname)) {
        const read = pathname === '/api/auth/accounts' && req.method === 'GET';
        if (!read && req.method !== 'POST') { send(res,405,{error:{code:'METHOD_NOT_ALLOWED',message:'Use POST.'}});return true; }
        const result = await authService.accountRequest(req,pathname);
        if (result.cookie) { res.setHeader('Set-Cookie',result.cookie);delete result.cookie; }
        send(res,200,result);return true;
      }
      // POST /api/auth/login
      if (pathname === '/api/auth/login') {
        if (req.method !== 'POST') {
          send(res, 405, { error: { code: 'METHOD_NOT_ALLOWED', message: 'Use POST.' } });
          return true;
        }
        const result = await authService.login(req);
        res.setHeader('Set-Cookie', result.cookie);
        send(res, 200, { ok: true });
        return true;
      }

      // POST /api/auth/logout
      if (pathname === '/api/auth/logout') {
        if (req.method !== 'POST') {
          send(res, 405, { error: { code: 'METHOD_NOT_ALLOWED', message: 'Use POST.' } });
          return true;
        }
        const result = await authService.logout(req);
        res.setHeader('Set-Cookie', result.cookie);
        send(res, 200, { ok: true });
        return true;
      }

      // GET /api/auth/me
      if (pathname === '/api/auth/me') {
        if (req.method !== 'GET') {
          send(res, 405, { error: { code: 'METHOD_NOT_ALLOWED', message: 'Use GET.' } });
          return true;
        }
        const session = await authService.getSession(req, { updateLastSeen: false });
        if (session.serviceUnavailable) {
          send(res, 503, { error: { code: 'AUTH_UNAVAILABLE', message: 'Authentication service is temporarily unavailable.' } });
          return true;
        }
        if (session.authenticated) {
          send(res, 200, { authenticated: true, email: session.email, user: session.user });
        } else {
          send(res, 200, { authenticated: false });
        }
        return true;
      }
    } catch (error) {
      if (res.destroyed || res.headersSent) return true;
      if (error && typeof error.status === 'number' && error.code) {
        // Known AuthError from auth-service.
        send(res, error.status, { error: { code: error.code, message: error.message } });
        return true;
      }
      // Unknown error: log sanitized, return 503.
      logger.error('Auth route error:', String(error?.code || error?.name || 'Error').replace(/[^A-Z0-9_]/gi, '').slice(0, 60));
      send(res, 503, { error: { code: 'AUTH_UNAVAILABLE', message: 'Authentication service is temporarily unavailable.' } });
      return true;
    }

    return false;
  };
}
