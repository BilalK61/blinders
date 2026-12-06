-- Admin panel: editable company details and services, admin users, photo
-- storage, and admin access to the requests from the forms.
-- Run after 20261206000000_aanvragen.sql. Safe to run once.

------------------------------------------------------------------ admins

-- Who may use /admin. A Supabase Auth user is only an admin when listed here.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
comment on table public.admins is 'Gebruikers die het beheerpaneel (/admin) mogen gebruiken.';
alter table public.admins enable row level security;
-- No policies: not readable or writable through the API. Managed in the dashboard.

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

------------------------------------------------------------ instellingen

-- Exactly one row with the company's contact details.
create table public.instellingen (
  id int primary key default 1 check (id = 1),
  telefoon text check (char_length(telefoon) <= 40),
  email text check (char_length(email) <= 320),
  adres text check (char_length(adres) <= 300),
  werkgebied text check (char_length(werkgebied) <= 200),
  kvk text check (char_length(kvk) <= 20),
  bereikbaar text check (char_length(bereikbaar) <= 200),
  bijgewerkt_op timestamptz not null default now()
);
comment on table public.instellingen is 'Contactgegevens op de website (één rij).';
alter table public.instellingen enable row level security;

grant select on table public.instellingen to anon, authenticated;
grant update on table public.instellingen to authenticated;

create policy "Iedereen kan de contactgegevens lezen"
  on public.instellingen for select to anon, authenticated using (true);
create policy "Beheerders kunnen de contactgegevens wijzigen"
  on public.instellingen for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

insert into public.instellingen (telefoon, email, adres, werkgebied, kvk, bereikbaar)
values ('+31 1 23456789', 'info@blinders.nl', null, 'Eindhoven', null, 'Vanaf 09.00 uur');

---------------------------------------------------------------- diensten

create table public.diensten (
  id text primary key check (id ~ '^[a-z0-9-]{1,60}$'),
  titel text not null check (char_length(titel) between 1 and 100),
  tekst text not null check (char_length(tekst) between 1 and 2000),
  foto_url text not null check (char_length(foto_url) <= 500),
  foto_alt text not null default '' check (char_length(foto_alt) <= 300),
  volgorde int not null default 0,
  zichtbaar boolean not null default true
);
comment on table public.diensten is 'Diensten op de website, in volgorde van "volgorde".';
alter table public.diensten enable row level security;

grant select on table public.diensten to anon, authenticated;
grant insert, update, delete on table public.diensten to authenticated;

create policy "Iedereen kan zichtbare diensten lezen"
  on public.diensten for select to anon using (zichtbaar);
create policy "Beheerders kunnen alle diensten lezen"
  on public.diensten for select to authenticated using (zichtbaar or (select public.is_admin()));
create policy "Beheerders kunnen diensten toevoegen"
  on public.diensten for insert to authenticated with check ((select public.is_admin()));
create policy "Beheerders kunnen diensten wijzigen"
  on public.diensten for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Beheerders kunnen diensten verwijderen"
  on public.diensten for delete to authenticated using ((select public.is_admin()));

insert into public.diensten (id, titel, tekst, foto_url, foto_alt, volgorde) values
  ('algemeen', 'Algemene schoonmaak',
   'Schoonmaak van kantoren, bedrijfspanden en gemeenschappelijke ruimtes.',
   '/photos/algemeen.jpg', 'Handen in handschoenen reinigen een bureau met spray en doek', 1),
  ('glas', 'Glasbewassing',
   'Professionele reiniging van binnen- en buitenramen en gevelglas, ook met osmosesysteem.',
   '/photos/glas.jpg', 'Glazenwasser reinigt een winkelruit met een wisser', 2),
  ('bouw', 'Bouw- en opleveringsschoonmaak',
   'Nieuwbouw, renovatieprojecten en bouwplaatsen schoon en klaar voor oplevering.',
   '/photos/bouw.jpg', 'Ruimte tijdens een renovatie met bouwpuin en stempels', 3),
  ('gevel', 'Gevel- en hogedrukreiniging',
   'Reiniging van gevels, bedrijfsterreinen en bestrating.',
   '/photos/gevel.jpg', 'Medewerker reinigt bestrating met een hogedruk-oppervlaktereiniger', 4),
  ('specialistisch', 'Specialistische reiniging',
   'Vloeronderhoud, industriële reiniging en dieptereiniging van hygiëneruimtes.',
   '/photos/specialistisch.jpg', 'Harde borstel op een betonvloer', 5);

--------------------------------------------------------------- aanvragen

alter table public.aanvragen add column afgehandeld boolean not null default false;

grant select, delete on table public.aanvragen to authenticated;
grant update (afgehandeld) on table public.aanvragen to authenticated;

create policy "Beheerders kunnen aanvragen lezen"
  on public.aanvragen for select to authenticated using ((select public.is_admin()));
create policy "Beheerders kunnen aanvragen afhandelen"
  on public.aanvragen for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Beheerders kunnen aanvragen verwijderen"
  on public.aanvragen for delete to authenticated using ((select public.is_admin()));

------------------------------------------------------------------- fotos

-- Public bucket for service photos uploaded in the admin panel (max 5 MB).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Beheerders kunnen foto's uploaden"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (select public.is_admin()));
create policy "Beheerders kunnen foto's vervangen"
  on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and (select public.is_admin()));
create policy "Beheerders kunnen foto's verwijderen"
  on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (select public.is_admin()));
