-- Requests from the website forms (offerte + terugbelverzoek).
-- Visitors (anon role, publishable key) may only INSERT. Nobody can read rows
-- through the API; Blinders reads them in the Supabase dashboard (Table Editor).

create table public.aanvragen (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  soort      text not null check (soort in ('offerte', 'terugbellen')),
  bedrijf    text not null check (char_length(bedrijf) between 1 and 200),
  naam       text not null check (char_length(naam) between 1 and 200),
  email      text check (email is null or char_length(email) <= 320),
  telefoon   text check (telefoon is null or char_length(telefoon) <= 40),
  dienst     text not null check (char_length(dienst) <= 100),
  bericht    text check (bericht is null or char_length(bericht) <= 5000),
  -- An offerte needs an e-mail address, a terugbelverzoek a phone number.
  check (
    (soort = 'offerte' and email is not null)
    or (soort = 'terugbellen' and telefoon is not null)
  )
);

comment on table public.aanvragen is 'Offerte- en terugbelverzoeken van de website.';

alter table public.aanvragen enable row level security;

-- Only INSERT for anonymous visitors; no SELECT, UPDATE or DELETE.
grant insert on table public.aanvragen to anon;

create policy "Bezoekers kunnen een aanvraag indienen"
  on public.aanvragen
  for insert
  to anon
  with check (true);
