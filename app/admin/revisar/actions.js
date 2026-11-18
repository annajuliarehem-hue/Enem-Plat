"use server";

import { redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";

function textoErro(error) {
  const m = error?.message ?? "";
  return m.startsWith("ADM: ")
    ? m.slice(5)
    : "Não foi possível concluir a ação. Tente novamente.";
}

export async function salvarQuestao(formData) {
  const id = Number(formData.get("id"));
  const acao = String(formData.get("acao") ?? "salvar");
  const lista = formData.get("lista") === "revisada" ? "revisada" : "rascunho";
  const pagina =
    Math.max(1, Number.parseInt(String(formData.get("pagina") ?? "1"), 10) || 1);
  const base = `/admin/revisar?status=${lista}&pagina=${pagina}`;

  const supabase = await createClient();

  if (acao === "descartar") {
    const { error } = await supabase.rpc("admin_excluir_questao", { p_id: id });
    if (error) redirect(`${base}&erro=${encodeURIComponent(textoErro(error))}`);
    redirect(`${base}&ok=descartada`);
  }

  const statusAtual =
    formData.get("status_atual") === "revisada" ? "revisada" : "rascunho";
  const novoStatus =
    acao === "aprovar" ? "revisada" : acao === "voltar" ? "rascunho" : statusAtual;

  const str = (chave) => String(formData.get(chave) ?? "");
  const dif = str("dificuldade");

  const { error } = await supabase.rpc("admin_atualizar_questao", {
    p_id: id,
    p_assunto_id: Number(formData.get("assunto_id")),
    p_dificuldade: dif === "" ? null : Number(dif),
    p_enunciado: str("enunciado"),
    p_alt_a: str("alt_a"),
    p_alt_b: str("alt_b"),
    p_alt_c: str("alt_c"),
    p_alt_d: str("alt_d"),
    p_alt_e: str("alt_e"),
    p_gabarito: str("gabarito"),
    p_explicacao: str("explicacao"),
    p_nivelamento: formData.get("nivelamento") === "on",
    p_status: novoStatus,
  });

  if (error) redirect(`${base}&erro=${encodeURIComponent(textoErro(error))}`);

  const ok = acao === "aprovar" ? "aprovada" : acao === "voltar" ? "voltou" : "salvo";
  redirect(`${base}&ok=${ok}`);
}
