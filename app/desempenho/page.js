import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

const ICONES = { Biologia: "🧬", Física: "⚡", Química: "🧪" };

function nivel(pct) {
  if (pct >= 70) return { classe: "ok", rotulo: "Forte" };
  if (pct >= 40) return { classe: "medio", rotulo: "Em desenvolvimento" };
  return { classe: "baixo", rotulo: "Precisa de atenção" };
}

export default async function Desempenho() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { data: linhas, error } = await supabase.rpc("desempenho_do_aluno");
  const todas = linhas ?? [];
  const praticados = todas.filter((l) => Number(l.respondidas) > 0);
  const semDados = todas.filter((l) => Number(l.respondidas) === 0);
  const disciplinas = [...new Set(praticados.map((l) => l.disciplina))];

  return (
    <main className="pagina">
      <div className="cab-pagina">
        <h1>Meu desempenho</h1>
        <p>Seu domínio estimado em cada assunto.</p>
      </div>

      <p className="nota" style={{ marginTop: 0 }}>
        Estimativa simplificada, calculada com base nas suas respostas e na
        dificuldade das questões. <strong>Não é a TRI oficial do ENEM.</strong> Com
        poucas respostas, a margem de erro é grande.
      </p>
      <div className="chips" style={{ marginBottom: "16px" }}>
        <span className="chip ok">Forte: 70% ou mais</span>
        <span className="chip medio">Em desenvolvimento: 40% a 69%</span>
        <span className="chip baixo">Precisa de atenção: abaixo de 40%</span>
      </div>

      {error && (
        <p className="alerta" role="alert">
          Erro ao carregar o desempenho.
        </p>
      )}

      {praticados.length === 0 && !error && (
        <div className="cartao" style={{ textAlign: "center", padding: "32px 20px" }}>
          <p style={{ marginTop: 0 }}>
            Você ainda não respondeu nenhuma questão. Responda algumas para ver o
            seu desempenho aqui.
          </p>
          <a className="btn" href="/estudar">
            Começar a estudar
          </a>
        </div>
      )}

      {disciplinas.map((d) => (
        <section className="secao" key={d}>
          <h2>
            <span aria-hidden="true">{ICONES[d] ?? "📖"}</span> {d}
          </h2>
          <div className="cartao">
            {praticados
              .filter((l) => l.disciplina === d)
              .map((l) => {
                const dom = Number(l.dominio_pct);
                const n = nivel(dom);
                return (
                  <div className="linha" key={l.assunto_id}>
                    <div>
                      <strong>{l.assunto}</strong>
                      <div className="nota">
                        {l.acertos}/{l.respondidas} acertos · confiança {l.confianca}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span className={`chip ${n.classe}`}>{n.rotulo}</span>
                      <div className="nota">
                        {dom}% (± {l.margem_pct})
                      </div>
                    </div>
                    <div className="linha-barra">
                      <div
                        className="barra fina"
                        role="progressbar"
                        aria-label={`Domínio estimado em ${l.assunto}`}
                        aria-valuenow={Math.round(dom)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <span className={n.classe} style={{ width: `${dom}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      ))}

      {semDados.length > 0 && (
        <details className="cartao" style={{ marginTop: "28px" }}>
          <summary>Assuntos ainda sem respostas ({semDados.length})</summary>
          <div className="chips" style={{ marginTop: "12px" }}>
            {semDados.map((l) => (
              <span className="chip" key={l.assunto_id}>
                {l.assunto}
              </span>
            ))}
          </div>
        </details>
      )}
    </main>
  );
}
