import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/**
 * Supabase client without a session, for public server code (the forms, the
 * site content). Acts as the `anon` role, so RLS limits it to reading the
 * site content and inserting requests. Returns null when the env vars are
 * missing, so the site still renders.
 */
export function supabaseServer() {
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/**
 * Supabase client with the signed-in admin's session from the cookies, for the
 * admin pages and actions. Acts as the `authenticated` role; RLS only allows
 * changes for users listed in `admins`.
 */
export async function supabaseWithSession() {
  // Read the cookies first: during the build this is where rendering stops,
  // so a build without the env vars doesn't fail here.
  const cookieStore = await cookies();
  if (!url || !key) throw new Error("Supabase env vars are missing");
  return createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies are read-only. The
          // proxy refreshes the session, so this can be ignored.
        }
      },
    },
  });
}
