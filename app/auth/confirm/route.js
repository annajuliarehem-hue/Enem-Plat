import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";

const TIPOS = ["signup", "email", "recovery", "invite", "magiclink", "email_change"];

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const nextParam = searchParams.get("next") ?? "/";

  // Só aceita caminhos internos do próprio site (evita redirecionamento malicioso)
  const next =
    nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/";

  if (token_hash && TIPOS.includes(type)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });
    if (!error) {
      return NextResponse.redirect(new URL(next, origin));
    }
  }

  return NextResponse.redirect(new URL("/login?erro=confirmacao", origin));
}
