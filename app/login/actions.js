"use server";

import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

export async function entrar(formData) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: formData.get("email"),
    password: formData.get("senha"),
  });
  if (error) redirect("/login?erro=login");
  redirect("/");
}

export async function criarConta(formData) {
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: formData.get("email"),
    password: formData.get("senha"),
  });
  if (error) redirect("/login?erro=cadastro");
  redirect("/nivelamento");
}

export async function sair() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
