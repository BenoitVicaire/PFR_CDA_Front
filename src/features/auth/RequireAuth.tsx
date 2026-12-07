import { Navigate, Outlet, useLocation } from "react-router-dom"

import { useAuth } from "@/hooks/useAuth"

export function RequireAuth() {
  const { user, loading, accountDeleted } = useAuth()
  const location = useLocation()

  if (loading) return null

  if (!user) {
    // Compte supprimé : pas de ?redirect= vers une page de l'ancien compte.
    if (accountDeleted) return <Navigate to="/connexion" replace />

    const redirect = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/connexion?redirect=${redirect}`} replace />
  }

  return <Outlet />
}
