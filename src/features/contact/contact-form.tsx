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
  name: z.string().trim().min(2, "Nhập tên hoặc biệt danh."),
  email: z.email("Nhập email hợp lệ."),
  resourceCode: z
    .string()
    .trim()
    .regex(/^ASN-[0-9]{6}$/i, "Mã có dạng ASN-000001.")
    .or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(5, "Viết lời nhắn ngắn từ 5 ký tự.")
    .max(1000, "Giữ lời nhắn dưới 1.000 ký tự."),
});
type Values = z.infer<typeof schema>;

export function ContactForm({ initialResourceCode = "" }: { initialResourceCode?: string }) {
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstile = useRef<TurnstileFieldHandle>(null);
  const [status, setStatus] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { resourceCode: initialResourceCode },
  });

  const submit = async (values: Values) => {
    if (config.security.turnstileEnabled && !turnstileToken) {
      setStatus({ kind: "error", message: "Hoàn tất kiểm tra bảo mật rồi thử lại." });
      return;
    }
    setStatus(null);
    try {
      unwrapApiResult(
        await getBrowserApiClient().POST("/contact", {
          body: {
            name: values.name,
            email: values.email,
            message: values.message,
            ...(values.resourceCode ? { resourceCode: values.resourceCode.toUpperCase() } : {}),
            ...(turnstileToken ? { turnstileToken } : {}),
          },
        }),
      );
      reset();
      setStatus({ kind: "success", message: "Đã gửi lời nhắn. Admin sẽ phản hồi qua email." });
    } catch (error) {
      setStatus({ kind: "error", message: errorMessage(error) });
    } finally {
      turnstile.current?.reset();
    }
  };

  return (
    <form onSubmit={(event) => void handleSubmit(submit)(event)} className="grid gap-5" noValidate>
      <Field id="contact-name" label="Tên hoặc biệt danh" required error={errors.name?.message}>
        <Input
          id="contact-name"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          {...register("name")}
          className="bg-subtle rounded-none border-0 shadow-none"
        />
      </Field>
      <Field id="contact-email" label="Email liên hệ" required error={errors.email?.message}>
        <Input
          id="contact-email"
          type="email"
          autoComplete="email"
          inputMode="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          {...register("email")}
          className="bg-subtle rounded-none border-0 shadow-none"
        />
      </Field>
      <Field
        id="contact-resource"
        label="Mã tài nguyên"
        error={errors.resourceCode?.message}
        hint="Ví dụ: ASN-000001"
      >
        <Input
          id="contact-resource"
          autoCapitalize="characters"
          placeholder="ASN-000001"
          aria-invalid={Boolean(errors.resourceCode)}
          aria-describedby={
            errors.resourceCode ? "contact-resource-error" : "contact-resource-hint"
          }
          {...register("resourceCode")}
          className="bg-subtle rounded-none border-0 font-mono uppercase shadow-none"
        />
      </Field>
      <Field id="contact-message" label="Lời nhắn" required error={errors.message?.message}>
        <Textarea
          id="contact-message"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          {...register("message")}
          className="bg-subtle rounded-none border-0"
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
          {isSubmitting ? "Đang gửi…" : "Gửi lời nhắn"}
        </Button>
      </div>
    </form>
  );
}
