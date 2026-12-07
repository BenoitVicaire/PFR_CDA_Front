# Plan de test : Budget Perso, fonctionnalité fil rouge « Opérations »

| | |
|---|---|
| Projet | Budget Perso (frontend) |
| Périmètre | Opérations (fil rouge) et non-régression du reste du frontend |
| Niveaux de test | Bout en bout (E2E) ; unitaires et formulaires (section 3.5) |
| Outils | Cypress 16 ; Vitest 5 et Testing Library |
| Version du document | 2.0 (26/11/2026) |

## 1. Objet

Ce document décrit comment la fonctionnalité centrale de l'application, la gestion des opérations (revenus et dépenses), et les parcours qui l'entourent sont vérifiés, et pourquoi ces choix ont été faits. Il sert de base à la suite de la démarche qualité : les cas de test sont identifiés, rattachés aux exigences, puis automatisés.

## 2. Périmètre

### 2.1 Fonctionnalités testées

| Exigence | User story | Contenu |
|---|---|---|
| EF-A01, EF-C02 | US-001, US-011 | Inscription et création des 12 catégories par défaut |
| EF-A02 | US-002 | Connexion, retour vers la page demandée, déconnexion sur mobile |
| EF-A03 | US-004 | Nom d'affichage, devise en lecture seule |
| EF-A04 | US-003 | Demande d'un lien de réinitialisation du mot de passe |
| EF-B01 | US-006 | Saisie d'une opération |
| EF-B02 | US-007, US-008 | Modification et suppression d'une opération |
| EF-B03 | US-009 | Liste, filtres, tri et pagination |
| EF-B04 | US-010 | Recherche dans les libellés |
| | US-014 | Un seul budget par catégorie et par mois, mois sans budget |
| EF-D02 | US-015 | Reconduction des budgets du mois précédent |
| EF-E01 | US-016 | Alertes de budget : répercussion des saisies, détail des dépassements |
| EF-F02, EF-F04 | US-018, US-020 | Statistiques : solde sur 12 mois, top 5 des catégories |
| EF-C01 | US-012, US-013 | Création, modification et suppression des catégories |
| EF-A05 | US-005 | Suppression du compte confirmée par mot de passe |
| EF-G01 | US-021 | Export des données en JSON |
| EF-G02 | US-022 | Accès aux documents légaux et rubriques exigées |
| ENF-F03 | | Erreurs de chargement et de suppression, pages 404 et erreur |
| ENF-U01, ENF-U04 | | Accessibilité WCAG 2.1 AA des écrans |
| ENF-C02 | | Affichage et navigation sur petit écran |

### 2.2 Hors périmètre de cette version

- Réception de l'e-mail de réinitialisation et saisie du nouveau mot de passe (assurées par Firebase).
- E-mail de confirmation de suppression du compte (US-005) : il demande un serveur, non développé.
- Création réussie d'un budget par le formulaire dans Cypress (couverte par Vitest).
- Purge des opérations supprimées au bout de 30 jours (traitement côté serveur).
- Tests de performance (ENF01, ENF02).
- Intégration réelle avec Firebase (authentification, persistance, règles de sécurité).
- Tests d'API : le backend Laravel n'existe pas encore.

## 3. Stratégie de test

### 3.1 Pourquoi des tests de bout en bout

La fonctionnalité repose sur un enchaînement d'écrans (connexion, liste, formulaire, détail, dashboard) et sur des règles métier visibles de l'utilisateur (montant, signe, total, seuils d'alerte). Un test E2E reproduit le parcours réel dans un navigateur et vérifie ce que l'utilisateur voit. Il couvre en une fois le routage, les formulaires, la validation et l'affichage.

### 3.2 Isolation du backend

Le backend est en cours de migration (Firebase aujourd'hui, API Laravel ensuite). Les tests ne doivent dépendre ni de l'un ni de l'autre, afin d'être rapides, reproductibles et sans secret à gérer.

L'application accède aux données uniquement par des services typés (`OperationService`, `CategoryService`, `BudgetService`, `AuthService`). Une version en mémoire de ces services est fournie dans `src/services/memory/`. Les écrans importent les services depuis le point d'entrée `@/services` ; en mode `e2e`, Vite le remplace par `src/services/memory/index.ts` au moment du build (alias dans `vite.config.ts`). Les composants ne sont pas modifiés et aucune requête réseau n'est émise.

Conséquences :

- les tests sont déterministes : chaque test repart du même jeu de données ;
- ils survivent à la migration vers Laravel, puisque seule la couche de services change ;
- ils ne valident pas l'intégration réelle avec Firebase ou Laravel, ce qui relève d'un niveau de test ultérieur (voir section 9).

Pour tester les pannes, un test peut poser le drapeau `window.e2eFailServices` : les services en mémoire lèvent alors une erreur, comme le ferait une coupure réseau ou un refus de droits (voir `src/services/memory/store.ts`).

### 3.3 Accessibilité automatisée

Les contrôles génériques d'accessibilité reposent sur axe-core (Deque), branché à Cypress par `cypress-axe`. Les écrans sont analysés selon les règles WCAG 2.1 niveaux A et AA : noms accessibles des boutons et champs, labels de formulaires, rôles ARIA, hiérarchie des titres, langue de la page, contraste des couleurs.

Un outil automatique détecte une partie seulement des défauts d'accessibilité. Il est complété par un test de navigation au clavier (ordre de tabulation du formulaire). Le jugement humain reste nécessaire pour le sens des textes alternatifs et la pertinence de l'ordre de lecture.

### 3.4 Approche des cas de test

- Un cas nominal par fonctionnalité, puis les cas d'erreur et les limites utiles.
- Chaque cas est indépendant : il se connecte lui-même et ne suppose aucun état laissé par un autre test.
- Les sélecteurs privilégient le texte visible, les libellés de champs et les attributs d'accessibilité plutôt que la structure CSS.

### 3.5 Tests unitaires et de formulaires (ENF-M02)

Les fichiers `*.test.ts(x)`, placés à côté du code, s'exécutent avec Vitest dans un DOM simulé (jsdom), sans navigateur :

- **fonctions pures** : seuils et totaux de budget, totaux mensuels, dates, schémas Zod, messages d'authentification, export ;
- **formulaires et écrans** : l'application réelle est montée avec Testing Library sur les services en mémoire, et le test agit comme l'utilisateur (libellés, rôles, clics).

Ils répondent en quelques secondes et couvrent les valeurs limites, trop coûteuses à vérifier dans un navigateur. Cypress reste la référence pour le rendu réel : mise en page, accessibilité, contraste, téléchargement. Ces cas n'ont pas d'identifiant `CT-` : le nom du test et l'exigence citée suffisent.

La couverture doit rester d'au moins **60 %** (lignes, instructions, branches, fonctions), sinon la commande échoue. Sont exclus de la mesure : les composants shadcn générés, `services/firebase/` (à tester avec les émulateurs), les services en mémoire, les types, le point d'entrée et l'outillage de test.

## 4. Environnement et données de test

| Élément | Valeur |
|---|---|
| Navigateurs | Chrome et Firefox (CI), au choix en local |
| Résolution | 1280 x 800 (bureau) ; 375 x 812 (mobile) et 320 x 640 (plus petit écran visé) pour les cas qui le précisent |
| URL | `http://localhost:5173` (serveur Vite en mode `e2e`) |
| Compte de test | `marc@example.com` (défini dans `src/services/memory/seed.ts`) |

Jeu de données du compte de test :

| Période | Contenu |
|---|---|
| Mars de l'année précédente | 12 dépenses Alimentation (de 11 € à 22 €, total 198 €), 15 dépenses Transport de 5 €, 1 salaire de 1 800 € : 28 opérations |
| Mois courant | 1 salaire de 2 000 € (« Salaire du mois ») et 1 loyer de 800 € (« Loyer ») |
| Budgets | Alimentation du mois courant, plafond 100 €, aucune dépense |

Soit 30 opérations au total, ce qui donne deux pages de liste (25 puis 5).

## 5. Cas de test

Légende de la colonne « Type » : N nominal, E erreur ou refus, L limite.

### 5.1 Authentification

| ID | Exigence | Type | Scénario | Résultat attendu | Spec |
|---|---|---|---|---|---|
| CT-AUTH-01 | US-002 | N | Se connecter avec des identifiants valides | Redirection vers `/dashboard` | `auth.cy.ts` |
| CT-AUTH-02 | US-002 | E | Se connecter avec un mauvais mot de passe | Message générique « Email ou mot de passe incorrect. », l'utilisateur reste sur `/connexion` | `auth.cy.ts` |
| CT-AUTH-03 | EF-A02 | E | Ouvrir `/operations` sans être connecté | Redirection vers `/connexion` avec le paramètre `redirect` | `auth.cy.ts` |
| CT-AUTH-04 | US-001, EF-C02 | N | S'inscrire avec une nouvelle adresse | Redirection vers `/dashboard`, la page Catégories liste 12 catégories | `auth.cy.ts` |
| CT-AUTH-05 | US-001, EF-C02 | E | Provoquer une panne pendant l'inscription, puis réessayer | Message d'erreur, l'utilisateur reste sur `/inscription` ; la même adresse reste utilisable | `auth.cy.ts` |
| CT-AUTH-06 | US-002, EF-A02 | N | Ouvrir `/operations` sans être connecté, puis se connecter | Retour sur `/operations` | `auth.cy.ts` |
| CT-AUTH-07 | US-003, EF-A04 | N | Demander un lien pour une adresse connue | Message « Si un compte existe pour cette adresse » | `auth.cy.ts` |
| CT-AUTH-08 | US-003, EF-A04 | E | Demander un lien pour une adresse inconnue | Même message : l'existence du compte n'est pas révélée | `auth.cy.ts` |

### 5.2 Saisie d'une opération

Préconditions communes : utilisateur connecté, formulaire `/operations/nouveau` ouvert depuis la liste.

| ID | Exigence | Type | Scénario | Résultat attendu | Spec |
|---|---|---|---|---|---|
| CT-OP-01 | US-006 | N | Saisir une dépense de 45,50 € en Alimentation avec un libellé | Retour à la liste, la ligne affiche la catégorie et le montant 45,50 | `operations-create.cy.ts` |
| CT-OP-02 | US-006 | N | Saisir un revenu de 300 € en catégorie Prime | La ligne affiche « +300,00 € » avec la couleur de succès | `operations-create.cy.ts` |
| CT-OP-03 | US-006 | E | Saisir un montant égal à 0 | Message « Le montant doit être supérieur à zéro », pas d'enregistrement | `operations-create.cy.ts` |
| CT-OP-04 | EF-B01 | E | Valider sans choisir de catégorie | Message « Catégorie requise », pas d'enregistrement | `operations-create.cy.ts` |
| CT-OP-05 | US-006 | L | Saisir une date dans deux ans (prévisionnel) | Opération acceptée et visible avec sa date | `operations-create.cy.ts` |
| CT-OP-06 | US-006 | N | Remplir le formulaire puis annuler | Retour à la liste, aucune opération créée | `operations-create.cy.ts` |
| CT-OP-18 | EF-B01 | L | Ouvrir le formulaire à 00 h 30, heure locale | La date proposée est celle du jour local, pas la date UTC | `operations-create.cy.ts` |
| CT-OP-19 | EF-B01 | N | Choisir une catégorie de dépense, puis passer en « Revenus » | La sélection est effacée, seules les catégories de revenu sont proposées | `operations-create.cy.ts` |
| CT-OP-20 | US-006, EF-B01 | E | Saisir une date dans six ans | Message « La date doit être à 5 ans près d'aujourd'hui », pas d'enregistrement | `operations-create.cy.ts` |

### 5.3 Modification et suppression

Préconditions communes : utilisateur connecté, détail de l'opération « Loyer » (800 €) ouvert.

| ID | Exigence | Type | Scénario | Résultat attendu | Spec |
|---|---|---|---|---|---|
| CT-OP-07 | US-007 | N | Ouvrir l'opération, vérifier le pré-remplissage, passer le montant à 950 € et enregistrer | Formulaire pré-rempli (800 et « Loyer »), la liste affiche 950,00 | `operations-edit-delete.cy.ts` |
| CT-OP-08 | US-008 | N | Supprimer l'opération et confirmer dans la modale | La modale demande confirmation, « Loyer » disparaît de la liste | `operations-edit-delete.cy.ts` |
| CT-OP-09 | US-008 | E | Ouvrir la modale de suppression puis annuler | La modale se ferme, l'opération est conservée | `operations-edit-delete.cy.ts` |

### 5.4 Consultation

Préconditions communes : utilisateur connecté, page `/operations` affichée avec le jeu de données de la section 4. La liste s'ouvre sur le mois en cours ; CT-OP-11, 12 et 16 affichent d'abord tous les mois.

| ID | Exigence | Type | Scénario | Résultat attendu | Spec |
|---|---|---|---|---|---|
| CT-OP-10 | US-009 | N | Ouvrir la liste sans filtre | Tri par date décroissante : « Loyer » puis « Salaire du mois » | `operations-list.cy.ts` |
| CT-OP-21 | US-009 | N | Ouvrir la liste | Seules les 2 opérations du mois en cours ; « Tous les mois » en affiche 30 | `operations-list.cy.ts` |
| CT-OP-11 | US-009 | N | Filtrer sur la catégorie Alimentation | 12 lignes, total de 198,00 € | `operations-list.cy.ts` |
| CT-OP-12 | EF-B03 | N | Filtrer sur le type Revenus | 2 lignes, toutes positives | `operations-list.cy.ts` |
| CT-OP-13 | EF-B03 | N | Filtrer sur mars de l'année précédente | 28 opérations, deux pages | `operations-list.cy.ts` |
| CT-OP-14 | EF-B03 | N | Cumuler mois courant, type Dépenses et catégorie Logement | 1 ligne : « Loyer » | `operations-list.cy.ts` |
| CT-OP-15 | EF-B03 | N | Trier par montant décroissant | Première ligne : « Salaire du mois », 2 000,00 € | `operations-list.cy.ts` |
| CT-OP-16 | US-009 | L | Parcourir la pagination | Page 1 : 25 lignes et « Précédent » désactivé ; page 2 : 5 lignes et « Suivant » désactivé | `operations-list.cy.ts` |
| CT-OP-22 | US-009, EF-B03 | N | Lire la date de la première ligne puis cliquer sur son montant | Date au format JJ/MM/AAAA, détail de l'opération ouvert | `operations-list.cy.ts` |
| CT-OP-23 | US-010, EF-B04 | N | Rechercher « LOY » | 1 ligne « Loyer », « Loy » surligné | `operations-list.cy.ts` |

### 5.5 Répercussion sur le dashboard et les budgets

| ID | Exigence | Type | Scénario | Résultat attendu | Spec |
|---|---|---|---|---|---|
| CT-OP-17 | US-006 | N | Saisir une dépense de 45,50 € puis ouvrir le dashboard | Les dépenses du mois passent de 800,00 € à 845,50 € | `operations-dashboard.cy.ts` |
| CT-BUD-01 | US-016 | L | Saisir 120 € en Alimentation (plafond 100 €) | Le dashboard affiche « 1 catégorie en dépassement » | `operations-dashboard.cy.ts` |
| CT-BUD-02 | US-016 | L | Saisir 85 € en Alimentation (85 % du plafond) | Le dashboard affiche « 1 catégorie à surveiller » | `operations-dashboard.cy.ts` |

### 5.6 Budgets

| ID | Exigence | Type | Scénario | Résultat attendu | Spec |
|---|---|---|---|---|---|
| CT-BUD-03 | US-016 | N | Ouvrir la liste des budgets sans dépassement | Aucune alerte de dépassement | `budgets.cy.ts` |
| CT-BUD-04 | US-016, EF-E01 | N | Dépasser un budget puis ouvrir le détail de l'alerte | Fenêtre titrée « Alertes de budget », ligne à 120 %, pas de tableau vide, aucune violation axe | `budgets.cy.ts` |
| CT-BUD-05 | US-014 | E | Créer un second budget pour la même catégorie et le même mois | Message « Un budget existe déjà », pas d'enregistrement | `budgets.cy.ts` |
| CT-BUD-06 | US-014, EF-D01 | L | Choisir un mois sans budget puis « Créer un budget pour ce mois » | Message « Aucun budget pour » ce mois, formulaire prérempli sur ce mois | `budgets.cy.ts` |
| CT-BUD-07 | US-015, EF-D02 | N | Reconduire vers le mois suivant, changer le plafond, reconduire à nouveau puis annuler | Budget repris, confirmation avant écrasement, plafond modifié conservé | `budgets.cy.ts` |

### 5.7 Erreurs de chargement et de suppression

Préconditions communes : utilisateur connecté, panne simulée avant l'action.

| ID | Exigence | Type | Scénario | Résultat attendu | Spec |
|---|---|---|---|---|---|
| CT-ERR-01 | ENF-F03 | E | Ouvrir la page Budgets | Message d'erreur et bouton « Réessayer », aucun budget affiché | `errors.cy.ts` |
| CT-ERR-02 | ENF-F03 | E | Supprimer un budget | « La suppression a échoué », l'utilisateur reste sur la page | `errors.cy.ts` |
| CT-ERR-03 | ENF-F03 | E | Ouvrir le dashboard, les opérations, les catégories ou les statistiques (4 exécutions) | Message d'erreur propre à la page et bouton « Réessayer » | `errors.cy.ts` |
| CT-ERR-04 | ENF-F03 | E | Supprimer une opération | « La suppression a échoué », l'utilisateur reste sur la page | `errors.cy.ts` |
| CT-ERR-05 | ENF-F03 | E | Ouvrir une adresse inconnue puis suivre le lien de retour | Page « Page introuvable », retour à l'accueil | `status-pages.cy.ts` |
| CT-ERR-06 | ENF-F03 | E | Provoquer une exception pendant l'affichage du dashboard | Page « Une erreur est survenue », « Réessayer » et lien d'accueil | `status-pages.cy.ts` |

### 5.8 Navigation, liens légaux et petits écrans

| ID | Exigence | Type | Scénario | Résultat attendu | Spec |
|---|---|---|---|---|---|
| CT-NAV-01 | ENF-C02 | N | Sur mobile, passer par le menu vers Catégories puis Statistiques | Les deux pages s'ouvrent | `navigation.cy.ts` |
| CT-NAV-02 | ENF-C02, EF-A02 | N | Sur mobile, se déconnecter par le menu | Redirection vers `/connexion` | `navigation.cy.ts` |
| CT-LEG-01 | US-022, EF-G02 | N | Lire le consentement à l'inscription | Liens vers les mentions légales et la politique de confidentialité | `legal.cy.ts` |
| CT-LEG-02 | US-022, EF-G02 | N | Ouvrir la connexion puis l'espace privé | Pied de page avec les liens légaux | `legal.cy.ts` |
| CT-LEG-03 | US-022, EF-G02 | N | Ouvrir les mentions légales sans compte | Rubriques « Éditeur » et « Hébergement » | `legal.cy.ts` |
| CT-LEG-04 | US-022, EF-G02 | N | Ouvrir la politique de confidentialité | Finalités et base légale, durée de conservation, droits, CNIL | `legal.cy.ts` |
| CT-RESP-01 | ENF-C02 | L | Afficher la liste des opérations à 320 px | Aucun défilement horizontal du tableau, montants et pagination à l'écran | `responsive.cy.ts` |
| CT-RESP-02 | ENF-C02 | L | Afficher les budgets à 320 px | Le bouton « Ajouter un budget » reste à l'écran | `responsive.cy.ts` |

### 5.9 Dashboard

| ID | Exigence | Type | Scénario | Résultat attendu | Spec |
|---|---|---|---|---|---|
| CT-DASH-01 | US-017, EF-F01 | N | Passer au mois précédent | Totaux recalculés, « Mois suivant » redevient actif | `dashboard.cy.ts` |
| CT-DASH-02 | US-017 | L | Ouvrir le dashboard d'un compte neuf | Message d'accueil et lien vers la saisie | `dashboard.cy.ts` |
| CT-DASH-03 | US-017 | N | Lire les dernières opérations puis en ouvrir une | Les 2 opérations du mois, détail ouvert | `dashboard.cy.ts` |
| CT-DASH-04 | US-016, EF-E01 | N | Lire la progression des budgets, puis changer de mois | Budget Alimentation à 0 %, puis « Aucun budget pour ce mois » | `dashboard.cy.ts` |
| CT-DASH-05 | US-019, EF-F03 | N | Cliquer sur « Logement » dans la légende du camembert | Liste des opérations filtrée (1 ligne) | `dashboard.cy.ts` |
| CT-DASH-06 | US-017 | N | Lire l'alternative textuelle du graphique mensuel | 12 mois, 800,00 € sur le mois courant | `dashboard.cy.ts` |
| CT-DASH-07 | US-006, ENF-U03 | N | Utiliser « Nouvelle opération » dans l'en-tête | Formulaire de saisie ouvert | `dashboard.cy.ts` |

### 5.10 Profil

Préconditions communes : compte de démonstration connecté, page Profil affichée.

| ID | Exigence | Type | Scénario | Résultat attendu | Spec |
|---|---|---|---|---|---|
| CT-PRF-01 | US-021, EF-G01 | N | Exporter ses données | Fichier JSON : profil sans mot de passe, 12 catégories, 30 opérations, 1 budget | `profile.cy.ts` |
| CT-PRF-02 | US-021, ENF-F03 | E | Exporter pendant une panne | « L'export a échoué » | `profile.cy.ts` |
| CT-PRF-03 | US-005, EF-A05 | E | Confirmer la suppression avec un mauvais mot de passe | « Mot de passe incorrect », le compte est conservé | `profile.cy.ts` |
| CT-PRF-04 | US-005, EF-A05 | N | Confirmer avec le bon mot de passe puis tenter de se reconnecter | Retour à la connexion avec confirmation, reconnexion refusée | `profile.cy.ts` |
| CT-PRF-05 | US-005 | N | Ouvrir la confirmation puis annuler | Fenêtre fermée, rien n'est supprimé | `profile.cy.ts` |
| CT-PRF-06 | US-004, EF-A03 | N | Changer le nom d'affichage puis ouvrir le dashboard | Devise en lecture seule, confirmation, « Bonjour » suivi du nouveau nom | `profile.cy.ts` |

### 5.11 Catégories

Préconditions communes : compte de démonstration connecté, page Catégories affichée.

| ID | Exigence | Type | Scénario | Résultat attendu | Spec |
|---|---|---|---|---|---|
| CT-CAT-01 | US-012, EF-C01 | N | Créer « Escalade » puis ouvrir la saisie d'une opération | Catégorie listée et proposée | `categories.cy.ts` |
| CT-CAT-02 | EF-C01 | E | Créer « sante » alors que « Santé » existe | Nom refusé | `categories.cy.ts` |
| CT-CAT-03 | US-013, EF-C02 | N | Renommer « Loisirs » en « Sorties » | Nouveau nom, toujours « par défaut » | `categories.cy.ts` |
| CT-CAT-04 | EF-C01 | L | Ouvrir la modification de « Divers » | Nom en lecture seule, motif affiché | `categories.cy.ts` |
| CT-CAT-05 | US-013, EF-C01 | N | Supprimer une catégorie portant une opération | Décompte annoncé, opération passée à « Divers » | `categories.cy.ts` |
| CT-CAT-06 | EF-C02 | L | Ouvrir une catégorie par défaut | Aucun bouton de suppression | `categories.cy.ts` |

### 5.12 Accessibilité

| ID | Exigence | Type | Scénario | Résultat attendu | Spec |
|---|---|---|---|---|---|
| CT-A11Y-01 | ENF-U04 | N | Analyser la page de connexion (hors contraste) | Aucune violation WCAG 2.1 A et AA | `accessibility.cy.ts` |
| CT-A11Y-02 | ENF-U04 | N | Analyser le dashboard (hors contraste) | Aucune violation | `accessibility.cy.ts` |
| CT-A11Y-03 | ENF-U04 | N | Analyser la liste des opérations (hors contraste) | Aucune violation | `accessibility.cy.ts` |
| CT-A11Y-04 | ENF-U04 | N | Analyser le formulaire de saisie (hors contraste) | Aucune violation | `accessibility.cy.ts` |
| CT-A11Y-05 | ENF-U04 | N | Analyser la modale de suppression ouverte (hors contraste) | Aucune violation | `accessibility.cy.ts` |
| CT-A11Y-06 | ENF-U04 | N | Parcourir le formulaire avec la touche Tab | Le focus passe du montant à la catégorie, puis du libellé à « Annuler » et « Valider » | `accessibility.cy.ts` |
| CT-A11Y-07 | ENF-U04 | N | Contrôler le contraste de la page de connexion | Ratio d'au moins 4,5:1 | `accessibility.cy.ts` |
| CT-A11Y-08 | ENF-U04 | N | Contrôler le contraste de la liste des opérations | Ratio d'au moins 4,5:1 | `accessibility.cy.ts` |
| CT-A11Y-09 | ENF-U04 | N | Contrôler le contraste du dashboard | Ratio d'au moins 4,5:1 | `accessibility.cy.ts` |
| CT-A11Y-10 | ENF-U04 | N | Contrôler le contraste du formulaire de saisie | Ratio d'au moins 4,5:1 | `accessibility.cy.ts` |
| CT-A11Y-11 | ENF-U04 | N | Contrôler le contraste de la modale de suppression | Ratio d'au moins 4,5:1 | `accessibility.cy.ts` |
| CT-A11Y-12 | ENF-U04 | L | Contrôler le contraste du dashboard avec un budget à 85 % (alerte « à surveiller ») | Ratio d'au moins 4,5:1 | `accessibility.cy.ts` |
| CT-A11Y-13 | ENF-U04 | L | Contrôler le contraste de la liste des budgets avec un budget à 85 % | Ratio d'au moins 4,5:1 | `accessibility.cy.ts` |
| CT-A11Y-14 | ENF-U01 | N | Inspecter le sélecteur de mois du formulaire de budget | Le bouton est relié au libellé « Mois » | `accessibility.cy.ts` |

Les cas suivants analysent les règles WCAG 2.1 A et AA, contraste compris.

| ID | Exigence | Type | Scénario | Résultat attendu | Spec |
|---|---|---|---|---|---|
| CT-A11Y-15 | ENF-U01 | N | Pages publiques : accueil, inscription, mot de passe oublié et réinitialisation, mentions légales, confidentialité, page introuvable, page d'erreur (8 exécutions) | Aucune violation | `accessibility-screens.cy.ts` |
| CT-A11Y-16 | ENF-U01 | N | Catégories, statistiques, budgets (3 exécutions) | Aucune violation | `accessibility-screens.cy.ts` |
| CT-A11Y-17 | ENF-U01 | N | Création d'un budget, sélecteur de mois fermé puis ouvert | Aucune violation | `accessibility-screens.cy.ts` |
| CT-A11Y-18 | ENF-U01 | N | Modification d'un budget | Aucune violation | `accessibility-screens.cy.ts` |
| CT-A11Y-19 | ENF-U01 | E | Messages de validation de l'inscription | Aucune violation | `accessibility-screens.cy.ts` |
| CT-A11Y-20 | ENF-U01 | N | Sur mobile, dashboard puis page Profil atteinte par le menu | Aucune violation | `accessibility-screens.cy.ts` |
| CT-A11Y-21 | ENF-U01 | E | Message d'échec de chargement | Aucune violation | `accessibility-screens.cy.ts` |
| CT-A11Y-22 | ENF-U01 | N | Page Profil, puis confirmation de suppression ouverte | Aucune violation | `accessibility-screens.cy.ts` |
| CT-A11Y-23 | ENF-U01 | N | Création d'une catégorie, puis modification de « Divers » | Aucune violation | `accessibility-screens.cy.ts` |

### 5.13 Statistiques

Préconditions communes : compte de démonstration connecté, page Statistiques affichée.

| ID | Exigence | Type | Scénario | Résultat attendu | Spec |
|---|---|---|---|---|---|
| CT-STAT-01 | US-018, EF-F02 | N | Lire le solde des 12 derniers mois | Courbe affichée, tableau de 12 lignes, +1 200,00 € sur le mois en cours | `statistics.cy.ts` |
| CT-STAT-02 | US-020, EF-F04 | N | Lire le top 5 des dépenses | Logement en tête avec montant, 100 % et barre nommée | `statistics.cy.ts` |

## 6. Critères d'entrée et de sortie

Entrée : l'application compile (`pnpm build`) et le jeu de données de test est à jour.

Sortie (version livrable) :

- 100 % des cas de la section 5 passent sur Chrome et Firefox ;
- aucun cas bloquant ouvert ;
- les écarts constatés sont documentés (section 8).

## 7. Exécution

| Commande | Usage |
|---|---|
| `pnpm test` | Tests unitaires et de formulaires (Vitest) |
| `pnpm test:coverage` | Les mêmes avec le rapport de couverture (dossier `coverage/`) |
| `pnpm e2e` | Lance le serveur en mode `e2e` puis exécute toute la suite en ligne de commande |
| `pnpm e2e:open` | Ouvre l'interface Cypress pour exécuter et déboguer les tests |
| `pnpm e2e -- --browser firefox` | Exécution sur un autre navigateur |

Intégration continue : à chaque pull request vers `main`, et à la demande (`workflow_dispatch`), le workflow `.github/workflows/e2e.yml` exécute trois contrôles en parallèle : la qualité (formatage, lint, build, audit des dépendances de production), les tests Vitest avec la couverture, et la suite Cypress sur Chrome et Firefox. En cas d'échec, les captures d'écran sont conservées comme artefact du run.

Les branches d'issue sont fusionnées dans `dev` sans test automatique ; la suite complète tourne sur la pull request `dev` vers `main`. Les retours sont plus rapides pendant le développement, en contrepartie d'une détection plus tardive : les lots doivent rester courts.

En local, `pnpm e2e` utilise Electron : un succès local ne garantit pas le succès sur Chrome et Firefox. La CI de la pull request doit être verte avant la fusion.

## 8. Écarts constatés et limites

| Réf. | Constat | Décision |
|---|---|---|
| US-006 | Le scénario Gherkin prévoit que le bouton « Valider » soit désactivé quand le montant est invalide. L'application laisse le bouton actif et affiche l'erreur à la soumission. | **Écart assumé (07/12/2026) :** le bouton reste actif. Un bouton désactivé n'explique pas ce qui bloque et ne peut pas recevoir le focus au clavier, alors que la soumission affiche le message d'erreur à côté du champ ; rien n'est enregistré (CT-OP-03). Le scénario de l'US-006 est à mettre à jour en conséquence. |
| US-006 | Le critère « le solde du dashboard est mis à jour » est vérifié sur le total des dépenses (CT-OP-17). | Suffisant pour cette version. |
| EF-B02 | La suppression est logique (`deletedAt`). Le test vérifie la disparition de la ligne, pas le maintien de la donnée côté base. | À couvrir par un test d'API quand le backend Laravel existera. |
| ENF-U04 | Le contrôle de contraste a révélé des textes sous le ratio 4,5:1 exigé par WCAG AA : `--muted-foreground` (#9E9E9E, 2,7:1 sur blanc), le orange d'avertissement utilisé comme couleur de texte (#E68A00, 2,6:1) et `--destructive` sur fond gris (#D93636 sur #F5F5F5, 4,3:1). | Corrigé dans `src/index.css` : `--muted-foreground` #666666 (5,3:1 sur #F5F5F5) et `--destructive` #C62828 (5,2:1). Pour le orange, deux tokens distincts : `--warning-500` #E68A00 conservé pour les fonds, barres et bordures, `--warning-700` #9A5700 pour le texte sur fond clair (5,1:1 sur #FFF3E0) et `--warning-foreground` #3B2300 pour le texte posé sur un fond orange (5,6:1). Les tokens de la maquette P4-05 sont à mettre à jour en conséquence. |
| ENF-U04 | Une première correction avait assombri le orange pour tous ses usages : les badges et barres de budget devenaient bruns et leur texte illisible. Détecté à la relecture visuelle, pas par axe, qui ne juge que les ratios. | Séparation des tokens (voir ligne précédente) et ajout de CT-A11Y-12 et CT-A11Y-13 sur l'état « à surveiller ». Le contrôle visuel reste nécessaire en complément. |
| ENF-U04 | Les barres de progression des budgets n'avaient pas de nom accessible. | Corrigé : `aria-label` ajouté sur le dashboard et sur les cartes de budget. |
| Général | Les données sont en mémoire : aucun test ne valide la persistance réelle. L'écriture groupée des catégories, l'annulation du compte après un échec d'inscription et la suppression du compte (US-005) ne sont testées que sur le service en mémoire. | À vérifier à la main avec Firebase. Voir section 9. |
| US-005 | L'e-mail de confirmation de suppression n'est pas envoyé. | À faire avec l'API. |
| ENF-S07 | La mise à jour des dépendances a levé la vulnérabilité critique. Il reste en production une alerte haute (`@grpc/grpc-js`, imposée par Firestore et absente du code envoyé au navigateur) et des alertes plus faibles. | La CI bloque sur le niveau critique, comme le demande l'exigence. À revoir à chaque mise à jour de Firebase. |
| ENF-P01 | Le premier chargement est passé d'environ 505 à 365 Ko de JavaScript compressé. Le temps d'affichage lui-même (Lighthouse) n'est pas mesuré. | À mesurer sur la version hébergée. |
| EF-D02 | L'exigence ne dit pas ce que devient un budget du mois absent du mois précédent. | Il est conservé : seuls les plafonds des catégories communes sont remplacés. |
| EF-A04 | Le nouveau mot de passe se saisit sur la page hébergée par Firebase : la durée de validité du lien est celle de Firebase, pas l'heure prévue, et la politique d'EF-A01 ne s'y applique que si elle est configurée dans la console. La page `/mot-de-passe-reset/:token` reste à développer. | Politique à configurer dans la console ; page à faire avec l'API. |
| US-022 | L'hébergeur et la région de la base sont encore affichés « à compléter ». | À renseigner dans `src/lib/legal-info.ts` avant toute mise en ligne. |
| EF-C02 | La suppression d'une catégorie par défaut n'est pas proposée et le service la refuse, mais les règles Firestore ne l'interdisent pas côté serveur. | La protection côté serveur est à prévoir avec l'API. |
| EF-C01 | Pour une catégorie de revenu, le repli est « Autre revenu » et non « Divers », qui est une catégorie de dépense. Les noms de ces deux catégories ne sont plus modifiables, contrairement à EF-C02 pour les catégories par défaut. | Écarts assumés : la catégorie de repli est retrouvée par son nom. |
| EF-C01 | Les budgets d'une catégorie supprimée sont supprimés, pas transférés : « Divers » peut déjà en avoir un pour le même mois. | Annoncé dans la fenêtre de confirmation. |
| EF-C01 | L'unicité du nom n'est vérifiée que dans le navigateur. | Contrainte à imposer en base avec l'API. |
| Général | Les identifiants créés par les services en mémoire pouvaient reprendre ceux du jeu de démonstration. Détecté par les tests de suppression d'une catégorie ; Firebase n'était pas concerné. | Corrigé dans `services/memory/store.ts`. |
| ENF-C02 | À 320 px, une première correction validée par la mesure laissait le symbole « € » coupé dans la liste, et la fenêtre d'alertes débordait. Détecté sur captures d'écran. | Corrigé ; CT-RESP-01 contrôle l'absence de défilement dans le tableau. La fenêtre d'alertes n'a pas de cas automatisé à 320 px. |
| Général | La CI est passée au rouge quand l'image GitHub a adopté Chrome 158, que Cypress 16.2.0 ne gérait pas (`* is not a valid URL`). Les contrôles locaux ne pouvaient pas le détecter. | Cypress monté en 16.3.0. |

## 9. Évolutions prévues

1. Tests d'intégration avec les émulateurs Firebase, tant que Firebase reste le backend.
2. Étendre les tests unitaires aux services Firebase, aujourd'hui exclus de la couverture.
3. Tests d'API (PHPUnit) sur le backend Laravel, puis quelques parcours E2E exécutés contre l'API réelle.
4. Extension des tests Cypress à la modification des budgets.

## 10. Résultats d'exécution

| Campagne | Environnement | Résultat |
|---|---|---|
| Locale, 19/10/2026 | Windows, Electron (headless), `pnpm e2e` | 22 cas sur 22 passés, durée d'environ 1 minute |
| Intégration continue, PR n°1 | Ubuntu, Chrome et Firefox | 22 cas sur 22 passés sur les deux navigateurs |
| Locale, 26/11/2026 | Windows, Electron et Chrome 157 (headless) | 73 exécutions sur 73 passées sur chaque navigateur, moins de 2 minutes par campagne |
| Intégration continue, `main` après la PR n°85 | Ubuntu, Chrome et Firefox | Succès sur les deux navigateurs |

Les 73 exécutions correspondent à 62 identifiants : CT-ERR-03, CT-A11Y-15 et CT-A11Y-16 sont rejoués sur plusieurs pages. Après l'ajout des cas CT-DASH et CT-OP-21, la suite compte 81 exécutions pour 70 identifiants (succès en local sur Electron, 07/12/2026). Avec le profil, les documents légaux et les pages d'erreur : 91 exécutions pour 80 identifiants (succès en local sur Electron, 07/12/2026).

Vitest, 07/12/2026, en local : 87 tests sur 87 ; couverture de 87 % des instructions, 78 % des branches, 82 % des fonctions et 90 % des lignes.

Avec les catégories, en local (07/12/2026) : 98 exécutions Cypress pour 87 identifiants, et 102 tests Vitest. Avec la recherche, le mot de passe oublié et le mois sans budget : 103 exécutions pour 92 identifiants, et 117 tests Vitest (07/12/2026, en local). Avec la reconduction des budgets et les statistiques : 107 exécutions pour 95 identifiants, et 125 tests Vitest (07/12/2026, en local). Avec le profil et les confirmations : 108 exécutions pour 96 identifiants, et 137 tests Vitest (07/12/2026, en local). Après le nettoyage du code (Audit1), la suite est inchangée en volume et passe entièrement en local (07/12/2026). Avec le point d'entrée unique des services (DC-001) et la traduction des erreurs d'authentification : 108 exécutions Cypress (Chrome) et 145 tests Vitest (07/12/2026, en local).
