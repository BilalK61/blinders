-- Quote form v2 (work address, m², date, frequency, notes, photos), the
-- visitor's language for the confirmation e-mail, and a WhatsApp number.
-- Run after 20261208000000_categorieen_meertalig.sql. Safe to run once.

--------------------------------------------------------------- aanvragen

alter table public.aanvragen
  add column werkadres  text check (werkadres is null or char_length(werkadres) <= 300),
  add column oppervlakte int check (oppervlakte is null or oppervlakte between 1 and 1000000),
  add column gewenste_datum date,
  add column frequentie text check (frequentie is null or char_length(frequentie) <= 60),
  add column opmerkingen text check (opmerkingen is null or char_length(opmerkingen) <= 2000),
  -- Paths in the private bucket "aanvraag-fotos", e.g. "<aanvraag id>/1.jpg".
  add column fotos text[] not null default '{}' check (cardinality(fotos) <= 6),
  add column taal text not null default 'nl' check (taal in ('nl', 'en'));

------------------------------------------------------------------- fotos

-- Private bucket for photos sent with a quote request (max 2 MB each; the
-- browser shrinks them first). Visitors may only upload, never read or list;
-- admins read them through short-lived signed URLs in /admin.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('aanvraag-fotos', 'aanvraag-fotos', false, 2097152, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Bezoekers kunnen foto's bij een aanvraag uploaden"
  on storage.objects for insert to anon
  with check (bucket_id = 'aanvraag-fotos');
create policy "Beheerders kunnen aanvraagfoto's bekijken"
  on storage.objects for select to authenticated
  using (bucket_id = 'aanvraag-fotos' and (select public.is_admin()));
create policy "Beheerders kunnen aanvraagfoto's verwijderen"
  on storage.objects for delete to authenticated
  using (bucket_id = 'aanvraag-fotos' and (select public.is_admin()));

------------------------------------------------------------ instellingen

-- WhatsApp Business number for the button on the site; empty hides the button.
alter table public.instellingen
  add column whatsapp text check (whatsapp is null or char_length(whatsapp) <= 40);
