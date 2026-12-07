import { z } from "zod"

// EF-A03 : nom d'affichage de 1 à 50 caractères, espaces de début et de fin ignorés.
export const profileSchema = z.object({
  displayName: z.string().trim().min(1, "Nom requis").max(50, "50 caractères maximum"),
})

export type ProfileFormValues = z.infer<typeof profileSchema>
