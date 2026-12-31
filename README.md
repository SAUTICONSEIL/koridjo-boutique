# Koridjo Boutique

## Lancer en local

    cd ~/Downloads && unzip -o koridjo_boutique.zip && cd koridjo-boutique && open http://localhost:5173 && python3 -m http.server 5173

Boutique : http://localhost:5173
Espace de gestion : http://localhost:5173/gestion.html

## Où changer quoi

| Fichier | Contenu |
| --- | --- |
| js/donnees.js | Produits, rayons, tarifs de livraison, téléphones, moyens de paiement |
| js/magasin.js | Lecture et écriture des données, calcul des prix et de la livraison |
| js/boutique.js | Pages de la boutique |
| js/gestion.js | Espace gérant |
| js/graphes.js | Graphiques |
| js/ticket.js | Tickets de caisse |
| js/serveur.js | Liaison avec Supabase |
| css/base.css | Couleurs et typographies |

## Données et paiements

Produits, tarifs, offres et commandes sont dans Supabase (projet Koridjo). js/serveur.js fait le lien, le dossier serveur garde la structure de départ. En local, le site utilise seulement le navigateur.

Dès qu'un moyen est ouvert dans l'onglet Paiement de l'espace gérant, les commandes sont réelles. js/ticket.js fabrique les tickets.

## Mettre en ligne sur Cloudflare Pages

Importer le dépôt, branche main, laisser la commande de build vide et mettre / comme dossier de sortie. _headers règle la sécurité et le cache, _redirects cache les fichiers internes.

## Mettre en ligne sur Vercel

Importer le dépôt, choisir « Other », laisser la commande de build vide. vercel.json règle la sécurité et le cache.
