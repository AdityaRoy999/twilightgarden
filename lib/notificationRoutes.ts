import { partnerDestination } from './navigation';
/** Notification data is untrusted. Keep navigation inside this application. */
export function notificationPath(
  raw: unknown,
  fallback = "/dashboard",
  role?: string,
  origin = globalThis.location?.origin || "https://twilight-mocha.vercel.app",
) {
  if (role === 'partner' && !fallback.startsWith('/partner/')) fallback = partnerDestination(fallback);
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  try {
    const url = new URL(raw, origin);
    if (url.origin !== origin) return fallback;
    const path = url.hash ? url.hash.slice(1) : url.pathname + url.search;
    if (
      !path.startsWith("/") ||
      path.startsWith("//") ||
      /[\x00-\x1f\\]/.test(path)
    )
      return fallback;
    if (!role) return path;
    const local = path.replace(/^\/(partner|admin)(?=\/|$)/, "");
    if (role === 'partner') {
      const [base, query] = local.split(/\?(.*)/);
      if (['/profile','/logs'].includes(base)) return '/partner' + local;
      return partnerDestination(base) + (query ? '?' + query : '');
    }
    if (role === 'admin' && local === '/dashboard') return '/admin/users';
    const prefix = role === "admin" ? "/admin" : "";
    return /^\/(notes|games|dashboard|calendar|insights|wellness)(?:\/|$|\?)/.test(
      local,
    )
      ? prefix + local
      : path;
  } catch {
    return fallback;
  }
}
