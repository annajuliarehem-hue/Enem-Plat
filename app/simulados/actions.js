"use server";

import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

export async function criarSimulado(formData) {
  const qtd = Number(formData.get("qtd"));
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("criar_simulado", { p_qtd: qtd });

  if (error) {
    const andamento = error.message.includes("em andamento");
    redirect(`/simulados?erro=${andamento ? "andamento" : "criar"}`);
  }

  redirect(`/simulados/${data}`);
}

export async function salvarResposta(simuladoId, ordem, alternativa) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("salvar_resposta_simulado", {
    p_simulado_id: Number(simuladoId),
    p_ordem: Number(ordem),
    p_alternativa: String(alternativa),
  });
  return { ok: !error };
}

export async function finalizarSimulado(formData) {
  const id = Number(formData.get("simulado_id"));

  const respostas = [];
  for (const [chave, valor] of formData.entries()) {
    if (chave.startsWith("q-")) {
      respostas.push({ ordem: Number(chave.slice(2)), alternativa: String(valor) });
    }
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("finalizar_simulado", {
    p_simulado_id: id,
    p_respostas: respostas,
  });

  if (error) redirect(`/simulados/${id}?erro=1`);
  redirect(`/simulados/${id}`);
}
