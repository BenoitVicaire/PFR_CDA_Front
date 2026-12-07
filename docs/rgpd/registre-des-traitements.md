# Registre des traitements — Budget Perso

Article 30 du RGPD, exigence ENF-K01. Version 1.0 du 07/12/2026. À mettre à jour à chaque nouvelle donnée collectée, nouveau prestataire ou changement de backend (passage à Laravel).

## Responsable du traitement

Benoit Vicaire — budgetpersocontact@gmail.com

Aucun délégué à la protection des données n'est désigné.

## Traitements

| | T1 — Comptes et authentification | T2 — Suivi du budget |
|---|---|---|
| Finalité | Créer un compte, se connecter, réinitialiser le mot de passe, protéger contre les abus | Enregistrer et afficher les opérations, catégories, budgets et statistiques |
| Base légale | Exécution du service demandé (art. 6.1.b) ; pour les journaux de sécurité, intérêt légitime (art. 6.1.f) | Exécution du service demandé (art. 6.1.b) |
| Personnes concernées | Utilisateurs inscrits | Utilisateurs inscrits |
| Données | E-mail, nom d'affichage, mot de passe (géré par Firebase, jamais lisible par le responsable), adresse IP et navigateur (journaux de Google) | Montants, dates, libellés libres, catégories, plafonds de budget |
| Données sensibles (art. 9) | Aucune | Aucune demandée. Les libellés sont libres : une information sensible peut y être saisie par l'utilisateur. |
| Durée de conservation | Jusqu'à la suppression du compte. Chez Google : adresses IP quelques semaines ; autres données effacées des systèmes et sauvegardes sous 180 jours après la suppression | Jusqu'à la suppression du compte. Une opération supprimée est masquée mais conservée jusque-là ; un budget ou une catégorie supprimés sont effacés. |
| Destinataires | Responsable ; Google (Firebase Authentication) | Responsable ; Google (Cloud Firestore) |
| Transfert hors UE | Oui : Firebase Authentication traite les données aux États-Unis | Selon la région de la base : **à compléter** |

La suppression du compte (page Profil) efface les opérations, catégories et budgets, puis le compte. L'export (page Profil) répond aux droits d'accès et de portabilité ([format](../export-donnees.md)).

## Sous-traitant

Google, pour Firebase Authentication et Cloud Firestore. Encadrement : conditions de traitement des données de Google, qui déclare adhérer au Data Privacy Framework UE–États-Unis ([Privacy and Security in Firebase](https://firebase.google.com/support/privacy), consulté le 07/12/2026).

L'hébergeur du site web n'est pas encore choisi : **à compléter** avant la mise en ligne.

## Mesures de sécurité

| Mesure | Où |
|---|---|
| Chaque utilisateur n'accède qu'à ses propres données ; tout autre chemin est refusé | `firestore.rules` |
| Mot de passe d'au moins 12 caractères avec minuscule, majuscule, chiffre et caractère spécial, contrôlé par le formulaire | `src/features/auth/schemas.ts` |
| Mêmes messages que l'adresse existe ou non (connexion, mot de passe oublié) | `src/features/auth/` |
| Mot de passe redemandé avant la suppression du compte | `src/services/firebase/auth.service.ts` |
| Configuration Firebase hors du dépôt | `.env.local` |
| Échanges chiffrés (HTTPS) avec Firebase | SDK Firebase |
| Pas de publicité ni de mesure d'audience | — |

## Points à traiter avant la mise en ligne

- Vérifier dans la console Firebase que les règles de `firestore.rules` sont bien déployées.
- La politique de mot de passe n'est contrôlée que par le formulaire : la configurer aussi dans Firebase Authentication.
- La case de consentement est obligatoire à l'inscription, mais la date d'acceptation n'est pas enregistrée.
- Choisir l'hébergeur (HTTPS obligatoire, ENF-S01) et relever la région Firestore.
- Activer la double authentification sur le compte Google qui administre le projet.
