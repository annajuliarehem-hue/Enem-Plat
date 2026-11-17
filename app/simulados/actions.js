"use server";

import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

export async function criarSimulado(formData) {
  const qtd = Number(formData.get("qtd"));

  const assuntoNum = Number(formData.get("assunto"));
  const assuntoId = Number.isInteger(assuntoNum) && assuntoNum > 0 ? assuntoNum : null;

  const disciplinaTexto = String(formData.get("disciplina") ?? "");
  const disciplina = !assuntoId && disciplinaTexto ? disciplinaTexto : null;

  const dif = String(formData.get("dificuldade") ?? "");
  const dificuldade = ["facil", "media", "dificil"].includes(dif) ? dif : null;

  const t = String(formData.get("tipo") ?? "");
  const tipo = ["novas", "erradas"].includes(t) ? t : "todas";

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("criar_simulado", {
    p_qtd: qtd,
    p_disciplina: disciplina,
    p_assunto_id: assuntoId,
    p_dificuldade: dificuldade,
    p_tipo: tipo,
  });

  if (error) {
    let codigo = "criar";
    if (error.message.includes("em andamento")) codigo = "andamento";
    else if (error.message.includes("Não há questões")) codigo = "vazio";
    redirect(`/simulados?erro=${codigo}`);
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
