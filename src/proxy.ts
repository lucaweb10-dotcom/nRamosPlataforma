import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "./lib/supabase/middleware";

export async function proxy(request: NextRequest) {
  const response = await updateSession(request);

  const url = request.nextUrl.clone();
  const path = url.pathname;

  const hasAuthCookie = request.cookies.getAll().some(c => c.name.includes("-auth-token"));

  if (path.startsWith("/dashboard") || path.startsWith("/sales") || path.startsWith("/settings")) {
    if (!hasAuthCookie) {
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
  }

  if (path === "/login" || path === "/register") {
    if (hasAuthCookie) {
      url.pathname = "/dashboard";
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
