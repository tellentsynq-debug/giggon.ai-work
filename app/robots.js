import { SITE_URL } from "@/lib/site";

export default function robots() {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/dashboard", "/employer"] }, sitemap: `${SITE_URL}/sitemap.xml` };
}
