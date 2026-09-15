"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { getBrowserApiClient } from "@/lib/api/client";
import { errorMessage, unwrapApiResult } from "@/lib/api/errors";

export function UserStatusControl({
  userId,
  currentStatus,
}: {
  userId: string;
  currentStatus: "active" | "suspended" | "pending";
}) {
  const router = useRouter();
  const targetStatus = currentStatus === "suspended" ? "active" : "suspended";
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  async function update() {
    setPending(true);
    setError(null);
    try {
      unwrapApiResult(
        await getBrowserApiClient().PATCH("/admin/users/{userId}", {
          params: { path: { userId } },
          body: { status: targetStatus, reason },
        }),
      );
      setOpen(false);
      setReason("");
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setPending(false);
    }
  }
  const suspending = targetStatus === "suspended";
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant={suspending ? "danger" : "secondary"}>
          {suspending ? "Suspend user" : "Restore user"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>{suspending ? "Suspend this user?" : "Restore this user?"}</DialogTitle>
        <DialogDescription>
          {suspending
            ? "The user will lose access until an administrator restores the account. The server records this action."
            : "The user will regain account access. The server records this action."}
        </DialogDescription>
        <div className="mt-5 grid gap-4">
          <Field
            id="status-reason"
            label="Reason"
            required
            hint="This reason belongs in the audit log."
          >
            <Textarea
              id="status-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </Field>
          {error ? (
            <p className="text-danger text-sm" role="alert">
              {error}
            </p>
          ) : null}
          <Button
            type="button"
            variant={suspending ? "danger" : "primary"}
            disabled={reason.trim().length < 3 || pending}
            onClick={() => void update()}
          >
            {pending ? "Saving…" : suspending ? "Suspend user" : "Restore user"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
