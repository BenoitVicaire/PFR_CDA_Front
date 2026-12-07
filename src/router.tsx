import { createBrowserRouter, Navigate, type RouteObject } from "react-router-dom"

import { AuthLayout } from "@/components/layout/AuthLayout"
import { PrivateLayout } from "@/components/layout/PrivateLayout"
import { PublicLayout } from "@/components/layout/PublicLayout"
import { RedirectIfAuthenticated } from "@/features/auth/RedirectIfAuthenticated"
import { RequireAuth } from "@/features/auth/RequireAuth"
import { ForgotPasswordPage } from "@/features/auth/pages/ForgotPasswordPage"
import { LoginPage } from "@/features/auth/pages/LoginPage"
import { LogoutPage } from "@/features/auth/pages/LogoutPage"
import { RegisterPage } from "@/features/auth/pages/RegisterPage"
import { ResetPasswordPage } from "@/features/auth/pages/ResetPasswordPage"
import { ProfilePage } from "@/features/account/pages/ProfilePage"
import { BudgetsListPage } from "@/features/budgets/pages/BudgetsListPage"
import { CategoriesListPage } from "@/features/categories/pages/CategoriesListPage"
import { EditCategoryPage } from "@/features/categories/pages/EditCategoryPage"
import { NewCategoryPage } from "@/features/categories/pages/NewCategoryPage"
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage"
import { StatisticsPage } from "@/features/dashboard/pages/StatisticsPage"
import { NewOperationPage } from "@/features/operations/pages/NewOperationPage"
import { OperationDetailPage } from "@/features/operations/pages/OperationDetailPage"
import { OperationsListPage } from "@/features/operations/pages/OperationsListPage"
import { ErrorPage } from "@/pages/ErrorPage"
import { HomePage } from "@/pages/HomePage"
import { LegalNoticePage } from "@/pages/LegalNoticePage"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { PrivacyPolicyPage } from "@/pages/PrivacyPolicyPage"
import { EditBudgetPage } from "./features/budgets/pages/EditBudgetPage"
import { NewBudget } from "./features/budgets/pages/NewBudget"

// Exporté à part pour que les tests montent les mêmes routes avec un routeur en mémoire.
export const routes: RouteObject[] = [
  {
    errorElement: <ErrorPage />,
    children: [
      {
        element: <RedirectIfAuthenticated />,
        children: [
          { path: "/", element: <HomePage /> },
          {
            element: <AuthLayout />,
            children: [
              { path: "/inscription", element: <RegisterPage /> },
              { path: "/connexion", element: <LoginPage /> },
              { path: "/mot-de-passe-oublie", element: <ForgotPasswordPage /> },
            ],
          },
        ],
      },
      {
        element: <PublicLayout />,
        children: [
          { path: "/mot-de-passe-reset/:token", element: <ResetPasswordPage /> },
          { path: "/mentions-legales", element: <LegalNoticePage /> },
          { path: "/politique-confidentialite", element: <PrivacyPolicyPage /> },
        ],
      },
      { path: "/deconnexion", element: <LogoutPage /> },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <PrivateLayout />,
            children: [
              { path: "/dashboard", element: <DashboardPage /> },
              { path: "/operations", element: <OperationsListPage /> },
              { path: "/operations/new", element: <NewOperationPage /> },
              { path: "/operations/:id", element: <OperationDetailPage /> },
              { path: "/categories", element: <CategoriesListPage /> },
              { path: "/categories/nouvelle", element: <NewCategoryPage /> },
              { path: "/categories/:id/modifier", element: <EditCategoryPage /> },
              { path: "/budgets", element: <BudgetsListPage /> },
              { path: "/budgets/new", element: <NewBudget /> },
              { path: "/budgets/:id/edit", element: <EditBudgetPage /> },
              { path: "/statistiques", element: <StatisticsPage /> },
              { path: "/profil", element: <ProfilePage /> },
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
