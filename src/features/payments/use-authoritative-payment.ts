"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Socket } from "socket.io-client";
import { useEffect, useRef, useState } from "react";
import { config } from "@/config/config";
import { getPayment } from "@/features/payments/api";

type RealtimeState = "connecting" | "connected" | "fallback";
type ConfirmationSource = "realtime" | "polling" | null;

type PaymentStatusEvent = {
  paymentId: string;
  status: string;
};

function isPaymentStatusEvent(value: unknown): value is PaymentStatusEvent {
  return (
    typeof value === "object" &&
    value !== null &&
    "paymentId" in value &&
    typeof value.paymentId === "string" &&
    "status" in value &&
    typeof value.status === "string"
  );
}

/**
 * Socket.IO is only a low-latency invalidation hint. The REST response remains
 * authoritative and is also the recovery path when realtime is unavailable.
 */
export function useAuthoritativePayment(paymentId: string) {
  const queryClient = useQueryClient();
  const realtimeHint = useRef(false);
  const [realtimeState, setRealtimeState] = useState<RealtimeState>("connecting");
  const [confirmationSource, setConfirmationSource] = useState<ConfirmationSource>(null);
  const payment = useQuery({
    queryKey: ["payment", paymentId],
    queryFn: () => getPayment(paymentId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status && status !== "pending") return false;
      return typeof document === "undefined" || document.visibilityState === "visible"
        ? 3_000
        : false;
    },
    refetchIntervalInBackground: false,
  });

  const status = payment.data?.status;

  useEffect(() => {
    if (status === "succeeded" && confirmationSource === null) {
      setConfirmationSource(realtimeHint.current ? "realtime" : "polling");
    }
  }, [confirmationSource, status]);

  useEffect(() => {
    if (status && status !== "pending") return;
    if (typeof window.WebSocket === "undefined") return;

    let stopped = false;
    let socket: Socket | undefined;

    void import("socket.io-client")
      .then(({ io }) => {
        if (stopped) return;
        socket = io(`${config.api.origin}/payments`, {
          withCredentials: true,
          transports: ["websocket"],
          reconnectionDelay: 1_000,
          reconnectionDelayMax: 10_000,
        });
        socket.on("connect", () => setRealtimeState("connected"));
        socket.on("connect_error", () => setRealtimeState("fallback"));
        socket.on("payment.status.changed", (event: unknown) => {
          if (!isPaymentStatusEvent(event) || event.paymentId !== paymentId) return;
          realtimeHint.current = true;
          void queryClient.invalidateQueries({ queryKey: ["payment", paymentId], exact: true });
        });
      })
      .catch(() => setRealtimeState("fallback"));

    return () => {
      stopped = true;
      socket?.disconnect();
    };
  }, [paymentId, queryClient, status]);

  return { payment, realtimeState, confirmationSource };
}
