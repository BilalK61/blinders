-- Phase 1 website: four main service categories with their own page, in
-- Dutch and English. Run after 20261207000000_dienst_paginas.sql. Safe to run once.
--
-- * Adds English fields, benefits ("voordelen") and SEO fields to diensten.
-- * Adds the four categories (Schoonmaak, Hogedrukreiniging, Specialistische
--   reiniging, Vloeronderhoud) and hides the old services. The old rows are
--   kept (not deleted); the website redirects their old URLs to the category
--   they belong to. Delete them in /admin once the new pages are approved.

alter table public.diensten
  add column slug_en text unique check (slug_en ~ '^[a-z0-9-]{1,60}$'),
  add column titel_en text check (char_length(titel_en) <= 100),
  add column tekst_en text check (char_length(tekst_en) <= 2000),
  add column beschrijving_en text check (char_length(beschrijving_en) <= 5000),
  add column onderdelen_en text[] not null default '{}' check (cardinality(onderdelen_en) <= 12),
  add column voordelen text[] not null default '{}' check (cardinality(voordelen) <= 8),
  add column voordelen_en text[] not null default '{}' check (cardinality(voordelen_en) <= 8),
  add column foto_alt_en text check (char_length(foto_alt_en) <= 300),
  add column seo_titel text check (char_length(seo_titel) <= 70),
  add column seo_titel_en text check (char_length(seo_titel_en) <= 70),
  add column seo_omschrijving text check (char_length(seo_omschrijving) <= 160),
  add column seo_omschrijving_en text check (char_length(seo_omschrijving_en) <= 160);

comment on column public.diensten.onderdelen is 'Werkzaamheden (lijst op de dienstpagina).';
comment on column public.diensten.voordelen is 'Voordelen (lijst op de dienstpagina).';

update public.diensten set zichtbaar = false
  where id in ('algemene-schoonmaak', 'glasbewassing', 'bouw-en-opleveringsschoonmaak', 'gevel-en-hogedrukreiniging');

-- 'specialistische-reiniging' already exists: it becomes the category.
insert into public.diensten (
  id, slug_en, volgorde, zichtbaar, foto_url,
  titel, titel_en, tekst, tekst_en, foto_alt, foto_alt_en,
  onderdelen, onderdelen_en, voordelen, voordelen_en
) values
(
  'schoonmaak', 'cleaning', 1, true, '/photos/algemeen.jpg',
  'Schoonmaak', 'Cleaning',
  'Dagelijkse en periodieke schoonmaak van kantoren, bedrijfspanden en gemeenschappelijke ruimtes.',
  'Daily and periodic cleaning of offices, business premises and shared areas.',
  'Handen in handschoenen reinigen een bureau met spray en doek',
  'Gloved hands cleaning a desk with spray and a cloth',
  array['Kantoren en werkplekken', 'Sanitair en pantry''s', 'Entrees, gangen en trappenhuizen', 'Gemeenschappelijke ruimtes', 'Glasbewassing binnen en buiten'],
  array['Offices and workstations', 'Washrooms and pantries', 'Entrances, corridors and stairwells', 'Shared areas', 'Window cleaning inside and out'],
  array['Een schoonmaakschema dat past bij uw pand en werktijden', 'Ook ''s avonds of in het weekend mogelijk', 'Eén vast aanspreekpunt voor al het werk'],
  array['A cleaning schedule that fits your building and working hours', 'Evenings or weekends are possible too', 'One fixed point of contact for all the work']
),
(
  'hogedrukreiniging', 'high-pressure-cleaning', 2, true, '/photos/gevel.jpg',
  'Hogedrukreiniging', 'High-pressure cleaning',
  'Reiniging van gevels, bedrijfsterreinen, bestrating en andere buitenoppervlakken.',
  'Cleaning of facades, business sites, paving and other outdoor surfaces.',
  'Medewerker reinigt bestrating met een hogedruk-oppervlaktereiniger',
  'Worker cleaning paving with a high-pressure surface cleaner',
  array['Gevels', 'Bedrijfsterreinen en parkeerplaatsen', 'Bestrating en looproutes', 'Laad- en losplaatsen'],
  array['Facades', 'Business sites and car parks', 'Paving and walkways', 'Loading bays'],
  array['Werkwijze afgestemd op het materiaal', 'Geschikt voor grote oppervlakken', 'Te combineren met de vaste schoonmaak'],
  array['Method suited to the material', 'Suitable for large surfaces', 'Can be combined with regular cleaning']
),
(
  'vloeronderhoud', 'floor-maintenance', 4, true, '/photos/specialistisch.jpg',
  'Vloeronderhoud', 'Floor maintenance',
  'Machinaal reinigen en periodiek onderhoud van harde vloeren in bedrijfspanden.',
  'Machine cleaning and periodic maintenance of hard floors in business premises.',
  'Harde borstel op een betonvloer',
  'Stiff brush on a concrete floor',
  array['Machinaal schrobben', 'Periodiek vloeronderhoud', 'Betonvloeren, tegels en kunststofvloeren'],
  array['Machine scrubbing', 'Periodic floor maintenance', 'Concrete, tiled and vinyl floors'],
  array['Professionele machines en middelen', 'Onderhoud volgens een vast schema'],
  array['Professional machines and products', 'Maintenance on a fixed schedule']
)
on conflict (id) do nothing;

update public.diensten set
  slug_en = 'specialist-cleaning',
  volgorde = 3,
  zichtbaar = true,
  foto_url = '/photos/bouw.jpg',
  foto_alt = 'Ruimte tijdens een renovatie met bouwpuin en stempels',
  foto_alt_en = 'Room during a renovation with building debris and props',
  titel = 'Specialistische reiniging',
  titel_en = 'Specialist cleaning',
  tekst = 'Bouw- en opleveringsschoonmaak, industriële reiniging en dieptereiniging.',
  tekst_en = 'Construction and handover cleaning, industrial cleaning and deep cleaning.',
  onderdelen = array['Bouw- en opleveringsschoonmaak', 'Industriële reiniging', 'Dieptereiniging van hygiëneruimtes'],
  onderdelen_en = array['Construction and handover cleaning', 'Industrial cleaning', 'Deep cleaning of hygiene areas'],
  voordelen = array['Werk dat in één keer goed moet', 'Planning afgestemd op uw project'],
  voordelen_en = array['Work that has to be right in one go', 'Scheduling that fits your project']
where id = 'specialistische-reiniging';
