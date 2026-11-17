import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import { imagensPorQuestao } from "../../lib/imagens";
import QuestaoCard from "../QuestaoCard";
import CamposFiltro from "../CamposFiltro";

export default async function Estudar({ searchParams }) {
  const sp = await searchParams;

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { data: assuntosBanco } = await supabase
    .from("assuntos")
    .select("id, disciplina, nome")
    .order("disciplina")
    .order("nome");
  const assuntos = assuntosBanco ?? [];
  const disciplinas = [...new Set(assuntos.map((a) => a.disciplina))];

  const assuntoId = assuntos.some((a) => String(a.id) === sp.assunto)
    ? Number(sp.assunto)
    : null;
  const disciplina =
    !assuntoId && disciplinas.includes(sp.disciplina) ? sp.disciplina : null;
  const dificuldade = ["facil", "media", "dificil"].includes(sp.dificuldade)
    ? sp.dificuldade
    : null;
  const tipo = ["novas", "erradas"].includes(sp.tipo) ? sp.tipo : "todas";

  const params = new URLSearchParams();
  if (assuntoId) params.set("assunto", String(assuntoId));
  if (disciplina) params.set("disciplina", disciplina);
  if (dificuldade) params.set("dificuldade", dificuldade);
  if (tipo !== "todas") params.set("tipo", tipo);
  const proximaHref = "/estudar" + (params.toString() ? `?${params.toString()}` : "");

  const { data: sugestao } = await supabase.rpc("proxima_questao", {
    p_disciplina: disciplina,
    p_assunto_id: assuntoId,
    p_dificuldade: dificuldade,
    p_tipo: tipo,
  });
  const escolhida = sugestao?.[0];

  let questao = null;
  let imagens = [];
  if (escolhida) {
    const { data: q } = await supabase
      .from("questoes")
      .select("id, enunciado, alt_a, alt_b, alt_c, alt_d, alt_e, assuntos(nome, disciplina)")
      .eq("id", escolhida.questao_id)
      .single();
    questao = q;
    if (q) {
      const mapa = await imagensPorQuestao(supabase, [q.id]);
      imagens = mapa.get(q.id) ?? [];
    }
  }

  return (
    <main style={{ padding: "40px", fontFamily: "sans-serif", maxWidth: "700px" }}>
      <h1>Estudar</h1>
      <p>
        <a href="/">← Início</a>
      </p>

      <details open={Boolean(params.toString())} style={{ marginBottom: "24px" }}>
        <summary>Filtro de questões</summary>
        <form method="get" action="/estudar" style={{ marginTop: "12px" }}>
          <CamposFiltro
            assuntos={assuntos}
            valores={{ disciplina, assunto: assuntoId, dificuldade, tipo }}
          />
          <button type="submit">Aplicar filtro</button>{" "}
          <a href="/estudar">Limpar filtro</a>
        </form>
      </details>

      {questao ? (
        <>
          <p style={{ fontSize: "14px", color: "#555" }}>
            Por que esta questão? {escolhida.motivo}
          </p>
          <QuestaoCard
            key={questao.id}
            questao={questao}
            proximaHref={proximaHref}
            imagens={imagens}
          />
        </>
      ) : (
        <p>
          Nenhuma questão encontrada
          {params.toString() ? " com esse filtro" : " disponível"}.
        </p>
      )}
    </main>
  );
}
