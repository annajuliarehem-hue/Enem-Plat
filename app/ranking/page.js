import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

const PERIODOS = [
  ["semana", "Semana", "Semana atual (segunda a domingo)"],
  ["mes", "Mês", "Mês atual"],
  ["ano", "Ano", "Ano atual"],
];

const MEDALHAS = { 1: "🥇", 2: "🥈", 3: "🥉" };

export default async function Ranking({ searchParams }) {
  const sp = await searchParams;
  const periodo = PERIODOS.some(([v]) => v === sp.periodo) ? sp.periodo : "semana";
  const rotulo = PERIODOS.find(([v]) => v === periodo)[2];

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect("/login");

  const [ranking, perfil] = await Promise.all([
    supabase.rpc("ranking", { p_periodo: periodo }),
    supabase
      .from("perfis")
      .select("nome, aparece_no_ranking")
      .eq("user_id", claims.sub)
      .maybeSingle(),
  ]);

  const lista = ranking.data ?? [];
  const participa = Boolean(
    perfil.data?.aparece_no_ranking && perfil.data?.nome
  );
  const minha = lista.find((l) => l.eh_voce);

  return (
    <main className="pagina" style={{ maxWidth: "720px" }}>
      <div className="cab-pagina">
        <h1>Ranking</h1>
        <p>{rotulo}</p>
      </div>

      <nav className="acoes" aria-label="Período do ranking" style={{ marginBottom: "16px" }}>
        {PERIODOS.map(([valor, nome]) => (
          <a
            key={valor}
            href={`/ranking?periodo=${valor}`}
            className={valor === periodo ? "btn" : "btn secundario"}
            aria-current={valor === periodo ? "page" : undefined}
          >
            {nome}
          </a>
        ))}
      </nav>

      {!participa && (
        <p className="aviso-info" role="status">
          Você não aparece no ranking. Para participar, preencha seu apelido e ative
          a opção em <a href="/conta">Minha conta</a>.
        </p>
      )}
      {participa && !minha && (
        <p className="aviso-info" role="status">
          Você ainda não pontuou neste período. Responda algumas questões para
          entrar no ranking.
        </p>
      )}

      {lista.length === 0 ? (
        <div className="cartao">
          <p className="muted" style={{ margin: 0 }}>
            Ninguém pontuou ainda neste período.
          </p>
        </div>
      ) : (
        <div className="cartao">
          {lista.map((l, i) => (
            <div
              className="linha"
              key={i}
              style={
                l.eh_voce
                  ? {
                      background: "var(--surface-2)",
                      borderRadius: "12px",
                      paddingLeft: "12px",
                      paddingRight: "12px",
                    }
                  : undefined
              }
            >
              <div>
                <span style={{ display: "inline-block", minWidth: "3em", fontWeight: 800 }}>
                  {MEDALHAS[l.posicao] && (
                    <span aria-hidden="true">{MEDALHAS[l.posicao]} </span>
                  )}
                  {l.posicao}º
                </span>
                <strong>{l.apelido}</strong>
                {l.eh_voce && (
                  <span className="chip" style={{ marginLeft: "8px" }}>
                    Você
                  </span>
                )}
              </div>
              <div>
                <span className="chip">{l.pontos} pts</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <details className="cartao" style={{ marginTop: "20px" }}>
        <summary>Como os pontos são calculados</summary>
        <ul>
          <li>10 pontos por questão diferente respondida no período.</li>
          <li>+5 pontos se você acertou na primeira tentativa do período.</li>
          <li>+50 pontos por simulado finalizado no período.</li>
        </ul>
        <p className="nota" style={{ marginBottom: 0 }}>
          Repetir a mesma questão no mesmo período não gera pontos extras. Os
          períodos seguem o horário de Brasília. Os pontos do ranking são
          diferentes dos pontos de nível da página inicial.
        </p>
      </details>
    </main>
  );
              }
