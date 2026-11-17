import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import QuestaoCard from "../QuestaoCard";

export default async function Estudar() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { data: sugestao } = await supabase.rpc("proxima_questao");
  const escolhida = sugestao?.[0];

  let questao = null;
  if (escolhida) {
    const { data: q } = await supabase
      .from("questoes")
      .select("id, enunciado, alt_a, alt_b, alt_c, alt_d, alt_e, assuntos(nome, disciplina)")
      .eq("id", escolhida.questao_id)
      .single();
    questao = q;
  }

  return (
    <main style={{ padding: "40px", fontFamily: "sans-serif", maxWidth: "700px" }}>
      <h1>Estudar</h1>
      <p>
        <a href="/">← Início</a>
      </p>

      {questao ? (
        <>
          <p style={{ fontSize: "14px", color: "#555" }}>
            Por que esta questão? {escolhida.motivo}
          </p>
          <QuestaoCard key={questao.id} questao={questao} proximaHref="/estudar" />
        </>
      ) : (
        <p>Ainda não há questões revisadas disponíveis.</p>
      )}
    </main>
  );
}
