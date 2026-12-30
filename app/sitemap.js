import { connection } from "next/server";
import { openJobs } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export default async function sitemap() {
  await connection();
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/jobs` },
    ...openJobs().map((job) => ({ url: `${SITE_URL}/jobs/${job.id}`, lastModified: job.updated_at })),
  ];
}
