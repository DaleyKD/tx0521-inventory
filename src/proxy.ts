import type { NextRequest } from "next/server";
import { neonAuth } from "@/lib/auth";

// Refreshes the session cookie and sends signed-out visitors to the sign-in page.
export default function proxy(request: NextRequest) {
  return neonAuth().middleware({ loginUrl: "/sign-in", publicRoutes: ["/sign-in"] })(request);
}

export const config = {
  matcher: ["/", "/history", "/people", "/items/:path*"],
};
