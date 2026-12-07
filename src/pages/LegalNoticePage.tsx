import { Link } from "react-router-dom"

import { LegalDocument, LegalInfo, LegalSection } from "@/components/LegalDocument"

export function LegalNoticePage() {
  return (
    <LegalDocument title="Mentions légales">
      <LegalSection title="Éditeur">
        <p>
          Budget Perso est un projet pédagogique réalisé dans le cadre du titre professionnel Concepteur Développeur
          d'Applications. Il n'a pas d'activité commerciale.
        </p>
        <p>
          Éditeur et directeur de la publication : <LegalInfo field="publisherName" />
          <br />
          Contact : <LegalInfo field="contactEmail" />
        </p>
      </LegalSection>

      <LegalSection title="Hébergement">
        <p>
          Site web : <LegalInfo field="host" />
        </p>
        <p>Authentification et données : Google Firebase (Firebase Authentication et Cloud Firestore).</p>
      </LegalSection>

      <LegalSection title="Propriété intellectuelle">
        <p>
          Le code et l'interface de Budget Perso appartiennent à leur auteur. Les composants et bibliothèques tiers
          restent soumis à leurs propres licences.
        </p>
      </LegalSection>

      <LegalSection title="Données personnelles">
        <p>
          Le traitement de vos données est décrit dans la{" "}
          <Link to="/politique-confidentialite" className="text-info underline underline-offset-4">
            politique de confidentialité
          </Link>
          .
        </p>
      </LegalSection>
    </LegalDocument>
  )
}
