import { render, screen } from "@testing-library/react"
import userEvent, { type UserEvent } from "@testing-library/user-event"
import { createMemoryRouter, RouterProvider } from "react-router-dom"

import { TooltipProvider } from "@/components/ui/tooltip"
import { AuthProvider } from "@/features/auth/AuthProvider"
import { routes } from "@/router"
import { firebaseAuthService } from "@/services/memory/auth.service"
import { DEMO_USER } from "@/services/memory/seed"

// Les pages sont chargées à la demande (router.tsx). Les importer d'avance évite qu'un test attende
// la compilation de sa page, plus ou moins longue selon la machine.
import.meta.glob(["../pages/*.tsx", "../features/*/pages/*.tsx"], { eager: true })

/** Monte l'application réelle sur une adresse, avec les services en mémoire. */
export async function renderApp(path: string, { loggedIn = true } = {}) {
  if (loggedIn) await firebaseAuthService.login(DEMO_USER.email, DEMO_USER.password)
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <AuthProvider>
      <TooltipProvider>
        <RouterProvider router={router} />
      </TooltipProvider>
    </AuthProvider>,
  )
  return { router, user: userEvent.setup() }
}

/** Ouvre une liste déroulante shadcn et choisit une option. */
export async function selectOption(user: UserEvent, name: string | RegExp, option: string) {
  await user.click(await screen.findByRole("combobox", { name }))
  await user.click(await screen.findByRole("option", { name: option }))
}

export function breakServices() {
  ;(window as Window & { e2eFailServices?: boolean }).e2eFailServices = true
}
