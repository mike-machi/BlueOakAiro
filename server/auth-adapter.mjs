/**
 * AUTHENTICATION DECISION GATE
 *
 * When ADMIN_AUTH_MODE=password, this module wires the temporary password-based
 * session system. In all other cases authorizeAdmin remains undefined, and
 * content-api.mjs returns 503 AUTH_NOT_CONFIGURED for all private routes.
 *
 * The exported authService is used by both auth-routes.mjs (login/logout/me handlers)
 * and content-api.mjs (via authorizeAdmin). Both are mounted in server.mjs and
 * vite.config.ts. The service owns a lazy pool; call authService.close() on shutdown.
 *
 * Required contract for authorizeAdmin:
 *   async (req) => null | { id: string, permissions: string[] }
 *
 * Authentication outages return null (→ 401 UNAUTHENTICATED from content-api).
 * The content-api wraps adapter exceptions in 503 CONTENT_UNAVAILABLE.
 *
 * Future: replace this with a Google OAuth adapter under a separately approved plan.
 * Do not weaken cookie security, bypass CSRF controls, or add environment-flag unlocks.
 */

import { createAuthService } from './auth-service.mjs';

const mode = process.env.ADMIN_AUTH_MODE;

export const authService = mode === 'password'
  ? createAuthService({ env: process.env })
  : null;

/**
 * authorizeAdmin satisfies the content-api.mjs inject contract.
 * undefined keeps ALL private reads/writes locked with AUTH_NOT_CONFIGURED.
 */
export const authorizeAdmin = authService
  ? (req) => authService.authorizeAdmin(req)
  : undefined;
