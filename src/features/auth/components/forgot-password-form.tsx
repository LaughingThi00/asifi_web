"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { config } from "@/config/config";
import { TurnstileField, type TurnstileFieldHandle } from "@/features/security/turnstile-field";
import { getBrowserApiClient } from "@/lib/api/client";
import { errorMessage, unwrapApiResult } from "@/lib/api/errors";
import { trackEvent } from "@/lib/analytics/events";

const schema = z.object({ email: z.email("Enter a valid email address.") });
type FormValues = z.infer<typeof schema>;

export function ForgotPasswordForm() {
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstile = useRef<TurnstileFieldHandle>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const submit = async (values: FormValues) => {
    if (config.security.turnstileEnabled && !turnstileToken) {
      setFormError("Complete the security check, then try again.");
      return;
    }
    setFormError(null);
    try {
      unwrapApiResult(
        await getBrowserApiClient().POST("/auth/forgot-password", {
          body: { ...values, ...(turnstileToken ? { turnstileToken } : {}) },
        }),
      );
      trackEvent("auth_form_submitted", { flow: "forgot_password" });
      setMessage("If an account matches that email, the server will send reset instructions.");
    } catch (error) {
      setFormError(errorMessage(error));
      turnstile.current?.reset();
    }
  };

  if (message)
    return (
      <p
        className="border-success/30 bg-success/10 text-ink rounded-md border p-4 text-sm"
        role="status"
      >
        {message}
      </p>
    );

  return (
    <form onSubmit={(event) => void handleSubmit(submit)(event)} className="grid gap-5" noValidate>
      <Field id="email" label="Email" required error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email")}
        />
      </Field>
      <TurnstileField ref={turnstile} action="forgot_password" onTokenChange={setTurnstileToken} />
      {formError ? (
        <p className="bg-danger/10 text-danger rounded-md p-3 text-sm" role="alert">
          {formError}
        </p>
      ) : null}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send reset instructions"}
      </Button>
    </form>
  );
}
