import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { AuthError } from "@/services/auth-service"

import { laravelAuthService } from "./auth.service"
import { laravelBudgetService } from "./budget.service"
import { laravelCategoryService } from "./category.service"
import { laravelOperationService } from "./operation.service"
import { getToken, saveToken } from "./session"

const fetchMock = vi.fn()

function reply(status: number, body?: unknown) {
  fetchMock.mockResolvedValueOnce(new Response(body === undefined ? null : JSON.stringify(body), { status }))
}

/** Méthode, URL et corps du n-ième appel. */
function sent(call = 0) {
  const [url, init] = fetchMock.mock.calls[call] as [string, RequestInit]
  return {
    url,
    method: init.method,
    headers: init.headers as Record<string, string>,
    body: init.body ? (JSON.parse(init.body as string) as unknown) : undefined,
  }
}

const apiUser = { id: 1, name: "Marc", email: "marc@example.com", currency: "EUR" }
const user = { id: "1", displayName: "Marc", email: "marc@example.com", currency: "EUR" }
const apiOperation = {
  id: 7,
  type: "expense",
  amount_cents: 1250,
  date: "2026-03-05",
  label: null,
  category_id: 3,
  deleted_at: null,
}

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal("fetch", fetchMock)
  localStorage.clear()
  sessionStorage.clear()
})

afterEach(() => vi.unstubAllGlobals())

describe("authentification", () => {
  it("connecte, garde le jeton et prévient les abonnés", async () => {
    const listener = vi.fn()
    const unsubscribe = laravelAuthService.onAuthStateChanged(listener)
    reply(200, { token: "1|abc", user: apiUser })

    await laravelAuthService.login("marc@example.com", "secret")
    unsubscribe()

    expect(sent().body).toEqual({ email: "marc@example.com", password: "secret", remember_me: true })
    expect(localStorage.getItem("budget-perso.token")).toBe("1|abc")
    expect(listener).toHaveBeenLastCalledWith(user)
  })

  it("sans « se souvenir de moi », garde le jeton pour la session seulement", async () => {
    reply(200, { token: "1|abc", user: apiUser })

    await laravelAuthService.login("marc@example.com", "secret", { rememberMe: false })

    expect(sessionStorage.getItem("budget-perso.token")).toBe("1|abc")
    expect(localStorage.getItem("budget-perso.token")).toBeNull()
  })

  it.each([
    [401, "invalid-credential"],
    [429, "too-many-requests"],
  ])("traduit la réponse %i de la connexion", async (status, code) => {
    reply(status, { message: "refusé" })

    await expect(laravelAuthService.login("a@b.fr", "x")).rejects.toEqual(new AuthError(code as never))
  })

  it("inscrit puis relit l'utilisateur", async () => {
    reply(201, { token: "2|def" })
    reply(200, { data: apiUser })

    await expect(laravelAuthService.register("marc@example.com", "secret", "Marc")).resolves.toEqual(user)
    expect(sent().body).toEqual({ name: "Marc", email: "marc@example.com", password: "secret" })
    expect(sent(1).headers.Authorization).toBe("Bearer 2|def")
  })

  it("signale un e-mail déjà utilisé", async () => {
    reply(422, { errors: { email: ["déjà pris"] } })

    await expect(laravelAuthService.register("a@b.fr", "x", "A")).rejects.toMatchObject({
      code: "email-already-in-use",
    })
  })

  it("restaure la session à partir du jeton", async () => {
    saveToken("1|abc", true)
    reply(200, { data: apiUser })
    const listener = vi.fn()

    const unsubscribe = laravelAuthService.onAuthStateChanged(listener)

    await vi.waitFor(() => expect(listener).toHaveBeenCalledWith(user))
    unsubscribe()
  })

  it("oublie un jeton refusé", async () => {
    saveToken("périmé", true)
    reply(401)
    const listener = vi.fn()

    const unsubscribe = laravelAuthService.onAuthStateChanged(listener)

    await vi.waitFor(() => expect(listener).toHaveBeenCalledWith(null))
    expect(getToken()).toBeNull()
    unsubscribe()
  })

  it("déconnecte même si l'API échoue", async () => {
    saveToken("1|abc", true)
    reply(500)

    await expect(laravelAuthService.logout()).rejects.toThrow()

    expect(getToken()).toBeNull()
  })
})

describe("catégories et opérations", () => {
  it("convertit les catégories", async () => {
    reply(200, {
      data: [{ id: 3, name: "Divers", icon: "x", color: "category-12", type: "expense", is_default: true }],
    })

    await expect(laravelCategoryService.list("1")).resolves.toEqual([
      { id: "3", name: "Divers", icon: "x", color: "category-12", type: "expense", isDefault: true },
    ])
  })

  it("convertit les opérations", async () => {
    reply(200, { data: [apiOperation] })

    await expect(laravelOperationService.list("1")).resolves.toEqual([
      {
        id: "7",
        type: "expense",
        amountCents: 1250,
        date: "2026-03-05",
        label: null,
        categoryId: "3",
        deletedAt: null,
      },
    ])
  })

  it("renvoie null pour une opération introuvable", async () => {
    reply(404)

    await expect(laravelOperationService.get("1", "99")).resolves.toBeNull()
  })

  it("crée une opération sans envoyer le type", async () => {
    reply(201, { data: apiOperation })

    await laravelOperationService.create("1", {
      type: "expense",
      amountCents: 1250,
      date: "2026-03-05",
      label: null,
      categoryId: "3",
    })

    expect(sent().body).toEqual({ amount_cents: 1250, date: "2026-03-05", label: null, category_id: 3 })
  })

  it("ne modifie que les champs fournis, puis supprime", async () => {
    reply(200, { data: apiOperation })
    reply(204)

    await laravelOperationService.update("1", "7", { amountCents: 2000 })
    await laravelOperationService.softDelete("1", "7")

    expect(sent().method).toBe("PATCH")
    expect(sent().body).toEqual({ amount_cents: 2000 })
    expect(sent(1).method).toBe("DELETE")
  })

  it("laisse les budgets vides en lecture et refuse l'écriture", async () => {
    await expect(laravelBudgetService.list("1")).resolves.toEqual([])
    await expect(laravelBudgetService.delete("1", "2")).rejects.toThrow("#26")
  })
})
