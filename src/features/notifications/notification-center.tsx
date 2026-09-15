"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/async-state";
import { toast } from "@/components/ui/toast";
import {
  notificationListKey,
  useNotificationBadge,
  type Notification,
  type NotificationPage,
} from "@/features/notifications/notification-realtime";
import { WebPushControl } from "@/features/notifications/web-push-control";
import { getBrowserApiClient } from "@/lib/api/client";
import { errorMessage, unwrapApiResult } from "@/lib/api/errors";
import { safeInternalPath } from "@/lib/security/urls";

function updateNotification(
  current: InfiniteData<NotificationPage, number> | undefined,
  updated: Notification,
) {
  if (!current) return current;
  return {
    ...current,
    pages: current.pages.map((page) => ({
      ...page,
      items: page.items.map((item) => (item.id === updated.id ? updated : item)),
    })),
  };
}

export function NotificationCenter() {
  const queryClient = useQueryClient();
  const notifications = useInfiniteQuery({
    queryKey: notificationListKey,
    initialPageParam: 1,
    queryFn: async ({ pageParam }) =>
      unwrapApiResult(
        await getBrowserApiClient().GET("/notifications", {
          params: { query: { page: pageParam } },
        }),
      ),
    getNextPageParam: (lastPage, pages) => {
      const loaded = pages.reduce((total, page) => total + page.items.length, 0);
      return loaded < lastPage.total ? lastPage.page + 1 : undefined;
    },
  });
  const items = notifications.data?.pages.flatMap((page) => page.items) ?? [];
  const unreadItems = items.filter((item) => !item.read);
  useNotificationBadge(unreadItems.length);

  const markRead = useMutation({
    mutationFn: async (id: string) =>
      unwrapApiResult(
        await getBrowserApiClient().PATCH("/notifications/{notificationId}", {
          params: { path: { notificationId: id } },
          body: { read: true },
        }),
      ),
    onSuccess: (updated) =>
      queryClient.setQueryData<InfiniteData<NotificationPage, number>>(
        notificationListKey,
        (current) => updateNotification(current, updated),
      ),
  });
  const markAllRead = useMutation({
    mutationFn: async () =>
      Promise.all(
        unreadItems.map((item) =>
          getBrowserApiClient()
            .PATCH("/notifications/{notificationId}", {
              params: { path: { notificationId: item.id } },
              body: { read: true },
            })
            .then(unwrapApiResult),
        ),
      ),
    onSuccess: (updatedItems) => {
      queryClient.setQueryData<InfiniteData<NotificationPage, number>>(
        notificationListKey,
        (current) => updatedItems.reduce(updateNotification, current),
      );
      toast.success({ id: "notifications-read", title: "All notifications marked read" });
    },
  });

  if (notifications.isPending) {
    return <LoadingState compact title="Loading notifications…" />;
  }
  if (notifications.isError) {
    return (
      <ErrorState
        title="Notifications could not be loaded"
        description={errorMessage(notifications.error)}
        action={{ label: "Try again", onClick: () => void notifications.refetch() }}
      />
    );
  }
  if (!items.length) {
    return (
      <EmptyState
        title="You are caught up."
        description="New notifications from the server will appear here."
      />
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p
          className="text-muted text-sm"
          aria-live="polite"
          aria-label={`${unreadItems.length} unread notifications`}
        >
          <span className="text-ink font-semibold tabular-nums">{unreadItems.length}</span> unread
        </p>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          pending={markAllRead.isPending}
          pendingLabel="Marking read…"
          disabled={!unreadItems.length}
          onClick={() => markAllRead.mutate()}
        >
          Mark all read
        </Button>
      </div>
      <div className="divide-line border-line divide-y border-y">
        {items.map((item) => (
          <article key={item.id} className="grid gap-3 py-5 sm:grid-cols-[1fr_auto] sm:items-start">
            <div className={item.read ? "opacity-70" : ""}>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold">{item.title}</h3>
                {!item.read ? <Badge tone="success">Unread</Badge> : null}
              </div>
              <p className="pretty text-muted mt-1 text-sm">{item.body}</p>
              <p className="text-faint mt-2 text-xs">
                {new Intl.DateTimeFormat(undefined, {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(item.createdAt))}
              </p>
              {item.href ? (
                <Link
                  href={safeInternalPath(item.href, "/account/notifications")}
                  prefetch={false}
                  className="text-accent mt-2 inline-flex min-h-11 items-center text-sm font-semibold hover:underline"
                >
                  Open notification
                </Link>
              ) : null}
            </div>
            {!item.read ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                pending={markRead.isPending && markRead.variables === item.id}
                pendingLabel="Marking read…"
                onClick={() => markRead.mutate(item.id)}
              >
                Mark read
              </Button>
            ) : null}
          </article>
        ))}
      </div>
      {markRead.isError || markAllRead.isError ? (
        <ErrorState
          compact
          title="Read state could not be saved"
          description={errorMessage(markRead.error ?? markAllRead.error)}
        />
      ) : null}
      {notifications.hasNextPage ? (
        <Button
          type="button"
          variant="secondary"
          className="mt-5 w-full"
          pending={notifications.isFetchingNextPage}
          pendingLabel="Loading more…"
          onClick={() => void notifications.fetchNextPage()}
        >
          Load more
        </Button>
      ) : null}
    </div>
  );
}

export function NotificationPreferences() {
  const queryClient = useQueryClient();
  const preferences = useQuery({
    queryKey: ["notifications", "preferences"],
    queryFn: async () =>
      unwrapApiResult(await getBrowserApiClient().GET("/notifications/preferences")),
  });
  const update = useMutation({
    mutationFn: async (body: { emailProduct: boolean; emailSecurity: boolean; inApp: boolean }) =>
      unwrapApiResult(await getBrowserApiClient().PATCH("/notifications/preferences", { body })),
    onSuccess: (data) => {
      queryClient.setQueryData(["notifications", "preferences"], data);
      toast.success({ id: "notification-preferences", title: "Preferences saved" });
    },
  });
  const data = preferences.data;
  if (preferences.isPending) return <LoadingState compact title="Loading preferences…" />;
  if (preferences.isError || !data) {
    return (
      <ErrorState
        compact
        title="Preferences could not be loaded"
        description={errorMessage(preferences.error)}
      />
    );
  }

  const rows = [
    {
      key: "inApp" as const,
      label: "In app",
      description: "Show server-created notifications in the product.",
    },
    {
      key: "emailSecurity" as const,
      label: "Security email",
      description: "Critical account and session security messages.",
    },
    {
      key: "emailProduct" as const,
      label: "Product email",
      description: "Product activity allowed by your consent settings.",
    },
  ];
  return (
    <div className="space-y-8">
      <div className="divide-line border-line divide-y border-y">
        {rows.map((row) => (
          <label key={row.key} className="flex min-h-16 items-center justify-between gap-6 py-3">
            <span>
              <span className="block font-semibold">{row.label}</span>
              <span className="text-muted mt-1 block text-sm">{row.description}</span>
            </span>
            <input
              type="checkbox"
              className="size-5 shrink-0 accent-[var(--accent)]"
              checked={data[row.key]}
              disabled={update.isPending || row.key === "emailSecurity"}
              aria-describedby={`${row.key}-description`}
              onChange={(event) => update.mutate({ ...data, [row.key]: event.target.checked })}
            />
            <span id={`${row.key}-description`} className="sr-only">
              {row.key === "emailSecurity" ? "Required security channel" : row.description}
            </span>
          </label>
        ))}
      </div>
      <WebPushControl />
      {update.isError ? (
        <ErrorState
          compact
          title="Preferences could not be saved"
          description={errorMessage(update.error)}
        />
      ) : null}
    </div>
  );
}
