<div align="center">

<img src="public/favicon.svg" alt="" width="72" />

# TVora

**Le guide TV pour savoir quoi regarder, maintenant et ce soir.**

Les vrais programmes de plus de 350 chaînes francophones, dans une interface pensée pour l'ordinateur, la tablette et le téléphone.

![React](https://img.shields.io/badge/React-19-8B7CFF?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-8B7CFF?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-8B7CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-8B7CFF?logo=tailwindcss&logoColor=white)

[Fonctionnalités](#fonctionnalités) • [Démarrage](#démarrage-rapide) • [Architecture](#architecture) • [Données](#données) • [Déploiement](#déploiement)

</div>

![La grille du guide TV pendant la soirée, chaîne par chaîne](docs/guide-tv.jpg)

## Fonctionnalités

| Page | Ce qu'elle permet |
| --- | --- |
| **Accueil** | Voir une soirée composée d'une chaîne à l'autre, les programmes en cours, la sélection du soir, les temps forts de la semaine et ce qui commence bientôt |
| **Guide TV** | Parcourir la grille par horaire, journée, famille de chaînes et catégorie |
| **Ce soir** | Comparer les première et deuxième parties de soirée, chaîne par chaîne |
| **Films & Séries** | Trouver la prochaine diffusion d'un titre, avec filtres par genre et tri |
| **Favoris** | Retrouver ses programmes, classés par prochaine diffusion |
| **Profil** | Choisir ses chaînes pour personnaliser l'accueil |

La recherche s'ouvre partout avec <kbd>Ctrl</kbd> + <kbd>K</kbd>. Elle couvre les titres, les genres et les chaînes, sans tenir compte des accents.

Les favoris et les réglages restent dans le navigateur. Aucun compte n'est nécessaire.

## Démarrage rapide

Prérequis : [Node.js](https://nodejs.org/) 22.22 ou plus récent.

```bash
git clone https://github.com/LaFicelleCmoi/ProgTV.git
cd ProgTV
npm install
npm run dev
```

L'application est disponible sur <http://localhost:5173>. Le premier lancement télécharge les programmes, soit environ 12 Mo.

### Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Lance le serveur de développement |
| `npm run build` | Vérifie les types et construit la version de production dans `dist` |
| `npm run preview` | Sert localement la version de production |
| `npm run lint` | Analyse le code avec Oxlint |
| `npm run programmes` | Force la mise à jour des programmes |

`dev` et `build` actualisent les programmes quand ils ont plus de 12 heures.

## Architecture

```mermaid
flowchart LR
  A[Flux XML TV Fr] --> B[scripts/update-programs.ts]
  R[scripts/channels.json] --> B
  B --> C[public/programmes<br/>un fichier par jour et par famille]
  C --> D[guideStore<br/>chargement à la demande]
  D --> E[GuideIndex<br/>recherche par chaîne et horaire]
  E --> F[Pages React]
```

```text
api/                Redéploiement quotidien
scripts/            Import, nettoyage et classement des programmes
src/
  components/
    guide/          Grille horaire et liste mobile
    home/           Sections de l'accueil
    layout/         Structure des pages, erreurs et chargement
    navigation/     Barre supérieure et onglets mobiles
    programs/       Cartes, lignes et fiche programme
    reactbits/      Composants ReactBits adaptés au projet
    search/         Recherche
    ui/             Éléments réutilisables
  context/          Accès au guide et aux actions sur les favoris
  data/             Libellés
  hooks/            Favoris, préférences, heure courante, journée affichée
  pages/            Une page par route
  services/         Chargement, index, recherche et recommandations
  types/            Modèles TypeScript
  utils/            Dates, textes et images
```

### Choix techniques

- **Chargement à la demande.** Le navigateur ne reçoit que les journées et les familles de chaînes affichées.
- **Grille virtualisée.** Seules les lignes visibles sont rendues, même avec toutes les chaînes.
- **Mobile repensé.** La grille devient une liste par horaire au lieu d'être réduite.
- **Accessibilité.** La grille se parcourt aux flèches du clavier et les animations respectent la préférence de réduction des mouvements.
- **Stockage validé.** Les données locales sont versionnées et contrôlées à la lecture.

## Données

Les programmes proviennent de [XML TV Fr](https://xmltvfr.fr/), un flux public mis à jour chaque jour. L'import :

1. télécharge et décompresse le flux ;
2. associe chaque chaîne à la liste de référence `scripts/channels.json` ;
3. écarte les chaînes et programmes pour adultes, ainsi que les plages vides ;
4. déduit la catégorie de chaque programme et corrige les chevauchements ;
5. remplace les images de faible définition par une meilleure photo du même programme, quand le flux en contient une ;
6. écrit des fichiers JSON compacts dans `public/programmes`, un dossier exclu de Git.

Certaines chaînes ne communiquent pas leurs horaires au flux. Le guide l'indique clairement.

### Changer de fournisseur

L'interface dépend uniquement du format décrit dans `src/services/feedFormat.ts`. Pour utiliser une autre source, il suffit de produire les mêmes fichiers.

## Déploiement

`npm run build` génère un site statique dans `dist`. L'hébergeur doit :

- renvoyer `index.html` pour les routes de l'application, comme `/guide` ;
- relancer la construction chaque jour pour garder des programmes à jour.

### Mise à jour automatique sur Vercel

Chaque matin vers 5 h 30, heure de Paris, une tâche planifiée appelle `api/redeploy.ts`. Cette fonction privée relance le déploiement, qui télécharge les nouveaux programmes. Si le flux est indisponible, la construction échoue et la version précédente reste en ligne.

Pour l'activer sur un autre projet Vercel, créez un *deploy hook* sur la branche `main`, puis enregistrez son adresse dans la variable secrète `DEPLOY_HOOK_URL`.

## Limites connues

- Les catégories sont déduites du flux : un programme peut être mal classé.
- Les horaires s'affichent dans le fuseau de l'appareil.
- La mention « EN DIRECT » signale un programme en cours de diffusion, pas nécessairement filmé en direct.

## Crédits et droits

- Programmes : [XML TV Fr](https://xmltvfr.fr/)
- Composants animés : [React Bits](https://reactbits.dev/), sous [licence MIT avec Commons Clause](src/components/reactbits/LICENSE.md)
- Icônes : [Lucide](https://lucide.dev/)
- Police : [Mona Sans](https://github.com/github/mona-sans)

Les noms de chaînes, les textes et les images des programmes appartiennent à leurs ayants droit. TVora n'est affilié à aucune chaîne. Vérifiez les droits d'utilisation des données et des images avant toute exploitation commerciale.

Aucune licence n'est accordée pour le code de TVora à ce jour.
