"use server";

import { createClient } from "../lib/supabase/server";

export async function responder(estadoAnterior, formData) {
  const questaoId = Number(formData.get("questao_id"));
  const alternativa = formData.get("alternativa");

  if (!alternativa) {
    return { erro: "Escolha uma alternativa." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("responder_questao", {
    p_questao_id: questaoId,
    p_alternativa: alternativa,
  });

  if (error || !data || data.length === 0) {
    return { erro: "Não foi possível registrar a resposta. Tente novamente." };
  }

  const r = data[0];
  return {
    acertou: r.acertou,
    marcada: alternativa,
    certa: r.resposta_certa,
    explicacao: r.comentario,
  };
}
