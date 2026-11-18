"use server";

import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import { moduloPorSlug } from "../../lib/nivelamento";

export async function concluirNivelamento(formData) {
  const m = moduloPorSlug(String(formData.get("modulo") ?? ""));
  if (!m) redirect("/nivelamento?erro=falha");

  const respostas = [];
  for (const [chave, valor] of formData.entries()) {
    if (chave.startsWith("q-")) {
      respostas.push({
        questao_id: Number(chave.slice(2)),
        alternativa: String(valor),
      });
    }
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("concluir_nivelamento", {
    p_disciplina: m.disciplina,
    p_respostas: respostas,
  });

  if (error) {
    let codigo = "falha";
    if (error.message.includes("já concluído")) codigo = "ja";
    else if (error.message.includes("Nenhuma questão")) codigo = "vazio";
    redirect(`/nivelamento?erro=${codigo}`);
  }

  redirect(`/nivelamento?concluido=${m.slug}`);
}
