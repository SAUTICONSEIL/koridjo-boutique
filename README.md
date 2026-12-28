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
| css/base.css | Couleurs et typographies |

Le paiement est en mode essai (`PAIEMENT_ESSAI` dans js/donnees.js) : aucun argent n'est prélevé. Le paiement réel demande le compte marchand de la boutique et un petit serveur, car les clés secrètes ne doivent jamais être dans le site.

Les données sont gardées dans le navigateur. Pour la mise en ligne réelle, seul l'objet `Coffre` de js/magasin.js est à relier à une base partagée.
