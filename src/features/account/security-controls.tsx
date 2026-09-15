"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { getBrowserApiClient } from "@/lib/api/client";
import { errorMessage, unwrapApiResult } from "@/lib/api/errors";
import { replaceDocument } from "@/lib/navigation/document-navigation";

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password."),
  newPassword: z.string().min(12, "Use at least 12 characters."),
});

export function PasswordChangeForm() {
  const [status, setStatus] = useState<string | null>(null);
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof passwordSchema>>({ resolver: zodResolver(passwordSchema) });
  const onSubmit = handleSubmit(async (values) => {
    setStatus(null);
    try {
      unwrapApiResult(await getBrowserApiClient().POST("/auth/password", { body: values }));
      reset();
      setStatus("Password changed. Other sessions may need to log in again.");
    } catch (error) {
      setStatus(errorMessage(error));
    }
  });
  return (
    <form onSubmit={onSubmit} className="grid max-w-xl gap-5" noValidate>
      <Field
        id="current-password"
        label="Current password"
        required
        error={errors.currentPassword?.message}
      >
        <Input
          id="current-password"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.currentPassword)}
          aria-describedby={errors.currentPassword ? "current-password-error" : undefined}
          {...register("currentPassword")}
        />
      </Field>
      <Field id="new-password" label="New password" required error={errors.newPassword?.message}>
        <Input
          id="new-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.newPassword)}
          aria-describedby={errors.newPassword ? "new-password-error" : undefined}
          {...register("newPassword")}
        />
      </Field>
      {status ? (
        <p className="text-muted text-sm" role="status">
          {status}
        </p>
      ) : null}
      <div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Changing…" : "Change password"}
        </Button>
      </div>
    </form>
  );
}

export function SessionManager() {
  const queryClient = useQueryClient();
  const sessions = useQuery({
    queryKey: ["auth", "sessions"],
    queryFn: async () => unwrapApiResult(await getBrowserApiClient().GET("/auth/sessions")),
  });
  const revoke = useMutation({
    mutationFn: async (sessionId: string) =>
      unwrapApiResult(
        await getBrowserApiClient().DELETE("/auth/sessions/{sessionId}", {
          params: { path: { sessionId } },
        }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["auth", "sessions"] }),
  });

  if (sessions.isPending)
    return (
      <p className="text-muted text-sm" role="status">
        Loading sessions…
      </p>
    );
  if (sessions.isError)
    return (
      <p className="text-danger text-sm" role="alert">
        {errorMessage(sessions.error)}
      </p>
    );
  return (
    <div className="divide-line border-line divide-y border-y">
      {sessions.data.map((session) => (
        <div
          key={session.id}
          className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="font-semibold">
              {session.device ?? "Unknown device"}
              {session.current ? " (this device)" : ""}
            </p>
            <p className="text-muted mt-1 text-sm">
              Last active{" "}
              {new Intl.DateTimeFormat(undefined, {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(session.lastSeenAt))}
            </p>
          </div>
          {!session.current ? (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => revoke.mutate(session.id)}
              disabled={revoke.isPending}
            >
              Revoke session
            </Button>
          ) : null}
        </div>
      ))}
      {revoke.isError ? (
        <p className="text-danger py-3 text-sm" role="alert">
          {errorMessage(revoke.error)}
        </p>
      ) : null}
    </div>
  );
}

export function DeleteAccountControl() {
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  async function removeAccount() {
    if (confirmation !== "DELETE") return;
    setPending(true);
    setError(null);
    try {
      unwrapApiResult(
        await getBrowserApiClient().DELETE("/auth/account", { body: { confirmation: "DELETE" } }),
      );
      replaceDocument("/");
    } catch (caught) {
      setError(errorMessage(caught));
      setPending(false);
    }
  }
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="danger">
          Delete account
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Delete this account?</DialogTitle>
        <DialogDescription>
          The server will schedule deletion of the account and its product data. This action cannot
          be undone.
        </DialogDescription>
        <div className="mt-5 grid gap-4">
          <Field id="delete-confirmation" label="Type DELETE to confirm">
            <Input
              id="delete-confirmation"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              autoComplete="off"
            />
          </Field>
          {error ? (
            <p className="text-danger text-sm" role="alert">
              {error}
            </p>
          ) : null}
          <Button
            type="button"
            variant="danger"
            disabled={confirmation !== "DELETE" || pending}
            onClick={() => void removeAccount()}
          >
            {pending ? "Deleting…" : "Delete account permanently"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
