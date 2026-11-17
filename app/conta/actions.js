"use server";

import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

export async function salvarPerfil(formData) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");

  const nome = String(formData.get("nome") ?? "").trim();
  if (nome.length > 40) redirect("/conta?erro=nome");

  const querRanking = formData.get("ranking") === "on";
  if (querRanking && nome === "") redirect("/conta?erro=ranking-sem-nome");

  const anoTexto = String(formData.get("ano_enem") ?? "");
  const ano = ["2027", "2028", "2029", "2030"].includes(anoTexto)
    ? Number(anoTexto)
    : null;

  const { error } = await supabase.from("perfis").upsert({
    user_id: userId,
    nome: nome === "" ? null : nome,
    ano_enem: ano,
    aparece_no_ranking: querRanking,
    atualizado_em: new Date().toISOString(),
  });

  if (error) redirect("/conta?erro=perfil");
  redirect("/conta?ok=perfil");
}

export async function alterarSenha(formData) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const nova = String(formData.get("nova") ?? "");
  const confirmar = String(formData.get("confirmar") ?? "");

  if (nova.length < 6) redirect("/conta?erro=senha-curta");
  if (nova !== confirmar) redirect("/conta?erro=senha-diferente");

  const { error } = await supabase.auth.updateUser({ password: nova });
  if (error) redirect("/conta?erro=senha");

  redirect("/conta?ok=senha");
}
