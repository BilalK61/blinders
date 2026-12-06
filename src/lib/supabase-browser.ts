"use client";

import { createBrowserClient } from "@supabase/ssr";

/** Supabase client in the admin's browser, used only to upload photos. */
export function supabaseBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
