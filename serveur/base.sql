create table public.gerants (
  utilisateur uuid primary key references auth.users on delete cascade,
  ajoute timestamptz not null default now()
);

create table public.catalogue (
  genre text not null check (genre in ('produits', 'categories', 'zones', 'offres', 'paiements')),
  id text not null check (length(id) between 1 and 80),
  rang integer not null default 0,
  donnees jsonb not null check (jsonb_typeof(donnees) = 'object' and not (donnees ? 'cout')),
  maj timestamptz not null default now(),
  primary key (genre, id)
);

create table public.couts (
  produit text primary key,
  montant integer not null check (montant >= 0)
);

create table public.commandes (
  ref text primary key check (ref ~ '^KB[0-9]{10}$'),
  recue timestamptz not null default now(),
  telephone text not null,
  donnees jsonb not null,
  couts jsonb not null default '{}'
);
create index commandes_recue on public.commandes (recue desc);

create table public.reglages (
  cle text primary key,
  valeur jsonb not null
);
insert into public.reglages values ('paiement_essai', 'true');

create schema prive;
grant usage on schema prive to anon, authenticated;

create function prive.est_gerant() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.gerants where utilisateur = (select auth.uid())) $$;

alter table public.gerants enable row level security;
alter table public.catalogue enable row level security;
alter table public.couts enable row level security;
alter table public.commandes enable row level security;
alter table public.reglages enable row level security;

revoke all on public.gerants, public.catalogue, public.couts, public.commandes, public.reglages from anon, authenticated;
grant select on public.gerants to authenticated;
grant select on public.catalogue to anon, authenticated;
grant insert, update, delete on public.catalogue to authenticated;
grant select, insert, update, delete on public.couts to authenticated;
grant select, update, delete on public.commandes to authenticated;

create policy "un gerant voit sa ligne" on public.gerants for select to authenticated using (utilisateur = (select auth.uid()));
create policy "catalogue visible par tous" on public.catalogue for select to anon, authenticated using (
  (select prive.est_gerant())
  or (genre in ('categories', 'zones', 'paiements'))
  or (genre = 'produits' and donnees->>'etat' is distinct from 'masque')
  or (genre = 'offres' and (donnees->>'debut')::timestamptz <= now() + interval '10 minutes' and (donnees->>'fin')::timestamptz > now() and donnees->>'pause' is distinct from 'true')
);
create policy "le gerant ajoute au catalogue" on public.catalogue for insert to authenticated with check ((select prive.est_gerant()));
create policy "le gerant modifie le catalogue" on public.catalogue for update to authenticated using ((select prive.est_gerant())) with check ((select prive.est_gerant()));
create policy "le gerant retire du catalogue" on public.catalogue for delete to authenticated using ((select prive.est_gerant()));
create policy "couts reserves au gerant" on public.couts for all to authenticated using ((select prive.est_gerant())) with check ((select prive.est_gerant()));
create policy "le gerant voit les commandes" on public.commandes for select to authenticated using ((select prive.est_gerant()));
create policy "le gerant modifie les commandes" on public.commandes for update to authenticated using ((select prive.est_gerant())) with check ((select prive.est_gerant()));
create policy "le gerant supprime les commandes" on public.commandes for delete to authenticated using ((select prive.est_gerant()));

CREATE OR REPLACE FUNCTION prive.commander(p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  c jsonb := p->'client';
  z jsonb;
  x jsonb;
  art jsonb;
  o jsonb;
  v jsonb;
  choix jsonb;
  lignes jsonb := '[]';
  couts jsonb := '{}';
  besoins jsonb := '{}';
  essai boolean := coalesce((select valeur = 'true' from public.reglages where cle = 'paiement_essai'), true);
  direct boolean := exists (select 1 from public.catalogue where genre = 'paiements' and donnees->>'actif' = 'true');
  preuve text := upper(regexp_replace(coalesce(p->>'reference', ''), '\s', '', 'g'));
  tel text := regexp_replace(coalesce(c->>'telephone', ''), '\D', '', 'g');
  rf text := p->>'ref';
  moyen text := coalesce(p->>'moyen', '');
  q integer;
  unites integer;
  base numeric;
  prix numeric;
  reduit numeric;
  offre record;
  offre_id text;
  detail text;
  combinaison text;
  cle_stock text;
  suivi text;
  payeur text := trim(coalesce(nullif(trim(p->>'payeur'), ''), c->>'telephone', ''));
  reste integer;
  cle text;
  poids numeric;
  kilos numeric := 0;
  poids_connu boolean := true;
  frais numeric;
  total numeric := 0;
  d jsonb;
  instant text := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  deja public.commandes;
begin
  if length(p::text) > 20000 or jsonb_typeof(p->'lignes') is distinct from 'array' or jsonb_array_length(p->'lignes') not between 1 and 40 then
    return jsonb_build_object('erreur', 'panier');
  end if;
  foreach cle in array array['prenom', 'nom', 'ville', 'quartier'] loop
    if length(trim(coalesce(c->>cle, ''))) not between 1 and 120 then return jsonb_build_object('erreur', 'coordonnees'); end if;
  end loop;
  if length(tel) not between 8 and 15 or length(coalesce(c->>'email', '')) > 160 or length(coalesce(c->>'indications', '')) > 1000 then
    return jsonb_build_object('erreur', 'coordonnees');
  end if;

  essai := essai and not direct;
  perform pg_advisory_xact_lock(hashtext('commande'));
  if rf ~ '^KB[0-9]{10}$' then
    select * into deja from public.commandes where ref = rf;
    if found then
      if deja.telephone = tel and deja.donnees->>'total' = p->>'attendu' then return deja.donnees; end if;
      rf := null;
    end if;
  else
    rf := null;
  end if;

  if (select count(*) from public.commandes where telephone = tel and recue > now() - interval '1 hour') >= 6
     or (select count(*) from public.commandes where recue > now() - interval '1 hour') >= 300 then
    return jsonb_build_object('erreur', 'trop');
  end if;

  select donnees into z from public.catalogue where genre = 'zones' and id = p->>'zone' and donnees->>'actif' is distinct from 'false';
  if z is null then return jsonb_build_object('erreur', 'zone'); end if;

  for x in select * from jsonb_array_elements(p->'lignes') loop
    if coalesce(x->>'q', '') !~ '^[1-9][0-9]{0,2}$' then return jsonb_build_object('erreur', 'panier'); end if;
    q := (x->>'q')::integer;
    choix := coalesce(x->'choix', '{}');
    select donnees into art from public.catalogue where genre = 'produits' and id = x->>'id' for update;
    if art is null or coalesce(art->>'etat', 'vente') <> 'vente' or jsonb_typeof(art->'prix') is distinct from 'number' then
      return jsonb_build_object('erreur', 'article', 'id', x->>'id');
    end if;
    base := (art->>'prix')::numeric;
    poids := (art->>'poids')::numeric;
    unites := 1;
    detail := null;
    combinaison := null;
    cle_stock := null;
    for o in select * from jsonb_array_elements(coalesce(nullif(art->'options', 'null'), '[]')) loop
      v := null;
      select e into v from jsonb_array_elements(o->'valeurs') e where e->>'v' = choix->>(o->>'nom') limit 1;
      if v is null then return jsonb_build_object('erreur', 'article', 'id', x->>'id'); end if;
      if coalesce((v->>'prix')::numeric, 0) > 0 then base := (v->>'prix')::numeric; end if;
      if coalesce((v->>'poids')::numeric, 0) > 0 then poids := (v->>'poids')::numeric; end if;
      unites := unites * greatest(1, coalesce((v->>'unites')::integer, 1));
      if not exists (select 1 from jsonb_array_elements(o->'valeurs') e where e->>'unites' is not null) then cle_stock := concat_ws('|', cle_stock, v->>'v'); end if;
      detail := concat_ws(', ', detail, v->>'v');
      combinaison := concat_ws('|', combinaison, v->>'v');
    end loop;
    if coalesce(nullif(art->'exclus', 'null'), '[]') ? coalesce(combinaison, '') then return jsonb_build_object('erreur', 'article', 'id', x->>'id'); end if;

    prix := least(base, coalesce(nullif((art->>'promo')::numeric, 0), base));
    offre_id := null;
    select id, (donnees->>'taux')::numeric as taux into offre from public.catalogue
      where genre = 'offres' and donnees->'produits' ? (x->>'id') and donnees->>'pause' is distinct from 'true'
      and (donnees->>'debut')::timestamptz <= now() and (donnees->>'fin')::timestamptz > now()
      order by (donnees->>'taux')::numeric desc limit 1;
    if found then
      reduit := greatest(5, floor(base * (100 - offre.taux) / 500 + 0.5) * 5);
      if reduit <= prix then prix := reduit; offre_id := offre.id; end if;
    end if;

    suivi := x->>'id';
    reste := case when jsonb_typeof(art->'stock') = 'number' then (art->>'stock')::integer end;
    if jsonb_typeof(art->'stocks') = 'object' then
      suivi := concat_ws('|', suivi, cle_stock);
      reste := coalesce((art->'stocks'->>coalesce(cle_stock, ''))::integer, 0);
    end if;
    besoins := jsonb_set(besoins, array[suivi], to_jsonb(coalesce((besoins->>suivi)::integer, 0) + q * unites));
    if reste < (besoins->>suivi)::integer then
      return jsonb_build_object('erreur', 'stock', 'id', x->>'id', 'reste', greatest(0, reste));
    end if;
    if poids is null then poids_connu := false; else kilos := kilos + poids * q; end if;
    total := total + prix * q;
    lignes := lignes || jsonb_strip_nulls(jsonb_build_object('id', x->>'id', 'nom', coalesce(art->>'court', art->>'nom'), 'detail', coalesce(detail, ''), 'prix', prix, 'q', q, 'u', unites, 'offre', offre_id));
    couts := couts || coalesce((select jsonb_build_object(k.produit, k.montant) from public.couts k where k.produit = x->>'id'), '{}');
  end loop;

  frais := case
    when jsonb_typeof(z->'prix') is distinct from 'number' then null
    when z->>'parKg' is distinct from 'true' then (z->>'prix')::numeric
    when not poids_connu then null
    else greatest(1, ceil(kilos - 0.000000001)) * (z->>'prix')::numeric end;
  total := total + coalesce(frais, 0);
  if total is distinct from (p->>'attendu')::numeric then return jsonb_build_object('erreur', 'prix'); end if;
  if frais is not null and moyen not in ('Wave', 'Orange Money', 'MTN Mobile Money', 'Moov Money', 'Carte bancaire') then return jsonb_build_object('erreur', 'moyen'); end if;
  if frais is not null and direct then
    if not exists (select 1 from public.catalogue where genre = 'paiements' and id = moyen and donnees->>'actif' = 'true') then return jsonb_build_object('erreur', 'moyen'); end if;
    if length(payeur) > 30 or length(regexp_replace(payeur, '\D', '', 'g')) not between 8 and 15 then return jsonb_build_object('erreur', 'payeur'); end if;
    if preuve <> '' and preuve !~ '^[A-Z0-9._-]{5,60}$' then return jsonb_build_object('erreur', 'reference'); end if;
    if preuve <> '' and exists (select 1 from public.commandes where donnees->>'reference' = preuve) then return jsonb_build_object('erreur', 'doublon'); end if;
  end if;

  while rf is null or exists (select 1 from public.commandes where ref = rf) loop
    rf := 'KB' || to_char(now() at time zone 'utc', 'YYMMDD') || lpad(floor(random() * 10000)::text, 4, '0');
  end loop;

  d := jsonb_build_object(
    'ref', rf, 'date', instant,
    'statut', case when frais is null then 'À confirmer' else 'Nouvelle' end,
    'reglement', case when frais is not null and essai then 'Payé' when frais is not null and direct then 'À vérifier' else 'En attente' end,
    'paiement', case when frais is null then 'À définir' else moyen end,
    'client', jsonb_build_object('prenom', trim(c->>'prenom'), 'nom', trim(c->>'nom'), 'telephone', trim(c->>'telephone'), 'email', trim(coalesce(c->>'email', '')), 'ville', trim(c->>'ville'), 'quartier', trim(c->>'quartier'), 'indications', trim(coalesce(c->>'indications', ''))),
    'zone', z->>'nom', 'pays', coalesce(z->>'pays', case when z->>'groupe' = 'Autres pays' then z->>'nom' else 'Côte d’Ivoire' end),
    'lignes', lignes, 'livraison', frais, 'total', total, 'essai', essai, 'reference', case when frais is not null and direct then nullif(preuve, '') end, 'payeur', case when frais is not null and direct then payeur end,
    'historique', jsonb_build_array(jsonb_build_array(instant, 'Nouvelle')) || case when frais is not null and essai then jsonb_build_array(jsonb_build_array(instant, 'Paiement simulé, ' || moyen)) when frais is not null and direct then jsonb_build_array(jsonb_build_array(instant, 'Paiement annoncé, ' || moyen)) else '[]'::jsonb end
  );
  insert into public.commandes (ref, telephone, donnees, couts) values (rf, tel, d, couts);
  return d;
end $function$;

create function prive.suivre(r text, t text) returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'ref', donnees->'ref', 'date', donnees->'date', 'statut', donnees->'statut', 'historique', donnees->'historique',
    'transporteur', donnees->'transporteur', 'numeroSuivi', donnees->'numeroSuivi',
    'lignes', donnees->'lignes', 'livraison', donnees->'livraison', 'total', donnees->'total', 'zone', donnees->'zone',
    'paiement', donnees->'paiement', 'reglement', donnees->'reglement', 'reference', donnees->'reference', 'essai', donnees->'essai',
    'client', jsonb_build_object('prenom', donnees->'client'->'prenom', 'nom', donnees->'client'->'nom')
  )
  from public.commandes
  where ref = upper(trim(r)) and length(regexp_replace(t, '\D', '', 'g')) >= 8 and right(telephone, 8) = right(regexp_replace(t, '\D', '', 'g'), 8)
$$;

create function public.commander(p jsonb) returns jsonb language sql security invoker set search_path = '' as $$ select prive.commander(p) $$;
create function public.suivre(r text, t text) returns jsonb language sql stable security invoker set search_path = '' as $$ select prive.suivre(r, t) $$;

revoke all on all functions in schema prive from public;
revoke all on function public.commander(jsonb), public.suivre(text, text) from public, anon, authenticated;
grant execute on function prive.est_gerant(), prive.commander(jsonb), prive.suivre(text, text) to anon, authenticated;
grant execute on function public.commander(jsonb), public.suivre(text, text) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('medias', 'medias', true, 52428800, array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime', 'video/webm']);
create policy "le gerant voit les medias" on storage.objects for select to authenticated using (bucket_id = 'medias' and (select prive.est_gerant()));
create policy "le gerant ajoute des medias" on storage.objects for insert to authenticated with check (bucket_id = 'medias' and (select prive.est_gerant()));
create policy "le gerant remplace des medias" on storage.objects for update to authenticated using (bucket_id = 'medias' and (select prive.est_gerant())) with check (bucket_id = 'medias' and (select prive.est_gerant()));
create policy "le gerant supprime des medias" on storage.objects for delete to authenticated using (bucket_id = 'medias' and (select prive.est_gerant()));
