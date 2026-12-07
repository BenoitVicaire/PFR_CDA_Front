import { StatusPage } from "@/components/StatusPage"
import { Button } from "@/components/ui/button"

/** Error boundary du routeur (ENF-F03) : affichée à la place d'un écran dont le rendu a échoué. */
export function ErrorPage() {
  return (
    <StatusPage
      title="Une erreur est survenue"
      message="Cette page n'a pas pu s'afficher. Vos données ne sont pas perdues."
    >
      <Button type="button" onClick={() => window.location.reload()}>
        Réessayer
      </Button>
      {/* Lien classique et non <Link> : le rechargement complet repart d'un état sain. */}
      <Button asChild variant="outline">
        <a href="/">Revenir à l'accueil</a>
      </Button>
    </StatusPage>
  )
}
