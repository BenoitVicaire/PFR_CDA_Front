# Format de l'export des données (US-021, EF-G01)

Fichier `budget-perso-export-AAAA-MM-JJ.json`, téléchargé depuis la page Profil. Il est construit dans le navigateur (`src/features/account/data-export.ts`).

| Clé | Contenu |
|---|---|
| `meta` | `application`, `version` du format (1), `exportedAt` (date et heure ISO 8601, UTC), `amountUnit` |
| `profile` | `id`, `email`, `displayName`, `currency` |
| `categories` | `id`, `name`, `icon`, `color`, `type` (`income` ou `expense`), `isDefault` |
| `operations` | `id`, `type`, `amountCents`, `date` (`AAAA-MM-JJ`), `label` (ou `null`), `categoryId`, `deletedAt` |
| `budgets` | `id`, `categoryId`, `month` (`AAAA-MM`), `capCents` |

Les montants (`amountCents`, `capCents`) sont des entiers en centimes. Les opérations supprimées sont incluses : leur `deletedAt` est renseigné. Le mot de passe n'est jamais exporté.
