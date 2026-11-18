"use server";

import { createClient } from "../../../lib/supabase/server";
import { lerCsv } from "../../../lib/csv";

const COLUNAS = [
  "disciplina", "assunto", "ano_prova", "dificuldade", "habilidade",
  "enunciado", "alt_a", "alt_b", "alt_c", "alt_d", "alt_e",
  "gabarito", "explicacao", "origem",
  "imagem1", "legenda1", "imagem2", "legenda2",
];

const OBRIGATORIAS = [
  "disciplina", "assunto", "enunciado", "alt_a", "alt_b", "alt_c",
  "alt_d", "alt_e", "gabarito", "origem",
];

export async function importarQuestoes(estado, formData) {
  let texto = "";
  const arquivo = formData.get("arquivo");
  if (arquivo && typeof arquivo === "object" && arquivo.size > 0) {
    texto = await arquivo.text();
  } else {
    texto = String(formData.get("texto") ?? "");
  }

  if (texto.trim() === "") {
    return { erro: "Envie um arquivo CSV ou cole o conteúdo no campo de texto." };
  }
  if (texto.length > 900000) {
    return { erro: "Arquivo grande demais. Divida em partes menores." };
  }

  const linhas = lerCsv(texto);
  if (linhas.length < 2) {
    return { erro: "O arquivo precisa ter o cabeçalho e ao menos uma questão." };
  }

  const cabecalho = linhas[0].map((h) => h.trim().toLowerCase());
  const faltando = OBRIGATORIAS.filter((c) => !cabecalho.includes(c));
  if (faltando.length > 0) {
    return { erro: `Faltam colunas no cabeçalho: ${faltando.join(", ")}.` };
  }

  const dados = linhas.slice(1).map((l) => {
    const obj = {};
    COLUNAS.forEach((c) => {
      const i = cabecalho.indexOf(c);
      obj[c] = i >= 0 ? (l[i] ?? "") : "";
    });
    return obj;
  });

  if (dados.length > 300) {
    return { erro: "Máximo de 300 questões por arquivo." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_importar_questoes", {
    p_linhas: dados,
  });

  if (error) {
    const m = error.message ?? "";
    return {
      erro: m.startsWith("ADM: ")
        ? m.slice(5)
        : "Não foi possível importar. Tente novamente.",
    };
  }

  const resultados = data ?? [];
  return {
    total: resultados.length,
    importadas: resultados.filter((r) => r.ok).length,
    falhas: resultados
      .filter((r) => !r.ok)
      .map((r) => ({ linha: r.linha + 1, mensagem: r.mensagem })),
  };
}
