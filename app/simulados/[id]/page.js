import { notFound, redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";
import { imagensPorQuestao } from "../../../lib/imagens";
import { finalizarSimulado } from "../actions";
import ImagensQuestao from "../../ImagensQuestao";
import Opcoes from "./Opcoes";
import BotaoFinalizar from "./BotaoFinalizar";

const LETRAS = ["A", "B", "C", "D", "E"];

export default async function Simulado({ params, searchParams }) {
  const { id } = await params;
  const { erro } = await searchParams;
  const simuladoId = Number(id);
  if (!Number.isInteger(simuladoId)) notFound();

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { data: simulado } = await supabase
    .from("simulados")
    .select("id, finalizado_em")
    .eq("id", simuladoId)
    .maybeSingle();
  if (!simulado) notFound();

  const estilo = { padding: "40px", fontFamily: "sans-serif", maxWidth: "700px" };

  // ---------- Resultado (simulado finalizado) ----------
  if (simulado.finalizado_em) {
    const { data: itens } = await supabase.rpc("resultado_simulado", {
      p_simulado_id: simuladoId,
    });
    const lista = itens ?? [];
    const acertos = lista.filter((i) => i.correta).length;
    const emBranco = lista.filter((i) => !i.marcada).length;
    const imagens = await imagensPorQuestao(
      supabase,
      lista.map((q) => q.questao_id)
    );

    return (
      <main style={estilo}>
        <h1>Resultado do simulado</h1>
        <p>
          <a href="/simulados">← Simulados</a>
        </p>
        <p>
          <strong>
            {acertos} de {lista.length} acertos
          </strong>
          {emBranco > 0 && ` (${emBranco} em branco)`}
        </p>

        {lista.map((q) => (
          <section key={q.ordem} style={{ marginBottom: "28px" }}>
            <small>
              Questão {q.ordem} · {q.disciplina} · {q.assunto}
            </small>
            <p>
              <strong>{q.enunciado}</strong>
            </p>
            <ImagensQuestao imagens={imagens.get(q.questao_id) ?? []} />
            <ul style={{ listStyle: "none", padding: 0 }}>
              {LETRAS.map((l) => {
                const texto = q[`alt_${l.toLowerCase()}`];
                const certa = l === q.gabarito;
                const errada = l === q.marcada && !certa;
                return (
                  <li
                    key={l}
                    style={{
                      fontWeight: certa ? "bold" : "normal",
                      color: certa ? "#2e7d32" : errada ? "crimson" : "inherit",
                    }}
                  >
                    {l}) {texto}
                    {certa && " ✔ (gabarito)"}
                    {l === q.marcada && " ← sua resposta"}
                  </li>
                );
              })}
            </ul>
            {!q.marcada && <p style={{ color: "#a15c00" }}>Você deixou em branco.</p>}
            {q.explicacao && <p>{q.explicacao}</p>}
          </section>
        ))}
      </main>
    );
  }

  // ---------- Prova (simulado em andamento) ----------
  const { data: itens } = await supabase
    .from("simulado_itens")
    .select("ordem, questao_id, alternativa")
    .eq("simulado_id", simuladoId)
    .order("ordem");

  const ids = (itens ?? []).map((i) => i.questao_id);
  const { data: questoes } = await supabase
    .from("questoes")
    .select("id, enunciado, alt_a, alt_b, alt_c, alt_d, alt_e, assuntos(disciplina)")
    .in("id", ids);

  const porId = new Map((questoes ?? []).map((q) => [q.id, q]));
  const imagens = await imagensPorQuestao(supabase, ids);

  return (
    <main style={estilo}>
      <h1>Simulado em andamento</h1>
      <p>
        <a href="/simulados">← Simulados</a>
      </p>
      <p style={{ fontSize: "14px", color: "#555" }}>
        Cada resposta é salva ao ser marcada, e você pode sair e voltar depois. A
        correção só aparece ao clicar em Finalizar, no fim da página.
      </p>
      {erro && (
        <p style={{ color: "crimson" }}>
          Não foi possível finalizar. Tente novamente.
        </p>
      )}

      <form action={finalizarSimulado}>
        <input type="hidden" name="simulado_id" value={simuladoId} />
        {(itens ?? []).map((item) => {
          const q = porId.get(item.questao_id);
          if (!q) return null;
          return (
            <section key={item.ordem} style={{ marginBottom: "28px" }}>
              <small>
                Questão {item.ordem} · {q.assuntos?.disciplina}
              </small>
              <p>
                <strong>{q.enunciado}</strong>
              </p>
              <ImagensQuestao imagens={imagens.get(q.id) ?? []} />
              <Opcoes
                simuladoId={simuladoId}
                ordem={item.ordem}
                inicial={item.alternativa}
                alternativas={LETRAS.map((l) => [l, q[`alt_${l.toLowerCase()}`]])}
              />
            </section>
          );
        })}
        <BotaoFinalizar ordens={(itens ?? []).map((i) => i.ordem)} />
      </form>
    </main>
  );
}
