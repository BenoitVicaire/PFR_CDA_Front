import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { profileSchema, type ProfileFormValues } from "@/features/account/schemas"
import { useAuth } from "@/hooks/useAuth"

/** US-004, EF-A03 : le nom d'affichage se modifie ; l'e-mail, la devise et la langue sont fixes en v1. */
export function ProfileInfoSection() {
  const { user, updateDisplayName } = useAuth()
  const [failed, setFailed] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { displayName: user?.displayName ?? "" },
  })

  async function onSubmit({ displayName }: ProfileFormValues) {
    setFailed(false)
    try {
      await updateDisplayName(displayName)
      toast.success("Profil mis à jour.")
    } catch {
      setFailed(true)
    }
  }

  // Lecture seule plutôt que désactivé : le champ reste lisible et accessible au clavier.
  const fixedFields = [
    { id: "email", label: "Adresse e-mail", value: user?.email ?? "" },
    { id: "currency", label: "Devise", value: "Euro (EUR)" },
    { id: "language", label: "Langue", value: "Français" },
  ]

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <h2 className="text-base font-semibold text-primary">Mes informations</h2>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-3">
        <FieldGroup className="gap-4">
          <Field data-invalid={!!errors.displayName}>
            <FieldLabel htmlFor="displayName" className="text-primary">
              Nom d'affichage
            </FieldLabel>
            <Input
              id="displayName"
              autoComplete="nickname"
              aria-invalid={!!errors.displayName}
              {...register("displayName")}
            />
            <FieldError errors={[errors.displayName]} />
          </Field>
          {fixedFields.map(({ id, label, value }) => (
            <Field key={id}>
              <FieldLabel htmlFor={id} className="text-primary">
                {label}
              </FieldLabel>
              <Input id={id} value={value} readOnly className="bg-muted text-muted-foreground" />
            </Field>
          ))}
          {failed ? <FieldError>L'enregistrement a échoué, réessayez.</FieldError> : null}
          <Button type="submit" className="self-start" disabled={isSubmitting}>
            {isSubmitting ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </FieldGroup>
      </form>
    </section>
  )
}
