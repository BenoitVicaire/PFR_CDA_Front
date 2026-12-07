import { LegalDocument, LegalInfo, LegalSection } from "@/components/LegalDocument"

// Ce texte doit rester fidèle au code : toute nouvelle donnée collectée est à ajouter ici.
export function PrivacyPolicyPage() {
  return (
    <LegalDocument title="Politique de confidentialité">
      <LegalSection title="Responsable du traitement">
        <p>
          <LegalInfo field="publisherName" />, contact : <LegalInfo field="contactEmail" />.
        </p>
      </LegalSection>

      <LegalSection title="Données collectées">
        <ul className="list-disc pl-5">
          <li>
            Compte : adresse e-mail, nom d'affichage (tiré de l'adresse à l'inscription, modifiable ensuite) et mot de
            passe.
          </li>
          <li>Budget : opérations (montant, date, libellé, catégorie), catégories et budgets que vous saisissez.</li>
        </ul>
        <p>Le mot de passe est géré par Firebase Authentication : l'éditeur n'y a pas accès.</p>
      </LegalSection>

      <LegalSection title="Finalités et base légale">
        <p>
          Ces données servent uniquement à vous connecter et à afficher le suivi de votre budget. Le traitement est
          nécessaire au service que vous demandez en créant un compte (article 6.1.b du RGPD) ; votre consentement est
          aussi recueilli à l'inscription.
        </p>
        <p>Aucune publicité, aucune mesure d'audience, aucune revente de données.</p>
      </LegalSection>

      <LegalSection title="Durée de conservation">
        <p>
          Vos données sont conservées tant que votre compte existe. Une opération supprimée n'apparaît plus dans
          l'application mais reste enregistrée jusqu'à la suppression du compte, qui efface définitivement l'ensemble.
          Google conserve les adresses IP de connexion quelques semaines et peut mettre jusqu'à 180 jours à retirer un
          compte supprimé de ses sauvegardes.
        </p>
      </LegalSection>

      <LegalSection title="Destinataires et hébergement">
        <p>
          Les données sont hébergées par Google Firebase, sous-traitant de l'éditeur. Région d'hébergement de la base :{" "}
          <LegalInfo field="firestoreRegion" />. L'authentification Firebase traite vos données (e-mail, mot de passe,
          adresse IP) aux États-Unis, dans le cadre du Data Privacy Framework entre l'Union européenne et les
          États-Unis.
        </p>
      </LegalSection>

      <LegalSection title="Cookies et stockage local">
        <p>
          Budget Perso ne dépose pas de cookie publicitaire ni de suivi. Le navigateur conserve seulement les
          informations nécessaires pour vous garder connecté.
        </p>
      </LegalSection>

      <LegalSection title="Vos droits">
        <p>
          Vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, d'opposition et de
          portabilité. Depuis la page Profil, vous pouvez modifier votre nom d'affichage, exporter vos données et
          supprimer votre compte. Pour toute autre demande, écrivez à l'adresse de contact ci-dessus.
        </p>
        <p>
          Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir la CNIL (3 place de Fontenoy, TSA
          80715, 75334 Paris Cedex 07) ou déposer une plainte sur{" "}
          <a href="https://www.cnil.fr/fr/plaintes" className="text-info underline underline-offset-4">
            cnil.fr
          </a>
          .
        </p>
      </LegalSection>
    </LegalDocument>
  )
}
