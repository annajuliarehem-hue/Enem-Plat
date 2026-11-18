"use server";

import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

export async function entrar(formData) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("senha") ?? ""),
  });

  if (error) {
    if (
      error.code === "email_not_confirmed" ||
      /not confirmed/i.test(error.message ?? "")
    ) {
      redirect("/login?erro=nao-confirmado");
    }
    redirect("/login?erro=login");
  }

  redirect("/");
}

export async function criarConta(formData) {
  const email = String(formData.get("email") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");

  if (senha.length < 8) redirect("/login?erro=senha-curta");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password: senha });

  if (error) redirect("/login?erro=cadastro");

  // Sem confirmação de e-mail ativa, a sessão já existe e vamos direto ao nivelamento
  if (data.session) redirect("/nivelamento");

  redirect("/login?aviso=confirmar");
}

export async function reenviarConfirmacao(formData) {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) redirect("/login?erro=cadastro");

  const supabase = await createClient();
  await supabase.auth.resend({ type: "signup", email });

  redirect("/login?aviso=confirmar");
}

export async function sair() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
