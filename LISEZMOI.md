# L'Arborée : recherche d'appartements

Tous les prix, surfaces, plans et disponibilités livrés ici sont des **exemples** (immeuble fictif).

## Mettre les données d'un vrai promoteur

1. Ouvrir `appartements.csv` dans Excel, une ligne par appartement, puis l'enregistrer en CSV (séparateur point-virgule).
2. Déposer les plans du promoteur dans `plans/` (JPG, PNG, SVG ou PDF) et écrire leur chemin dans la colonne `plan`.
3. Vider le texte `EXEMPLE` en haut de `recherche.js` pour retirer la mention « Exemple ».

| Colonne | Contenu |
|---|---|
| `lot` | Numéro affiché |
| `etage` | `1` à `11`, ou `PH` pour le penthouse |
| `gauche`, `droite` | Place sur la façade en %, de gauche (0) à droite (100). Vide : parts égales |
| `pieces` | Nombre de pièces |
| `surface`, `surface_exterieure` | En m² |
| `exterieur` | `Balcon`, `Terrasse`, ou vide |
| `prix` | En euros. Vide : « Prix sur demande » |
| `statut` | `Disponible`, `Réservé`, `Vendu`... Tout ce qui n'est pas disponible s'affiche en orange |
| `plan` | Chemin du fichier |

Les filtres (pièces, étages, extérieurs) se construisent seuls à partir du fichier. `node outils/plans.mjs` redessine les plans d'exemple.

La version d'avant la recherche est gardée sur la branche `version-avant-recherche`.
