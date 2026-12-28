import { resolveSiteBaseUrl } from "@/lib/site-url";

export function getSupabaseEnvironment() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error("Supabase is not configured. Set the public URL and publishable key in .env.local.");
  }

  // Validate an explicit site URL everywhere, but require it only for absolute
  // callbacks so ordinary Supabase requests remain independent of site routing.
  resolveSiteBaseUrl(process.env.NEXT_PUBLIC_SITE_URL, process.env.NODE_ENV, false);

  return { url, publishableKey };
}
