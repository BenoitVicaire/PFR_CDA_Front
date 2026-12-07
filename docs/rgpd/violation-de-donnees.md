# Procédure en cas de violation de données — Budget Perso

Articles 33 et 34 du RGPD, exigence ENF-K01, risque R05. Version 1.0 du 07/12/2026.

Responsable de la procédure : Benoit Vicaire — budgetpersocontact@gmail.com

Une **violation** est toute perte de confidentialité, d'intégrité ou de disponibilité des données personnelles. Exemples : un utilisateur voit les données d'un autre, le compte administrateur Google est compromis, des données sont effacées sans pouvoir être restaurées.

**Le délai de 72 heures court à partir du moment où la violation est constatée.**

## 1. Constater (tout de suite)

Ouvrir une fiche dans le registre des violations (modèle en bas) : date et heure de découverte, qui a alerté, ce qui est observé. Les alertes peuvent venir d'un utilisateur, de Google ou d'une vérification du responsable.

## 2. Contenir

Selon le cas :

- corriger puis redéployer `firestore.rules`, ou refuser temporairement tout accès ;
- changer le mot de passe du compte Google administrateur, fermer ses sessions, vérifier les membres du projet Firebase ;
- désactiver les comptes utilisateurs compromis dans la console Firebase ;
- mettre le site hors ligne.

Conserver les traces (journaux, captures, commits) avant de modifier.

## 3. Évaluer le risque (sous 24 heures)

Quelles données, combien de personnes, qui a pu y accéder, quelles conséquences possibles (usurpation, hameçonnage, révélation de la situation financière) ?

| Niveau | Notifier la CNIL | Informer les personnes |
|---|---|---|
| Aucun risque probable | Non | Non |
| Risque | **Oui** | Non |
| Risque élevé | **Oui** | **Oui** |

En cas de doute, notifier la CNIL. Dans tous les cas, la violation est inscrite au registre.

## 4. Notifier la CNIL (sous 72 heures)

Service en ligne : <https://notifications.cnil.fr/notifications/>

Contenu : nature de la violation, catégories et nombre approximatif de personnes et d'enregistrements, contact, conséquences probables, mesures prises ou prévues.

Si tout n'est pas connu, envoyer une **notification initiale** dans le délai, puis la compléter. Au-delà de 72 heures, justifier le retard.

## 5. Informer les personnes (risque élevé, sans attendre)

E-mail individuel, en termes clairs :

> Objet : Budget Perso — incident concernant vos données
>
> Le [date], nous avons constaté [description]. Les données concernées sont [liste]. Les conséquences possibles sont [conséquences]. Nous avons [mesures prises]. Nous vous conseillons de [actions : changer de mot de passe, se méfier des messages…].
>
> Contact : budgetpersocontact@gmail.com

## 6. Clore

Corriger la cause, ajouter un test quand c'est possible, mettre à jour cette procédure et le [registre des traitements](registre-des-traitements.md).

## Registre des violations

Toute violation y figure, notifiée ou non (art. 33.5). Le registre rempli contient des informations sensibles : il est tenu **hors de ce dépôt public**.

| Champ | Contenu |
|---|---|
| Date et heure de découverte | |
| Description et cause | |
| Données et personnes concernées | |
| Niveau de risque et justification | |
| Mesures prises | |
| Notification CNIL (date, référence, ou motif de non-notification) | |
| Information des personnes (date, ou motif) | |
| Clôture | |

Référence : [CNIL — Notifier une violation de données personnelles](https://www.cnil.fr/fr/notifier-une-violation-de-donnees-personnelles), consulté le 07/12/2026.
