import { describe, expect, it } from "vitest";
import { canonicalUrl, createPageMetadata, isNoIndexPath } from "@/lib/seo/metadata";

describe("SEO helpers", () => {
  it("normalizes canonical URLs without tracking parameters or trailing slashes", () => {
    expect(canonicalUrl("/features/?utm_source=test#details")).toBe(
      "http://127.0.0.1:3000/features",
    );
    expect(canonicalUrl("https://attacker.example/path")).toBe("http://127.0.0.1:3000/");
  });

  it("applies noindex to private route families", () => {
    expect(isNoIndexPath("/account/profile")).toBe(true);
    expect(isNoIndexPath("/admin/users/1")).toBe(true);
    expect(isNoIndexPath("/features")).toBe(false);
  });

  it("maps title, canonical, robots, and social image metadata", () => {
    const metadata = createPageMetadata({ title: "Features", path: "/features?sort=new" });
    expect(metadata.title).toBe("Features");
    expect(metadata.alternates?.canonical).toBe("http://127.0.0.1:3000/features");
    expect(metadata.robots).toEqual({ index: true, follow: true });
    expect(metadata.openGraph?.title).toBe("Features | Asianature");
    expect((metadata.twitter as { card?: string } | undefined)?.card).toBe("summary_large_image");
  });
});
