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

  it("crée, modifie et supprime une catégorie", async () => {
    reply(201, {})
    reply(200, {})
    reply(204)
    const data = { name: "Cadeaux", icon: "gift", color: "category-1", type: "expense" as const }

    await laravelCategoryService.create("1", { ...data, isDefault: false })
    await laravelCategoryService.update("1", "4", { name: "Dons" })
    await laravelCategoryService.delete("1", "4", "12")

    expect(sent().body).toEqual(data)
    expect(sent(1).body).toEqual({ name: "Dons" })
    expect(sent(2)).toMatchObject({ method: "DELETE", body: { fallback_category_id: 12 } })
  })
})

describe("budgets", () => {
  const apiBudget = { id: 5, category_id: 3, month: "2026-03", cap_cents: 5000 }
  const budget = { id: "5", categoryId: "3", month: "2026-03", capCents: 5000 }

  it("liste les budgets d'un mois et en lit un", async () => {
    reply(200, { data: [apiBudget] })
    reply(200, { data: apiBudget })
    reply(404)

    await expect(laravelBudgetService.list("1", "2026-03")).resolves.toEqual([budget])
    await expect(laravelBudgetService.get("1", "5")).resolves.toEqual(budget)
    await expect(laravelBudgetService.get("1", "9")).resolves.toBeNull()
    expect(sent().url).toContain("/budgets?month=2026-03")
  })

  it("écrit les budgets avec les noms de l'API", async () => {
    reply(201, { data: apiBudget })
    reply(200, { data: apiBudget })
    reply(204)
    reply(204)

    await laravelBudgetService.create("1", { categoryId: "3", month: "2026-03", capCents: 5000 })
    await laravelBudgetService.update("1", "5", { capCents: 6000 })
    await laravelBudgetService.delete("1", "5")
    await laravelBudgetService.saveMany(
      "1",
      [{ categoryId: "3", month: "2026-04", capCents: 100 }],
      [{ id: "5", capCents: 200 }],
    )

    expect(sent().body).toEqual({ category_id: 3, month: "2026-03", cap_cents: 5000 })
    expect(sent(1).body).toEqual({ cap_cents: 6000 })
    expect(sent(2).method).toBe("DELETE")
    expect(sent(3).body).toEqual({
      creations: [{ category_id: 3, month: "2026-04", cap_cents: 100 }],
      updates: [{ id: 5, cap_cents: 200 }],
    })
  })
})

describe("compte", () => {
  it("change le nom et demande un lien de réinitialisation", async () => {
    reply(200, { data: apiUser })
    reply(200, {})

    await laravelAuthService.updateDisplayName("Marc")
    await laravelAuthService.sendPasswordReset("marc@example.com")

    expect(sent()).toMatchObject({ method: "PATCH", body: { name: "Marc" } })
    expect(sent(1).body).toEqual({ email: "marc@example.com" })
  })

  it("ferme la session après un nouveau mot de passe", async () => {
    saveToken("1|abc", true)
    reply(204)

    await laravelAuthService.resetPassword("marc@example.com", "jeton", "Nouveau-mdp-123")

    expect(getToken()).toBeNull()
  })

  it("signale un lien périmé", async () => {
    reply(422, { errors: { token: ["expiré"] } })

    await expect(laravelAuthService.resetPassword("a@b.fr", "x", "y")).rejects.toMatchObject({
      code: "invalid-reset-link",
    })
  })

  it("supprime le compte, ou garde la session si le mot de passe est faux", async () => {
    saveToken("1|abc", true)
    reply(422, { errors: { password: ["faux"] } })
    reply(204)

    await expect(laravelAuthService.deleteAccount("x")).rejects.toMatchObject({ code: "invalid-credential" })
    expect(getToken()).toBe("1|abc")
    await laravelAuthService.deleteAccount("bon")
    expect(getToken()).toBeNull()
  })
})
