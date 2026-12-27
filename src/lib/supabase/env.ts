export function getSupabaseEnvironment() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error("Supabase is not configured. Set the public URL and publishable key in .env.local.");
  }

  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const siteUrl = configuredSiteUrl || (process.env.NODE_ENV === "development" ? "http://localhost:3000" : undefined);
  let normalizedSiteUrl: string | undefined;

  if (siteUrl) {
    const parsedSiteUrl = new URL(siteUrl);
    if (parsedSiteUrl.protocol !== "http:" && parsedSiteUrl.protocol !== "https:") {
      throw new Error("NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.");
    }
    normalizedSiteUrl = parsedSiteUrl.origin;
  }

  return { url, publishableKey, siteUrl: normalizedSiteUrl };
}
