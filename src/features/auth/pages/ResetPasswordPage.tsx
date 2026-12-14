import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toAuthErrorMessage } from "@/features/auth/auth-errors"
import { resetPasswordSchema, type ResetPasswordFormValues } from "@/features/auth/schemas"
import { useAuth } from "@/hooks/useAuth"

/** US-003, EF-A04 : nouveau mot de passe, ouvert depuis le lien reçu par e-mail. */
export function ResetPasswordPage() {
  const { resetPassword } = useAuth()
  const navigate = useNavigate()
  const { token = "" } = useParams<{ token: string }>()
  const email = useSearchParams()[0].get("email") ?? ""
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  })

  async function onSubmit({ password }: ResetPasswordFormValues) {
    setFormError(null)
    try {
      await resetPassword(email, token, password)
      toast.success("Mot de passe modifié. Connectez-vous.")
      navigate("/connexion", { replace: true })
    } catch (error) {
      setFormError(toAuthErrorMessage(error, "login"))
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-7 px-6 py-12">
      <h1 className="text-2xl font-semibold text-primary">Nouveau mot de passe</h1>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup className="gap-4">
          <Field data-invalid={!!errors.password}>
            <FieldLabel htmlFor="password" className="text-primary">
              Nouveau mot de passe
            </FieldLabel>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            {errors.password ? (
              <FieldError errors={[errors.password]} />
            ) : (
              <FieldDescription>Min 12 caractères : majuscule, minuscule, chiffre, spécial.</FieldDescription>
            )}
          </Field>

          <Field data-invalid={!!errors.confirmPassword}>
            <FieldLabel htmlFor="confirmPassword" className="text-primary">
              Confirmer le mot de passe
            </FieldLabel>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.confirmPassword}
              {...register("confirmPassword")}
            />
            <FieldError errors={[errors.confirmPassword]} />
          </Field>

          {formError ? <FieldError>{formError}</FieldError> : null}

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </FieldGroup>
      </form>

      <Link to="/mot-de-passe-oublie" className="text-sm font-medium text-info underline underline-offset-4">
        Demander un nouveau lien
      </Link>
    </div>
  )
}
