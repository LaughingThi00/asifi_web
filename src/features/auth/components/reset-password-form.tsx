"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { getBrowserApiClient } from "@/lib/api/client";
import { errorMessage, unwrapApiResult } from "@/lib/api/errors";
import { trackEvent } from "@/lib/analytics/events";

const schema = z
  .object({ password: z.string().min(12, "Use at least 12 characters."), confirmation: z.string() })
  .refine((value) => value.password === value.confirmation, {
    path: ["confirmation"],
    message: "Passwords do not match.",
  });
type FormValues = z.infer<typeof schema>;

export function ResetPasswordForm({ token }: { token?: string | undefined }) {
  const [complete, setComplete] = useState(false);
  const [formError, setFormError] = useState<string | null>(
    token ? null : "This reset link is missing its token. Request a new link.",
  );
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async ({ password }) => {
    if (!token) return;
    setFormError(null);
    try {
      unwrapApiResult(
        await getBrowserApiClient().POST("/auth/reset-password", { body: { token, password } }),
      );
      trackEvent("auth_form_submitted", { flow: "reset_password" });
      setComplete(true);
    } catch (error) {
      setFormError(errorMessage(error));
    }
  });

  if (complete)
    return (
      <div className="grid gap-4">
        <p className="text-sm" role="status">
          Password changed. You can now log in.
        </p>
        <Button asChild>
          <Link href="/login">Log in</Link>
        </Button>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      <Field id="password" label="New password" required error={errors.password?.message}>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
          {...register("password")}
        />
      </Field>
      <Field
        id="confirmation"
        label="Confirm password"
        required
        error={errors.confirmation?.message}
      >
        <Input
          id="confirmation"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.confirmation)}
          aria-describedby={errors.confirmation ? "confirmation-error" : undefined}
          {...register("confirmation")}
        />
      </Field>
      {formError ? (
        <p className="bg-danger/10 text-danger rounded-md p-3 text-sm" role="alert">
          {formError}
        </p>
      ) : null}
      <Button type="submit" disabled={isSubmitting || !token}>
        {isSubmitting ? "Changing password…" : "Change password"}
      </Button>
    </form>
  );
}
