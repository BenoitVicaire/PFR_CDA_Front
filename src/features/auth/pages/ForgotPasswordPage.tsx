import { zodResolver } from "@hookform/resolvers/zod"
import { FirebaseError } from "firebase/app"
import { Mail } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link } from "react-router-dom"

import { Logo } from "@/components/Logo"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { toAuthErrorMessage } from "@/features/auth/auth-errors"
import { forgotPasswordSchema, type ForgotPasswordFormValues } from "@/features/auth/schemas"
import { useAuth } from "@/hooks/useAuth"

/** US-003, EF-A04 : demande d'un lien de réinitialisation par e-mail. */
export function ForgotPasswordPage() {
  const { sendPasswordReset } = useAuth()
  const [sent, setSent] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  })

  async function onSubmit({ email }: ForgotPasswordFormValues) {
    setFormError(null)
    try {
      await sendPasswordReset(email)
      setSent(true)
    } catch (error) {
      // EF-A04 : une adresse inconnue donne la même réponse qu'une adresse connue (anti-énumération).
      if (error instanceof FirebaseError && error.code === "auth/user-not-found") setSent(true)
      else setFormError(toAuthErrorMessage(error, "login"))
    }
  }

  return (
    <div className="flex flex-1 flex-col items-center px-6 pt-15 pb-10">
      <div className="flex w-full max-w-sm flex-col items-center gap-8">
        <div className="flex flex-col items-center gap-6">
          <Logo />
          <h1 className="text-2xl font-semibold text-primary">Mot de passe oublié</h1>
        </div>

        {sent ? (
          <p role="status" className="w-full rounded-md border border-border bg-card p-3 text-sm text-foreground">
            Si un compte existe pour cette adresse, un e-mail contenant un lien de réinitialisation vient d'être envoyé.
            Pensez à vérifier les courriers indésirables.
          </p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-full">
            <FieldGroup className="gap-5">
              <Field data-invalid={!!errors.email}>
                <FieldLabel htmlFor="email" className="text-primary">
                  Email
                </FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <Mail />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="email"
                    type="email"
                    placeholder="votre.email@exemple.com"
                    autoComplete="email"
                    aria-invalid={!!errors.email}
                    {...register("email")}
                  />
                </InputGroup>
                <FieldError errors={[errors.email]} />
              </Field>

              {formError ? <FieldError>{formError}</FieldError> : null}

              <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Envoi…" : "Recevoir le lien"}
              </Button>
            </FieldGroup>
          </form>
        )}

        <Link to="/connexion" className="text-sm font-medium text-info underline underline-offset-4">
          Retour à la connexion
        </Link>
      </div>
    </div>
  )
}
