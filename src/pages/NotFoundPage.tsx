import { Link } from "react-router-dom"

import { StatusPage } from "@/components/StatusPage"
import { Button } from "@/components/ui/button"

export function NotFoundPage() {
  return (
    <StatusPage title="Page introuvable" message="Erreur 404 : cette adresse ne correspond à aucune page.">
      {/* « / » renvoie un utilisateur connecté vers son tableau de bord. */}
      <Button asChild>
        <Link to="/">Revenir à l'accueil</Link>
      </Button>
    </StatusPage>
  )
}
