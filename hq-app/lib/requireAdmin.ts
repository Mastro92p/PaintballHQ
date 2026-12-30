import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { apiError } from "@/lib/utils";

/**
 * Guard for API handlers that change data. Returns an error response when the
 * caller is not a logged-in admin, or null when the request may continue.
 *
 *   const denied = await requireAdmin();
 *   if (denied) return denied;
 */
export async function requireAdmin(): Promise<Response | null> {
  const session = await getServerSession(authOptions);
  if (!session) return apiError("Unauthorized", 401);
  if (session.user?.role !== "admin") return apiError("Forbidden", 403);
  return null;
}
