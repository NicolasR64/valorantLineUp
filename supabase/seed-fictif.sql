-- =============================================================================
-- Fiches d'exemple de Corrode (fictives), facultatives.
-- À lancer dans SQL Editor APRÈS schema.sql, une seule fois (sinon doublons).
-- Elles sont attribuées au seul compte du projet (inscriptions désactivées).
-- =============================================================================
do $$
declare
  proprietaire uuid;
  fictif constant text := 'Exemple fictif, à remplacer par une vraie line-up.';
begin
  select id into proprietaire from auth.users order by created_at limit 1;
  if proprietaire is null then
    raise exception 'Aucun utilisateur : crée ton compte dans Authentication → Users avant de lancer ce script.';
  end if;

  insert into public.fiches (owner, agent, map, side, site, titre, utilitaires, video_url, notes) values
  (proprietaire, 'sova', 'corrode', 'attaque', 'A', 'Recon A main depuis le spawn',
   '[{"type":"recon","depart":{"x":0.6,"y":0.28},"arrivee":{"x":0.4,"y":0.19}}]',
   'https://youtu.be/AAAAAAAAAAA?t=42', fictif || ' Saut + clic gauche, 2 rebonds.'),
  (proprietaire, 'sova', 'corrode', 'attaque', 'B', 'Shock post-plant B par défaut',
   '[{"type":"shock","depart":{"x":0.62,"y":0.71},"arrivee":{"x":0.4,"y":0.76}}]',
   null, fictif || ' Charge complète, 1 rebond.'),
  (proprietaire, 'sova', 'corrode', 'defense', 'Mid', 'Recon mid au début du round',
   '[{"type":"recon","depart":{"x":0.12,"y":0.5},"arrivee":{"x":0.58,"y":0.5}}]',
   null, fictif || ' Sans charge, viser le haut de la porte.'),
  (proprietaire, 'cypher', 'corrode', 'defense', 'A', 'Setup A, trap à l’entrée principale',
   '[{"type":"trap","depart":{"x":0.44,"y":0.12},"arrivee":{"x":0.5,"y":0.12}},
     {"type":"trap","depart":{"x":0.5,"y":0.2},"arrivee":{"x":0.5,"y":0.27}},
     {"type":"cage","arrivee":{"x":0.4,"y":0.22}},
     {"type":"cam","arrivee":{"x":0.33,"y":0.25}}]',
   null, fictif),
  (proprietaire, 'cypher', 'corrode', 'defense', 'B', 'Setup B, traps croisés',
   '[{"type":"trap","depart":{"x":0.47,"y":0.7},"arrivee":{"x":0.47,"y":0.78}},
     {"type":"trap","depart":{"x":0.5,"y":0.8},"arrivee":{"x":0.56,"y":0.8}},
     {"type":"cage","arrivee":{"x":0.4,"y":0.74}}]',
   null, fictif),
  (proprietaire, 'cypher', 'corrode', 'defense', 'Mid', 'Caméra mid et trap de flanc',
   '[{"type":"cam","arrivee":{"x":0.52,"y":0.5}},
     {"type":"trap","depart":{"x":0.44,"y":0.47},"arrivee":{"x":0.44,"y":0.55}}]',
   null, fictif),
  (proprietaire, 'sage', 'corrode', 'defense', 'B', 'Mur B main pour ralentir le rush',
   '[{"type":"mur","depart":{"x":0.34,"y":0.7},"arrivee":{"x":0.46,"y":0.7}},
     {"type":"slow","arrivee":{"x":0.4,"y":0.62}}]',
   null, fictif),
  (proprietaire, 'sage', 'corrode', 'attaque', 'A', 'Slows pour tenir le post-plant A',
   '[{"type":"slow","arrivee":{"x":0.33,"y":0.1}},
     {"type":"slow","arrivee":{"x":0.38,"y":0.27}}]',
   null, fictif);
end;
$$;
