# Budget Perso

Application web de **gestion de budget personnel** : suivre ses revenus et ses dépenses, les ranger par catégories, fixer des budgets mensuels et être alerté en cas de dépassement.

Projet fil rouge de la formation CDA (Concepteur Développeur d'Applications) ce dépôt contient le **frontend**.

## Fonctionnalités

- **Dashboard** : balance du mois (revenus, dépenses, évolution par rapport au mois précédent) et alertes de dépassement de budget.
- **Opérations** : ajout, modification et suppression des revenus et dépenses, avec recherche dans les libellés, filtres (type, catégorie, mois), tri et pagination.
- **Statistiques** : solde des 12 derniers mois (courbe et tableau) et les 5 catégories de dépenses les plus lourdes du mois.
- **Budgets** : un plafond mensuel par catégorie de dépenses, reconductible d'un mois sur l'autre, une jauge de consommation (vert, orange, rouge selon le pourcentage utilisé) et une alerte listant les budgets dépassés ou à surveiller.
- **Catégories** : 12 catégories créées à l'inscription, puis création, modification et suppression de catégories personnalisées (nom, icône, couleur) ; les opérations d'une catégorie supprimée sont réaffectées.
- **Compte** : inscription, connexion et demande de réinitialisation du mot de passe par e-mail.
- **Profil** : nom d'affichage ([paramètres intégrés à cet écran](docs/choix-profil-parametres.md)), export des données en JSON ([format](docs/export-donnees.md)) et suppression du compte.

## Stack technique

| Rôle | Outil |
|---|---|
| Build et serveur de dev | [Vite](https://vite.dev/guide/) |
| Interface | [React](https://react.dev/) |
| Langage | [TypeScript](https://www.typescriptlang.org/docs/) |
| Routage | [React Router](https://reactrouter.com/home) |
| Composants | [shadcn/ui](https://ui.shadcn.com/docs) (basé sur [Radix UI](https://www.radix-ui.com/primitives/docs/overview/introduction)) |
| Styles | [Tailwind CSS](https://tailwindcss.com/docs) |
| Icônes | [Lucide](https://lucide.dev/guide/packages/lucide-react) |
| Formulaires | [React Hook Form](https://react-hook-form.com/get-started) |
| Validation | [Zod](https://zod.dev/) |
| Graphiques | [Recharts](https://recharts.org/en-US/guide) |
| Données et authentification | API [Laravel](https://laravel.com/docs) (jetons Sanctum) |
| Gestionnaire de paquets | [pnpm](https://pnpm.io/motivation) |

## Installation

```bash
pnpm install
```

Démarrer d'abord l'API (`php artisan serve` dans le projet du back). Si elle n'est pas à `http://localhost:8000/api`, copier `.env.example` en `.env.local` et renseigner `VITE_API_URL`.

```bash
pnpm dev      # serveur de développement
pnpm build    # vérification TypeScript et build de production
pnpm lint     # analyse ESLint
pnpm format   # formatage Prettier (pnpm format:check pour vérifier seulement)
```

## Organisation du code

```
src/
  components/    # composants réutilisables (components/ui = shadcn)
  features/      # un dossier par domaine : operations, budgets, categories, dashboard, auth
  services/      # accès aux données : index.ts (point d'entrée), interfaces, laravel/ (actuel), firebase/ (ancien), memory/ (tests)
  types/         # types métier partagés
  hooks/  lib/   # hooks et utilitaires
```

Les montants sont manipulés en **centimes** (entiers) pour éviter les erreurs d'arrondi, et formatés en euros à l'affichage.

La suppression d'une **opération** est logique (`deletedAt`, EF-B02) : c'est un mouvement d'argent, dont on garde la trace. La suppression d'un **budget** est définitive : ce n'est qu'un plafond, recréable à tout moment, qu'aucune autre donnée ne référence.

## Avant la mise en ligne

Renseigner l'éditeur, le contact, l'hébergeur et la région de la base dans `src/lib/legal-info.ts` : les mentions légales et la politique de confidentialité les affichent « à compléter » tant qu'ils sont vides.

## Protection des données

[Registre des traitements](docs/rgpd/registre-des-traitements.md) et [procédure en cas de violation de données](docs/rgpd/violation-de-donnees.md) (RGPD, ENF-K01).

## De Firebase à Laravel

Le backend est l'**[API Laravel](https://laravel.com/docs)**, qui a remplacé **Firebase** (DC-001).

Ce passage n'a touché qu'une seule couche, car les composants n'importent jamais un backend : tout accès aux données passe par les interfaces de `src/services/`. Les écrans importent les services depuis un point d'entrée unique, `src/services/index.ts` (`import { budgetService } from "@/services"`) ; une règle ESLint interdit de le contourner. Ce fichier désigne les services de `src/services/laravel/`. En local, les e-mails de l'API sont écrits dans son journal (`MAIL_MAILER=log`).

Le code Firebase (`src/services/firebase/`) est conservé pour l'instant ; son retrait reste à faire.

Les erreurs d'authentification suivent le même principe : chaque implémentation les traduit en `AuthError`, avec des codes propres à l'application.

## Tests

Les tests unitaires et de formulaires utilisent [Vitest](https://vitest.dev/guide/) et [Testing Library](https://testing-library.com/docs/react-testing-library/intro/) ; la couverture doit rester d'au moins 60 %.

```bash
pnpm test           # tests unitaires et de formulaires
pnpm test:coverage  # avec le rapport de couverture
```

Les tests de bout en bout utilisent [Cypress](https://docs.cypress.io/). Ils s'exécutent sur des services en mémoire (`src/services/memory/`), sans Firebase. Le plan de test est dans [`docs/tests/plan-de-test.md`](docs/tests/plan-de-test.md).

```bash
pnpm e2e        # suite complète en ligne de commande
pnpm e2e:open   # interface Cypress
```

Un workflow GitHub Actions (`.github/workflows/e2e.yml`) lance les deux suites à chaque pull request vers `main`, et à la demande depuis l'onglet Actions. Les branches d'issue partent de `dev` et y sont fusionnées ; `main` est mise à jour par une pull request depuis `dev`.
