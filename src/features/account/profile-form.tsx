"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { getBrowserApiClient } from "@/lib/api/client";
import { errorMessage, unwrapApiResult } from "@/lib/api/errors";

const schema = z.object({ name: z.string().trim().min(2, "Enter at least 2 characters.") });
type FormValues = z.infer<typeof schema>;

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ defaultValues: { name }, resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async (values) => {
    setStatus(null);
    try {
      unwrapApiResult(await getBrowserApiClient().PATCH("/users/me", { body: values }));
      setStatus("Profile saved.");
      router.refresh();
    } catch (error) {
      setStatus(errorMessage(error));
    }
  });

  return (
    <form onSubmit={onSubmit} className="grid max-w-xl gap-5" noValidate>
      <Field id="name" label="Display name" required error={errors.name?.message}>
        <Input
          id="name"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "name-error" : undefined}
          {...register("name")}
        />
      </Field>
      <Field
        id="profile-email"
        label="Email"
        hint="Change and verification rules are owned by the server."
      >
        <Input
          id="profile-email"
          type="email"
          value={email}
          readOnly
          aria-describedby="profile-email-hint"
        />
      </Field>
      {status ? (
        <p className="text-muted text-sm" role="status">
          {status}
        </p>
      ) : null}
      <div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save profile"}
        </Button>
      </div>
    </form>
  );
}
