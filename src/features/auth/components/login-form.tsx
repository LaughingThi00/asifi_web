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
import { safeInternalPath } from "@/lib/security/urls";

const schema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters."),
});
type FormValues = z.infer<typeof schema>;

export function LoginForm({ returnTo }: { returnTo?: string }) {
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
        await getBrowserApiClient().POST("/auth/login", {
          body: { ...values, ...(turnstileToken ? { turnstileToken } : {}) },
        }),
      );
      trackEvent("auth_form_submitted", { flow: "login" });
      replaceDocument(safeInternalPath(returnTo));
    } catch (error) {
      setFormError(errorMessage(error));
      turnstile.current?.reset();
    }
  };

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
      <Field id="password" label="Password" required error={errors.password?.message}>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
          {...register("password")}
        />
      </Field>
      <div className="flex justify-end">
        <Link
          href="/forgot-password"
          className="text-accent min-h-11 py-2 text-sm font-semibold hover:underline"
        >
          Forgot password?
        </Link>
      </div>
      <TurnstileField ref={turnstile} action="login" onTokenChange={setTurnstileToken} />
      {formError ? (
        <p className="bg-danger/10 text-danger rounded-md p-3 text-sm" role="alert">
          {formError}
        </p>
      ) : null}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Logging in…" : "Log in"}
      </Button>
      <p className="text-muted text-center text-sm">
        New here?{" "}
        <Link href="/signup" className="text-ink font-semibold hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
