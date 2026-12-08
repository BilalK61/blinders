import { redirect } from "next/navigation";
import { connection } from "next/server";
import { supabaseWithSession } from "./supabase";

/**
 * Checks that the request comes from a signed-in admin and returns a Supabase
 * client with their session. Call it at the start of every admin page and
 * admin Server Action: the proxy only redirects, it doesn't protect data.
 */
export async function requireAdmin() {
  // Admin pages are per user and never prerendered. Without this, Next's
  // prerender check trips over the Date.now() calls inside Supabase auth.
  await connection();
  const supabase = await supabaseWithSession();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/admin/login");

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) redirect("/admin/login?fout=geen-toegang");

  return { supabase, user: { id: data.user.id, email: data.user.email ?? "" } };
}
