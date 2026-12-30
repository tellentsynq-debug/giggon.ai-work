import { currentUser } from "@/lib/auth";
import { get } from "@/lib/db";

/** A resume opens for its owner, and for an employer it was sent to. Everyone else gets a 404. */
export async function GET(_, { params }) {
  const user = await currentUser();
  const id = Number((await params).id) || 0;
  const file =
    user &&
    get(
      `SELECT r.name, r.mime, r.data FROM resumes r WHERE r.id = ? AND (r.user_id = ? OR EXISTS (
         SELECT 1 FROM applications a JOIN jobs j ON j.id = a.job_id
         WHERE a.resume_id = r.id AND a.status != 'withdrawn' AND j.employer_id = ?))`,
      id, user.id, user.id,
    );
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(file.data, {
    headers: {
      "Content-Type": file.mime,
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
