import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;

  // When a redirect URL isn't allow-listed, Supabase falls back to the Site URL ("/?code=…").
  // Forward it to the callback so the user still ends up where they started.
  if (pathname === "/" && (searchParams.has("code") || searchParams.has("error_description"))) {
    const callback = request.nextUrl.clone();
    callback.pathname = "/auth/callback";
    return NextResponse.redirect(callback);
  }

  const { response, signedIn } = await updateSession(request);

  if (!signedIn && (pathname === "/app" || /^\/(app|preview)\//.test(pathname))) {
    const signIn = new URL("/", request.url);
    signIn.searchParams.set("signin", "1");
    // An admin page isn't named to someone signed out, not even in the return address.
    const next = pathname.startsWith("/app/admin") ? "/app" : `${pathname}${search}`;
    signIn.searchParams.set("next", next);
    return NextResponse.redirect(signIn);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|fonts/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|ttf|woff2?)$).*)",
  ],
};
