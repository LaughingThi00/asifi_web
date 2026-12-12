"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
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
import { replaceDocument } from "@/lib/navigation/document-navigation";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name."),
  email: z.email("Enter a valid email address."),
  password: z.string().min(12, "Use at least 12 characters."),
  acceptTerms: z.literal(true, { error: "Accept the terms to create an account." }),
});
type FormValues = z.infer<typeof schema>;

export function SignupForm() {
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstile = useRef<TurnstileFieldHandle>(null);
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
        await getBrowserApiClient().POST("/auth/signup", {
          body: { ...values, ...(turnstileToken ? { turnstileToken } : {}) },
        }),
      );
      trackEvent("auth_form_submitted", { flow: "signup" });
      replaceDocument("/dashboard");
    } catch (error) {
      setFormError(errorMessage(error));
      turnstile.current?.reset();
    }
  };

  return (
    <form onSubmit={(event) => void handleSubmit(submit)(event)} className="grid gap-5" noValidate>
      <Field id="name" label="Name" required error={errors.name?.message}>
        <Input
          id="name"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "name-error" : undefined}
          {...register("name")}
        />
      </Field>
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
      <Field
        id="password"
        label="Password"
        required
        hint="Use at least 12 characters."
        error={errors.password?.message}
      >
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : "password-hint"}
          {...register("password")}
        />
      </Field>
      <label className="text-muted flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          className="mt-1 size-5 accent-[var(--accent)]"
          aria-invalid={Boolean(errors.acceptTerms)}
          aria-describedby={errors.acceptTerms ? "terms-error" : undefined}
          {...register("acceptTerms")}
        />
        <span>
          I accept the{" "}
          <Link href="/terms" className="text-ink font-semibold underline">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-ink font-semibold underline">
            privacy policy
          </Link>
          .
        </span>
      </label>
      {errors.acceptTerms ? (
        <p id="terms-error" className="text-danger text-sm" role="alert">
          {errors.acceptTerms.message}
        </p>
      ) : null}
      <TurnstileField ref={turnstile} action="signup" onTokenChange={setTurnstileToken} />
      {formError ? (
        <p className="bg-danger/10 text-danger rounded-md p-3 text-sm" role="alert">
          {formError}
        </p>
      ) : null}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Creating account…" : "Create account"}
      </Button>
      <p className="text-muted text-center text-sm">
        Already have an account?{" "}
        <Link href="/login" className="text-ink font-semibold hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
