import "@testing-library/jest-dom/vitest"
import { cleanup, configure } from "@testing-library/react"
import { afterEach, vi } from "vitest"

import { resetAccounts } from "@/services/memory/auth.service"
import { resetData } from "@/services/memory/store"

// Les pages sont chargées à la demande : le premier affichage d'une page importe son fichier,
// ce qui peut dépasser la seconde d'attente par défaut.
configure({ asyncUtilTimeout: 5000 })

// jsdom n'implémente pas ces API du navigateur, utilisées par Radix et Recharts.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal("ResizeObserver", ResizeObserverStub)
Element.prototype.hasPointerCapture = () => false
Element.prototype.releasePointerCapture = () => {}
Element.prototype.scrollIntoView = () => {}

// Chaque test repart d'un écran vide, du jeu de démonstration et d'une session fermée.
afterEach(() => {
  cleanup()
  resetAccounts()
  resetData()
  delete (window as Window & { e2eFailServices?: boolean }).e2eFailServices
  vi.restoreAllMocks()
})
