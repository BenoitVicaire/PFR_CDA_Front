import type { ComponentType } from "react"
import { createBrowserRouter, Navigate, type RouteObject } from "react-router-dom"

import { AuthLayout } from "@/components/layout/AuthLayout"
import { PrivateLayout } from "@/components/layout/PrivateLayout"
import { PublicLayout } from "@/components/layout/PublicLayout"
import { PageSkeleton } from "@/components/PageSkeleton"
import { RedirectIfAuthenticated } from "@/features/auth/RedirectIfAuthenticated"
import { RequireAuth } from "@/features/auth/RequireAuth"
import { LoginPage } from "@/features/auth/pages/LoginPage"
import { ErrorPage } from "@/pages/ErrorPage"
import { HomePage } from "@/pages/HomePage"
import { NotFoundPage } from "@/pages/NotFoundPage"

/**
 * ENF-P01 : la page est placée dans un fichier JS à part, téléchargé à la première visite.
 * Restent dans le fichier principal : les gabarits, les gardes, l'accueil, la connexion et les pages d'erreur.
 * Si le téléchargement échoue, c'est la page d'erreur qui s'affiche (errorElement).
 */
function lazyPage<Name extends string>(load: () => Promise<Record<Name, ComponentType>>, name: Name) {
  return async () => ({ Component: (await load())[name] })
}

// Exporté à part pour que les tests montent les mêmes routes avec un routeur en mémoire.
export const routes: RouteObject[] = [
  {
    errorElement: <ErrorPage />,
    // Affiché au premier chargement, le temps que la page demandée arrive.
    HydrateFallback: () => <PageSkeleton className="mx-auto max-w-2xl px-4 py-8" />,
    children: [
      {
        element: <RedirectIfAuthenticated />,
        children: [
          { path: "/", element: <HomePage /> },
          {
            element: <AuthLayout />,
            children: [
              {
                path: "/inscription",
                lazy: lazyPage(() => import("@/features/auth/pages/RegisterPage"), "RegisterPage"),
              },
              { path: "/connexion", element: <LoginPage /> },
              {
                path: "/mot-de-passe-oublie",
                lazy: lazyPage(() => import("@/features/auth/pages/ForgotPasswordPage"), "ForgotPasswordPage"),
              },
            ],
          },
        ],
      },
      {
        element: <PublicLayout />,
        children: [
          {
            path: "/mot-de-passe-reset/:token",
            lazy: lazyPage(() => import("@/features/auth/pages/ResetPasswordPage"), "ResetPasswordPage"),
          },
          {
            path: "/mentions-legales",
            lazy: lazyPage(() => import("@/pages/LegalNoticePage"), "LegalNoticePage"),
          },
          {
            path: "/politique-confidentialite",
            lazy: lazyPage(() => import("@/pages/PrivacyPolicyPage"), "PrivacyPolicyPage"),
          },
        ],
      },
      { path: "/deconnexion", lazy: lazyPage(() => import("@/features/auth/pages/LogoutPage"), "LogoutPage") },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <PrivateLayout />,
            children: [
              {
                path: "/dashboard",
                lazy: lazyPage(() => import("@/features/dashboard/pages/DashboardPage"), "DashboardPage"),
              },
              {
                path: "/operations",
                lazy: lazyPage(() => import("@/features/operations/pages/OperationsListPage"), "OperationsListPage"),
              },
              {
                path: "/operations/nouveau",
                lazy: lazyPage(() => import("@/features/operations/pages/NewOperationPage"), "NewOperationPage"),
              },
              {
                path: "/operations/:id",
                lazy: lazyPage(() => import("@/features/operations/pages/OperationDetailPage"), "OperationDetailPage"),
              },
              {
                path: "/categories",
                lazy: lazyPage(() => import("@/features/categories/pages/CategoriesListPage"), "CategoriesListPage"),
              },
              {
                path: "/categories/nouvelle",
                lazy: lazyPage(() => import("@/features/categories/pages/NewCategoryPage"), "NewCategoryPage"),
              },
              {
                path: "/categories/:id/modifier",
                lazy: lazyPage(() => import("@/features/categories/pages/EditCategoryPage"), "EditCategoryPage"),
              },
              {
                path: "/budgets",
                lazy: lazyPage(() => import("@/features/budgets/pages/BudgetsListPage"), "BudgetsListPage"),
              },
              {
                path: "/budgets/nouveau",
                lazy: lazyPage(() => import("@/features/budgets/pages/NewBudgetPage"), "NewBudgetPage"),
              },
              {
                path: "/budgets/:id/modifier",
                lazy: lazyPage(() => import("@/features/budgets/pages/EditBudgetPage"), "EditBudgetPage"),
              },
              {
                path: "/statistiques",
                lazy: lazyPage(() => import("@/features/dashboard/pages/StatisticsPage"), "StatisticsPage"),
              },
              { path: "/profil", lazy: lazyPage(() => import("@/features/account/pages/ProfilePage"), "ProfilePage") },
              // Paramètres fusionnés avec le Profil (docs/choix-profil-parametres.md).
              { path: "/parametres", element: <Navigate to="/profil" replace /> },
            ],
          },
        ],
      },
      { path: "/erreur", element: <ErrorPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]

export const router = createBrowserRouter(routes)
