import type { Metadata } from "next";
import { ContactForm } from "@/components/admin/ContactForm";
import { requireAdmin } from "@/lib/admin";
import { toContact, type InstellingenRow } from "@/lib/content";
import { defaultContact } from "@/lib/site";

export const metadata: Metadata = { title: "Contactgegevens" };

export default async function ContactPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("instellingen")
    .select("telefoon, email, adres, werkgebied, kvk, bereikbaar")
    .eq("id", 1)
    .maybeSingle();

  return (
    <>
      <h1 className="font-display text-3xl font-bold tracking-tight">Contactgegevens</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Deze gegevens staan in de balk bovenaan, bij Contact en in de footer. Laat een veld leeg om het als nog
        niet ingevuld te markeren.
      </p>
      <ContactForm contact={data ? toContact(data as InstellingenRow) : defaultContact} />
    </>
  );
}
