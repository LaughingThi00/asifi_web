"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { config } from "@/config/config";
import { TurnstileField, type TurnstileFieldHandle } from "@/features/security/turnstile-field";
import { getBrowserApiClient } from "@/lib/api/client";
import { errorMessage, unwrapApiResult } from "@/lib/api/errors";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name."),
  email: z.email("Enter a valid email address."),
  message: z
    .string()
    .trim()
    .min(10, "Add enough detail for someone to help.")
    .max(5000, "Keep the message under 5,000 characters."),
});
type Values = z.infer<typeof schema>;

export function ContactForm() {
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstile = useRef<TurnstileFieldHandle>(null);
  const [status, setStatus] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const submit = async (values: Values) => {
    if (config.security.turnstileEnabled && !turnstileToken) {
      setStatus({ kind: "error", message: "Complete the security check, then try again." });
      return;
    }
    setStatus(null);
    try {
      unwrapApiResult(
        await getBrowserApiClient().POST("/contact", {
          body: { ...values, ...(turnstileToken ? { turnstileToken } : {}) },
        }),
      );
      reset();
      setStatus({ kind: "success", message: "Message sent. The support team can reply by email." });
    } catch (error) {
      setStatus({ kind: "error", message: errorMessage(error) });
    } finally {
      turnstile.current?.reset();
    }
  };

  return (
    <form onSubmit={(event) => void handleSubmit(submit)(event)} className="grid gap-5" noValidate>
      <Field id="contact-name" label="Name" required error={errors.name?.message}>
        <Input
          id="contact-name"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          {...register("name")}
        />
      </Field>
      <Field id="contact-email" label="Email" required error={errors.email?.message}>
        <Input
          id="contact-email"
          type="email"
          autoComplete="email"
          inputMode="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          {...register("email")}
        />
      </Field>
      <Field id="contact-message" label="Message" required error={errors.message?.message}>
        <Textarea
          id="contact-message"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          {...register("message")}
        />
      </Field>
      <TurnstileField ref={turnstile} action="contact" onTokenChange={setTurnstileToken} />
      {status ? (
        <p
          className={status.kind === "error" ? "text-danger text-sm" : "text-success text-sm"}
          role="status"
        >
          {status.message}
        </p>
      ) : null}
      <div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Sending…" : "Send message"}
        </Button>
      </div>
    </form>
  );
}
