const DEVELOPMENT_SITE_URL = "http://localhost:3000";

export function resolveSiteBaseUrl(
  configuredValue: string | undefined,
  environment: string,
  required = true,
): string | undefined {
  const value = configuredValue?.trim();
  if (!value) {
    if (environment === "development") return DEVELOPMENT_SITE_URL;
    if (required) throw new Error("NEXT_PUBLIC_SITE_URL must be configured outside development.");
    return undefined;
  }

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("NEXT_PUBLIC_SITE_URL must be a valid absolute URL.");
  }

  if (
    (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
    parsed.username ||
    parsed.password ||
    parsed.pathname !== "/" ||
    parsed.search ||
    parsed.hash
  ) {
    throw new Error("NEXT_PUBLIC_SITE_URL must contain only an HTTP(S) origin.");
  }

  const isLoopback = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1" || parsed.hostname === "[::1]";
  if (parsed.protocol === "http:" && (environment !== "development" || !isLoopback)) {
    throw new Error("HTTP site URLs are allowed only for local development.");
  }

  return parsed.origin;
}

export function getSiteBaseUrl(): string {
  const resolved = resolveSiteBaseUrl(process.env.NEXT_PUBLIC_SITE_URL, process.env.NODE_ENV);
  if (!resolved) throw new Error("NEXT_PUBLIC_SITE_URL is not configured.");
  return resolved;
}

export function getSiteUrl(path: string): string {
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
    throw new Error("Application URLs must use a same-site absolute path.");
  }
  const baseUrl = getSiteBaseUrl();
  const result = new URL(path, `${baseUrl}/`);
  if (result.origin !== baseUrl) throw new Error("Application URL must stay on the configured site origin.");
  return result.toString();
}
