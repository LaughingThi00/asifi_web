import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BadgeDollarSign,
  Building2,
  CreditCard,
  FileWarning,
  Flag,
  Gauge,
  HeartPulse,
  Images,
  KeyRound,
  ListChecks,
  ReceiptText,
  Settings2,
  ShieldCheck,
  Users,
  Webhook,
} from "lucide-react";

export type AdminModule = {
  slug: string;
  label: string;
  description: string;
  icon: LucideIcon;
  columns: readonly string[];
};

export const adminModules: readonly AdminModule[] = [
  {
    slug: "users",
    label: "Users",
    description: "Accounts, status, and access review.",
    icon: Users,
    columns: ["User", "Status", "Created", "Actions"],
  },
  {
    slug: "roles",
    label: "Roles",
    description: "Server-defined role assignments.",
    icon: ShieldCheck,
    columns: ["Role", "Members", "Updated", "Actions"],
  },
  {
    slug: "permissions",
    label: "Permissions",
    description: "Permission catalog returned by the server.",
    icon: KeyRound,
    columns: ["Permission", "Scope", "Used by", "Updated"],
  },
  {
    slug: "plans",
    label: "Plans",
    description: "Plan display and entitlement mapping.",
    icon: BadgeDollarSign,
    columns: ["Plan", "Billing", "Status", "Actions"],
  },
  {
    slug: "entitlements",
    label: "Plan entitlements",
    description: "Limits and capabilities for each plan.",
    icon: ListChecks,
    columns: ["Entitlement", "Plan", "Limit", "Updated"],
  },
  {
    slug: "action-prices",
    label: "Action prices",
    description: "Credit costs enforced by the server.",
    icon: Gauge,
    columns: ["Action", "Cost", "Status", "Updated"],
  },
  {
    slug: "payments",
    label: "Payments",
    description: "Provider-neutral payment status.",
    icon: CreditCard,
    columns: ["Payment", "Provider", "Amount", "Status"],
  },
  {
    slug: "subscriptions",
    label: "Subscriptions",
    description: "Renewal and cancellation state.",
    icon: ReceiptText,
    columns: ["Subscription", "Owner", "Period", "Status"],
  },
  {
    slug: "transactions",
    label: "Transactions",
    description: "Auditable provider transactions.",
    icon: Activity,
    columns: ["Transaction", "Provider", "Time", "Status"],
  },
  {
    slug: "reports",
    label: "Moderation",
    description: "Violation reports and review queue.",
    icon: FileWarning,
    columns: ["Report", "Target", "Priority", "Status"],
  },
  {
    slug: "media",
    label: "Media",
    description: "Authorized assets and processing status.",
    icon: Images,
    columns: ["Media", "Owner", "Type", "Status"],
  },
  {
    slug: "organizations",
    label: "Organizations",
    description: "Teams, members, and billing owners.",
    icon: Building2,
    columns: ["Organization", "Members", "Plan", "Status"],
  },
  {
    slug: "system",
    label: "System config",
    description: "Safe, server-owned operational settings.",
    icon: Settings2,
    columns: ["Setting", "Environment", "Updated", "Actions"],
  },
  {
    slug: "feature-flags",
    label: "Feature flags",
    description: "Rollout state and targeting summary.",
    icon: Flag,
    columns: ["Flag", "Rollout", "Environment", "Updated"],
  },
  {
    slug: "audit-logs",
    label: "Audit logs",
    description: "Who changed what and when.",
    icon: ListChecks,
    columns: ["Actor", "Action", "Target", "Time"],
  },
  {
    slug: "webhook-events",
    label: "Webhook events",
    description: "Delivery attempts and provider errors.",
    icon: Webhook,
    columns: ["Event", "Provider", "Attempts", "Status"],
  },
  {
    slug: "health",
    label: "Health",
    description: "Backend and integration readiness.",
    icon: HeartPulse,
    columns: ["Integration", "Latency", "Checked", "Status"],
  },
];

export function getAdminModule(slug: string): AdminModule | undefined {
  return adminModules.find((module) => module.slug === slug);
}
