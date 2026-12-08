/** AUTHENTICATION DECISION GATE
 * Replace this export ONLY after choosing and implementing a real identity/session service.
 * Required contract: async (req) => null | {id: string, permissions: string[]}.
 * The adapter must verify session signature/expiry/revocation and approved school-admin membership.
 * Cookies: Secure, HttpOnly, appropriate SameSite. No public registration, client-supplied actor,
 * X-User headers, shared API password, query-token or environment-only unlock.
 * Permissions: content:read, content:write, content:publish.
 * Leaving undefined keeps ALL private reads/writes locked with AUTH_NOT_CONFIGURED.
 */
export const authorizeAdmin = undefined;
