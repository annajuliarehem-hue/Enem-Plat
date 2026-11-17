import { notFound, redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";
import { imagensPorQuestao } from "../../../lib/imagens";
import { finalizarSimulado } from "../actions";
import ImagensQuestao from "../../ImagensQuestao";
import Opcoes from "./Opcoes";
import BotaoFinalizar from "./BotaoFinalizar";

const LETRAS = ["A", "B", "C", "D", "E"];

function nivel(pct) {
  if (pct >= 70) return "ok";
  if (pct >= 40) return "medio";
  return "baixo";
}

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

  // ---------- Resultado (simulado finalizado) ----------
  if (simulado.finalizado_em) {
    const { data: itens } = await supabase.rpc("resultado_simulado", {
      p_simulado_id: simuladoId,
    });
    const lista = itens ?? [];
    const acertos = lista.filter((i) => i.correta).length;
    const emBranco = lista.filter((i) => !i.marcada).length;
    const respondidas = lista.length - emBranco;
    const pct = lista.length > 0 ? Math.round((100 * acertos) / lista.length) : 0;
    const pontos = 50 + 10 * respondidas;
    const imagens = await imagensPorQuestao(
      supabase,
      lista.map((q) => q.questao_id)
    );

    return (
      <main className="pagina" style={{ maxWidth: "760px" }}>
        <div className="cab-pagina">
          <h1>Resultado do simulado</h1>
          <p>
            <a href="/simulados">← Simulados</a>
          </p>
        </div>

        <section className="cartao" style={{ marginBottom: "20px" }}>
          <div className="resumo">
            <div>
              <div className="resumo-pct">{pct}%</div>
              <div className="nota">de acertos</div>
            </div>
            <div style={{ flex: 1, minWidth: "200px" }}>
              <p style={{ margin: "0 0 8px" }}>
                <strong>
                  {acertos} de {lista.length} questões
                </strong>
                {emBranco > 0 && ` · ${emBranco} em branco`}
              </p>
              <div className="barra" aria-hidden="true">
                <span className={nivel(pct)} style={{ width: `${pct}%` }} />
              </div>
              <p className="nota" style={{ marginBottom: 0 }}>
                ⭐ Você ganhou {pontos} pontos neste simulado.
              </p>
            </div>
          </div>
        </section>

        {lista.map((q) => {
          const status = q.correta ? "ok" : q.marcada ? "baixo" : "medio";
          const rotulo = q.correta ? "Acertou" : q.marcada ? "Errou" : "Em branco";
          return (
            <section key={q.ordem} className="cartao" style={{ marginBottom: "12px" }}>
              <div className="q-topo">
                <span className="chip">Questão {q.ordem}</span>
                <span className={`chip ${status}`}>{rotulo}</span>
                <span className="nota">
                  {q.disciplina} · {q.assunto}
                </span>
              </div>
              <p className="enunciado">{q.enunciado}</p>
              <ImagensQuestao imagens={imagens.get(q.questao_id) ?? []} />
              {LETRAS.map((l) => {
                const texto = q[`alt_${l.toLowerCase()}`];
                const certa = l === q.gabarito;
                const errada = l === q.marcada && !certa;
                const tag = [certa && "✔ Gabarito", l === q.marcada && "Sua resposta"]
                  .filter(Boolean)
                  .join(" · ");
                return (
                  <div
                    key={l}
                    className={`opcao-res${certa ? " certa" : errada ? " errada" : ""}`}
                  >
                    <span className="opcao-letra">{l}</span>
                    <span>{texto}</span>
                    {tag && <span className="tag">{tag}</span>}
                  </div>
                );
              })}
              {q.explicacao && (
                <div className="explicacao">
                  <strong>Explicação:</strong> {q.explicacao}
                </div>
              )}
            </section>
          );
        })}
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
    <main className="pagina" style={{ maxWidth: "760px" }}>
      <div className="cab-pagina">
        <h1>Simulado em andamento</h1>
        <p>
          <a href="/simulados">← Simulados</a>
        </p>
      </div>
      <p className="nota" style={{ marginTop: 0 }}>
        Cada resposta é salva ao ser marcada, e você pode sair e voltar depois. A
        correção só aparece ao finalizar.
      </p>
      {erro && (
        <p className="alerta" role="alert">
          Não foi possível finalizar. Tente novamente.
        </p>
      )}

      <form action={finalizarSimulado}>
        <input type="hidden" name="simulado_id" value={simuladoId} />
        {(itens ?? []).map((item) => {
          const q = porId.get(item.questao_id);
          if (!q) return null;
          return (
            <section key={item.ordem} className="cartao" style={{ marginBottom: "12px" }}>
              <div className="q-topo">
                <span className="chip">Questão {item.ordem}</span>
                <span className="nota">{q.assuntos?.disciplina}</span>
              </div>
              <p className="enunciado">{q.enunciado}</p>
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
