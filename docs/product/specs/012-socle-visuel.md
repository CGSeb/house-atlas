# 012 · Socle visuel et en-tête commun

Statut : fait
Dépend de : rien
Vérifiée : 2026-11-20
Maquette : `docs/product/maquettes/` (toutes les pages), direction dans `docs/product/design.md`

## Objectif utilisateur

Sur toutes les pages, je reconnais le même site : même en-tête, mêmes couleurs, mêmes façons de montrer un chiffre, une alerte ou une source. Je ne vois plus d'informations techniques qui ne me concernent pas.

## Critères d'acceptation

- [x] Les tokens de `design.md` (fond de page teinté, surface surélevée, surface en creux, texte, texte secondaire, bordure, accent, alerte) remplacent ceux de `globals.css`, en clair et en sombre. Les couleurs des étiquettes DPE restent celles de `src/lib/energy-labels.ts`.
- [x] L'en-tête de chaque page montre la marque « House Atlas » (lien vers `/`), le champ « Rechercher une adresse » de la spec 001 et un lien « Carte ». Sur téléphone (moins de 720 px de large), l'en-tête garde la marque, « Carte » et un bouton loupe « Rechercher une adresse » qui ouvre la recherche en plein écran ; Échap ou « Fermer » la referme et rend le focus à la loupe. Sur la carte, choisir une suggestion garde le comportement de la spec 001 ; sur toute autre page, elle ouvre la fiche de l'adresse.
- [x] L'état de l'API sort de l'en-tête. Quand l'API ne répond pas ou que sa base est injoignable, un bandeau « Le service est momentanément indisponible : certaines informations peuvent manquer. » s'affiche sous l'en-tête, annoncé aux lecteurs d'écran. Quand elle répond, rien ne s'affiche.
- [x] `src/components` offre les composants de `design.md`, chacun avec sa story et sans erreur axe : Tuile de chiffre clé (libellé, valeur, unité, contexte), Carte de fait (icône, libellé, valeur, détail), Alerte (icône, texte, lien), Section (titre, chapeau, contenu, source repliée), Source repliée (une ligne « Source : … · <date> » qui se déplie en entier au clic ou au clavier), Bouton (principal, secondaire, discret).
- [x] Les icônes viennent d'une seule bibliothèque (Lucide), sont décoratives (`aria-hidden`) et ne portent jamais seules une information.
- [x] Les actions sont des boutons et les navigations des liens : « Fermer » devient un bouton dans les panneaux existants.

## Données

Aucune donnée nouvelle. La police reste Geist ; l'échelle de tailles est celle de `design.md` (32, 20, 16, 14, 12 ; 28 pour les chiffres clés, en chiffres tabulaires).

## Preuve attendue

Les stories de chaque composant, en clair et en sombre, passent `expect-accessible`. Une recette `verify` qui montre l'en-tête sur la carte et sur une fiche, en desktop et en `--viewport 390x844`, et le bandeau quand l'API est arrêtée (`verify stop --service api`). La fiche `api-status` est mise à jour : le texte « API ok · PostGIS » n'est plus visible. Le contrôle « prêt » de `verify launch`, qui attend « API ok » sur la page d'accueil, interroge désormais `/health` de l'API et vérifie que le front répond sans bandeau.

## Hors périmètre

La mise en page des pages elles-mêmes (specs 013 à 017). Un sélecteur de thème clair / sombre : le site suit le réglage du système.
