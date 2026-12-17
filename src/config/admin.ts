import type { LucideIcon } from "lucide-react";
import { Bell, Images, Mail, Users } from "lucide-react";

export type AdminModule = {
  slug: string;
  label: string;
  description: string;
  icon: LucideIcon;
  columns: readonly string[];
};

export const adminModules: readonly AdminModule[] = [
  {
    slug: "resources",
    label: "Tài nguyên",
    description: "Bài đăng, media, tags và trạng thái xuất bản.",
    icon: Images,
    columns: ["Tài nguyên", "Thể loại", "Trạng thái", "Cập nhật"],
  },
  {
    slug: "messages",
    label: "Tin nhắn",
    description: "Yêu cầu liên hệ đang chờ và đã xử lý.",
    icon: Mail,
    columns: ["Người gửi", "Mã", "Trạng thái", "Thời gian"],
  },
  {
    slug: "users",
    label: "Tài khoản",
    description: "Tài khoản, trạng thái và phân quyền.",
    icon: Users,
    columns: ["Tài khoản", "Trạng thái", "Tạo lúc", "Thao tác"],
  },
  {
    slug: "notifications",
    label: "Thông báo",
    description: "Thông báo mới từ hộp thư.",
    icon: Bell,
    columns: [],
  },
];

export function getAdminModule(slug: string): AdminModule | undefined {
  return adminModules.find((module) => module.slug === slug);
}
