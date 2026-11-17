import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

const ICONES = { Biologia: "🧬", Física: "⚡", Química: "🧪" };

function nivel(pct) {
  if (pct >= 70) return { classe: "ok", rotulo: "Forte" };
  if (pct >= 40) return { classe: "medio", rotulo: "Em desenvolvimento" };
  return { classe: "baixo", rotulo: "Precisa de atenção" };
}

function formatarDia(d) {
  const [, mes, dia] = d.split("-");
  return `${dia}/${mes}`;
}

export default async function Relatorios() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const [desempenho, disciplinas, evolucao, erros, recorrentes, pendentes] =
    await Promise.all([
      supabase.rpc("desempenho_do_aluno"),
      supabase.rpc("relatorio_disciplinas"),
      supabase.rpc("relatorio_evolucao"),
      supabase.rpc("relatorio_assuntos_erros"),
      supabase.rpc("relatorio_questoes_recorrentes"),
      supabase.rpc("revisoes_pendentes"),
    ]);

  const porAssunto = desempenho.data ?? [];
  const porDisciplina = disciplinas.data ?? [];
  const dias = evolucao.data ?? [];
  const listaErros = erros.data ?? [];
  const listaRecorrentes = recorrentes.data ?? [];

  const totalRespostas = porDisciplina.reduce((s, d) => s + Number(d.respostas), 0);
  const qtdPendentes = Number(pendentes.data ?? 0);
  const maxDia = Math.max(1, ...dias.map((d) => Number(d.respostas)));

  const reforcar = porAssunto
    .filter((a) => Number(a.respondidas) >= 2 && Number(a.dominio_pct) < 50)
    .sort((a, b) => Number(a.dominio_pct) - Number(b.dominio_pct))
    .slice(0, 3);

  return (
    <main className="pagina">
      <div className="cab-pagina">
        <h1>Relatórios</h1>
        <p>O que seus dados dizem sobre o seu estudo.</p>
      </div>
      <p className="nota" style={{ marginTop: 0 }}>
        Números calculados a partir das suas respostas (todas as tentativas). Não
        é a TRI oficial do ENEM.
      </p>

      <section className="secao">
        <h2>
          <span aria-hidden="true">💡</span> Recomendações
        </h2>
        <div className="cartao">
          {totalRespostas < 20 && (
            <p className="aviso-info" style={{ marginTop: 0 }}>
              Você tem apenas {totalRespostas}{" "}
              {totalRespostas === 1 ? "resposta" : "respostas"}. Com tão poucos
              dados, estas conclusões são frágeis.
            </p>
          )}
          {reforcar.map((a) => (
            <div className="reco" key={a.assunto_id}>
              <span className="reco-icone" aria-hidden="true">
                🎯
              </span>
              <div>
                <strong>Reforçar {a.assunto}</strong> ({a.disciplina})
                <div className="nota">
                  Domínio estimado de {a.dominio_pct}% com {a.respondidas} questões
                  respondidas.
                </div>
              </div>
            </div>
          ))}
          {qtdPendentes > 0 && (
            <div className="reco">
              <span className="reco-icone" aria-hidden="true">
                🔁
              </span>
              <div>
                <strong>
                  Fazer {qtdPendentes === 1 ? "a revisão pendente" : `as ${qtdPendentes} revisões pendentes`}{" "}
                  de hoje
                </strong>
                <div className="nota">
                  <a href="/estudar">Ir para Estudar</a>
                </div>
              </div>
            </div>
          )}
          {reforcar.length === 0 && qtdPendentes === 0 && (
            <p className="muted" style={{ margin: 0 }}>
              Nenhuma recomendação específica por enquanto. Continue respondendo
              questões.
            </p>
          )}
        </div>
      </section>

      <section className="secao">
        <h2>
          <span aria-hidden="true">📊</span> Por disciplina
        </h2>
        {porDisciplina.length === 0 ? (
          <p className="muted">Sem respostas ainda.</p>
        ) : (
          <div className="disc-grid">
            {porDisciplina.map((d) => {
              const taxa = Number(d.taxa_pct);
              const n = nivel(taxa);
              return (
                <div className="cartao" key={d.disciplina}>
                  <div className="disc-topo">
                    <span className="disc-icone" aria-hidden="true">
                      {ICONES[d.disciplina] ?? "📖"}
                    </span>
                    <strong>{d.disciplina}</strong>
                  </div>
                  <div className="disc-pct">{taxa}%</div>
                  <div className="nota" style={{ marginBottom: "8px" }}>
                    {d.acertos} acertos em {d.respostas} respostas
                  </div>
                  <span className={`chip ${n.classe}`}>{n.rotulo}</span>
                  <div className="barra fina" style={{ marginTop: "10px" }}>
                    <span className={n.classe} style={{ width: `${taxa}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="secao">
        <h2>
          <span aria-hidden="true">📈</span> Evolução (últimos 30 dias)
        </h2>
        {dias.length === 0 ? (
          <p className="muted">Sem respostas no período.</p>
        ) : (
          <div className="cartao">
            <div className="legenda">
              <span>
                <i className="pt" style={{ background: "var(--ok-barra)" }} />
                Acertos
              </span>
              <span>
                <i className="pt" style={{ background: "var(--baixo-barra)" }} />
                Erros
              </span>
              <span>Mostrando só os dias com respostas</span>
            </div>
            <div className="grafico" role="group" aria-label="Respostas por dia">
              {dias.map((d) => {
                const resp = Number(d.respostas);
                const ac = Number(d.acertos);
                const er = resp - ac;
                const texto = `${formatarDia(d.dia)}: ${ac} acertos em ${resp} respostas`;
                return (
                  <div className="col" key={d.dia} role="img" aria-label={texto} title={texto}>
                    <span className="num">{resp}</span>
                    <div className="col-pilha">
                      <span className="a" style={{ height: `${(ac / maxDia) * 100}%` }} />
                      <span className="e" style={{ height: `${(er / maxDia) * 100}%` }} />
                    </div>
                    <small>{formatarDia(d.dia)}</small>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <section className="secao">
        <h2>
          <span aria-hidden="true">⚠️</span> Assuntos com mais erros
        </h2>
        {listaErros.length === 0 ? (
          <p className="muted">Nenhum erro registrado.</p>
        ) : (
          <div className="cartao">
            {listaErros.map((e) => {
              const taxa = Math.round((100 * Number(e.erros)) / Number(e.respostas));
              return (
                <div className="linha" key={`${e.disciplina}-${e.assunto}`}>
                  <div>
                    <strong>{e.assunto}</strong>
                    <div className="nota">{e.disciplina}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span className="chip baixo">
                      {e.erros} {Number(e.erros) === 1 ? "erro" : "erros"}
                    </span>
                    <div className="nota">em {e.respostas} respostas</div>
                  </div>
                  <div className="linha-barra">
                    <div className="barra fina" aria-hidden="true">
                      <span className="baixo" style={{ width: `${taxa}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="secao">
        <h2>
          <span aria-hidden="true">🔄</span> Questões que você erra repetidamente
        </h2>
        {listaRecorrentes.length === 0 ? (
          <p className="muted">Nenhuma questão com 2 ou mais erros.</p>
        ) : (
          <div className="cartao">
            {listaRecorrentes.map((q) => (
              <div className="linha" key={q.questao_id}>
                <div>
                  <strong>{q.assunto}</strong>
                  <div className="nota">{q.enunciado}…</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span className="chip baixo">{q.erros} erros</span>
                  <div className="nota">em {q.tentativas} tentativas</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
