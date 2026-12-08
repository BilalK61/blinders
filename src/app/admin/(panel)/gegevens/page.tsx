import type { Metadata } from "next";
import { ContactForm } from "@/components/admin/ContactForm";
import { PageHeader } from "@/components/admin/PageHeader";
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
      <PageHeader
        title="Contactgegevens"
        description="Deze gegevens staan in de balk bovenaan, bij Contact, in de footer en in de e-mails. Laat een veld leeg als het nog niet bekend is."
      />
      <ContactForm contact={data ? toContact(data as InstellingenRow) : defaultContact} />
    </>
  );
}
