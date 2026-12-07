# Choix : les paramètres sont intégrés au Profil

Références : US-004, EF-A03, arborescence P4-01 (écrans B09 « Profil » et B10 « Paramètres »).

## Constat

L'arborescence prévoyait deux écrans. En v1, l'écran « Paramètres » n'aurait contenu que la devise (verrouillée en euros) et la langue (français uniquement) : deux informations, aucune action.

## Décision

Un seul écran, `/profil`, regroupe le nom d'affichage, l'adresse e-mail, la devise, la langue, l'export des données et la suppression du compte.

- La devise et la langue sont affichées en lecture seule : le champ reste lisible et accessible au clavier.
- L'adresse `/parametres` redirige vers `/profil`, pour qu'un lien ou un favori ne mène pas à une page introuvable.

## À revoir si

La v2 ajoute de vrais réglages (choix de la devise, de la langue, notifications, thème). Un écran « Paramètres » distinct se justifiera alors.
