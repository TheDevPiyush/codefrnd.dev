import { NextResponse, type NextRequest } from "next/server";
import { RETURN_TO_COOKIE, safeReturnTo } from "@/lib/return-to";
import { createClient } from "@/lib/supabase/server";

/**
 * OAuth (GitHub) and magic-link landing route. Exchanges the PKCE `code` for a session cookie,
 * then sends the user back to the page they started sign-in from: `?next=` first, then the
 * `auth_return_to` cookie, then `/`.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const returnTo = safeReturnTo(
    searchParams.get("next") ?? decodeCookie(request.cookies.get(RETURN_TO_COOKIE)?.value),
  );

  let error = searchParams.get("error_description") ?? searchParams.get("error");
  const code = searchParams.get("code");

  if (!error && code) {
    const supabase = await createClient();
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
    if (exchangeError) error = exchangeError.message;
  } else if (!error) {
    error = "Missing sign-in code";
  }

  const destination = new URL(returnTo, request.url);
  if (error) destination.searchParams.set("auth_error", error);

  const response = NextResponse.redirect(destination);
  response.cookies.delete(RETURN_TO_COOKIE);
  return response;
}

function decodeCookie(value: string | undefined): string | null {
  if (!value) return null;
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}
