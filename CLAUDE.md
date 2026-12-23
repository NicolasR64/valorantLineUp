# Line-ups Valorant

App Angular personnelle pour retrouver vite un line-up en pleine partie (Cypher, Sova, Sage ; filtres map et side). Utilisée surtout sur tablette, aussi sur PC.

## Design

Inspiration : [doc/design/inspiration-valorant-redesign.png](doc/design/inspiration-valorant-redesign.png). C'est une ambiance à suivre, pas une maquette à copier. Les textes y sont trop petits pour une tablette : on les veut plus grands et plus contrastés.

**Ambiance** : fond bleu nuit presque noir avec une grille fine et discrète, bordures fines, lueurs rouge Valorant (`#ff4655`) sur les blocs importants et les éléments actifs.

**Jetons** : tous définis dans `src/styles.scss` (`:root`). Toujours les réutiliser, ne pas recoder de couleur ou de lueur en dur.
- Fonds : `--bg`, `--surface`, `--surface-2`, `--border`, `--grille`. La barre de gauche utilise `--surface-laterale` et `--surface-ligne` (presque noirs, sans teinte bleue).
- Accent rouge Valorant : `--accent`, `--accent-rgb` (pour les transparences : `rgb(var(--accent-rgb) / 30%)`), `--accent-doux` (fond d'un élément actif), `--on-accent` (texte sombre posé sur du rouge plein).
- Textes : `--text`, `--text-muted`, `--danger`, `--succes`.
- Agents : `--sova-1/2`, `--cypher-1/2`, `--sage-1/2`, tirées des couleurs de leur tête.
- Polices : `--police-titre` (Anton), `--police-texte` (Aldrich), chargées depuis Google Fonts dans `src/index.html` et mises en cache par le service worker.
- Lueurs : `--lueur` (élément actif), `--lueur-forte`, `--halo-titre`.
- Formes : `--rayon`, `--cible` (48 px, zone tactile).

**Règles**
- Titres en Anton, blancs, en capitales, avec `--halo-titre`. Textes et menus en Aldrich.
- Élément actif : cadre `--accent` + `--lueur` + fond `--accent-doux`.
- Filtres en onglets : réutiliser `ChoixSegmente` (`src/app/shared/choix-segmente`).
- Zones tactiles d'au moins 44 px (`--cible`). Rien d'essentiel ne dépend du survol : un effet de survol doit aussi exister pour l'état actif ou rester décoratif (`@media (hover: hover)`).

**Détails décoratifs** (toujours `aria-hidden`, jamais d'information essentielle, jamais de clic bloqué)
- Fond commun : `app-decor` (`src/app/shared/decor`), monté une fois dans `app.ts` derrière tout le site. Il contient un grand V pâle, des petits carrés lumineux (quelques-uns scintillent, coupé si `prefers-reduced-motion`), des filets fins et des micro-textes presque illisibles dans les coins (le paragraphe du bas à droite est en pseudo-langage, sans sens), masqués quand l'écran est trop étroit pour ne pas toucher le contenu.
- Classes globales dans `src/styles.scss` :
  - `.coins` : équerres rouges aux 4 angles d'un bloc, via `::after` (ne pas l'utiliser sur un élément qui a déjà un `::after`) ;
  - `.surtitre` : micro-libellé technique au-dessus d'un titre ;
  - `.titre-filet` : titre prolongé d'un filet rouge.
- Cartes de map : index `01`, `02`… et sites en micro-étiquettes sur l'image. Minimap : étiquette « Minimap // <map> ». Menu de gauche : bandes aux couleurs des agents sous le titre.

**Structure des pages**
- Menu de gauche : seul endroit où l'on choisit l'agent. Une ligne par agent (tête + nom en Anton). Un dégradé aux couleurs de l'agent monte du bas au survol et reste affiché pour l'agent actif, avec le cadre rouge.
- Accueil : uniquement la grille des maps (miniature, nom en Anton, nombre de line-ups de l'agent). Ni agents ni side.
- Page map : onglets Attaque / Défense en haut, minimap en dessous, puis les cartes de line-ups.

**Images d'agents** : têtes dans `public/agents/<Nom>_icon.webp` (noms du wiki Valorant). Chemins et couleurs dans `src/app/core/presentation-agents.ts`. Si une tête manque, `imageParDefaut` affiche `agents/silhouette.svg`.
