-- Service pages (/diensten/<id>): Dutch URL ids, a list of sub-items and an
-- optional longer description per service. Run after 20261206010000_admin.sql.

alter table public.diensten
  add column onderdelen text[] not null default '{}' check (cardinality(onderdelen) <= 12),
  add column beschrijving text check (char_length(beschrijving) <= 5000);

-- The id is the URL: /diensten/glasbewassing etc.
update public.diensten set id = 'algemene-schoonmaak',
  onderdelen = array['Kantoren', 'Bedrijfspanden', 'Gemeenschappelijke ruimtes'] where id = 'algemeen';
update public.diensten set id = 'glasbewassing',
  onderdelen = array['Binnen en buiten', 'Gevelglas', 'Osmosesysteem'] where id = 'glas';
update public.diensten set id = 'bouw-en-opleveringsschoonmaak',
  onderdelen = array['Nieuwbouw', 'Renovatie', 'Bouwplaatsen'] where id = 'bouw';
update public.diensten set id = 'gevel-en-hogedrukreiniging',
  onderdelen = array['Gevels', 'Bedrijfsterreinen', 'Vloeren en bestrating'] where id = 'gevel';
update public.diensten set id = 'specialistische-reiniging',
  onderdelen = array['Vloeronderhoud', 'Industriële reiniging', 'Hygiëneruimtes'] where id = 'specialistisch';
