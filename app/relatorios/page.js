import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

const th = { textAlign: "left", borderBottom: "2px solid #999", padding: "4px 12px 4px 0" };
const td = { borderBottom: "1px solid #ddd", padding: "4px 12px 4px 0" };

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
  const totalRespostas = porDisciplina.reduce((s, d) => s + Number(d.respostas), 0);

  const reforcar = porAssunto
    .filter((a) => Number(a.respondidas) >= 2 && Number(a.dominio_pct) < 50)
    .sort((a, b) => Number(a.dominio_pct) - Number(b.dominio_pct))
    .slice(0, 3);

  const qtdPendentes = Number(pendentes.data ?? 0);

  return (
    <main style={{ padding: "40px", fontFamily: "sans-serif", maxWidth: "800px" }}>
      <h1>Relatórios</h1>
      <p>
        <a href="/">← Início</a>
      </p>
      <p style={{ fontSize: "14px", color: "#555" }}>
        Números calculados a partir das suas respostas (todas as tentativas).
        Não é a TRI oficial do ENEM.
      </p>

      <h2>Recomendações</h2>
      {totalRespostas < 20 && (
        <p style={{ color: "#a15c00" }}>
          Você tem apenas {totalRespostas} respostas. Com tão poucos dados, estas
          conclusões são frágeis.
        </p>
      )}
      <ul>
        {reforcar.map((a) => (
          <li key={a.assunto_id}>
            Reforçar <strong>{a.assunto}</strong> ({a.disciplina}): domínio
            estimado de {a.dominio_pct}% com {a.respondidas} questões respondidas.
          </li>
        ))}
        {qtdPendentes > 0 && (
          <li>
            Fazer as <strong>{qtdPendentes}</strong> revisões pendentes hoje.
          </li>
        )}
        {reforcar.length === 0 && qtdPendentes === 0 && (
          <li>Nenhuma recomendação específica por enquanto. Continue respondendo questões.</li>
        )}
      </ul>

      <h2>Por disciplina</h2>
      {porDisciplina.length === 0 ? (
        <p>Sem respostas ainda.</p>
      ) : (
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th style={th}>Disciplina</th>
              <th style={th}>Respostas</th>
              <th style={th}>Acertos</th>
              <th style={th}>Taxa de acerto</th>
            </tr>
          </thead>
          <tbody>
            {porDisciplina.map((d) => (
              <tr key={d.disciplina}>
                <td style={td}>{d.disciplina}</td>
                <td style={td}>{d.respostas}</td>
                <td style={td}>{d.acertos}</td>
                <td style={td}>{d.taxa_pct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Evolução (últimos 30 dias)</h2>
      {(evolucao.data ?? []).length === 0 && <p>Sem respostas no período.</p>}
      {(evolucao.data ?? []).map((d) => {
        const pct = Math.round((100 * Number(d.acertos)) / Number(d.respostas));
        return (
          <div
            key={d.dia}
            style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}
          >
            <span style={{ width: "48px" }}>{formatarDia(d.dia)}</span>
            <div style={{ background: "#ddd", width: "200px", height: "10px" }}>
              <div style={{ width: `${pct}%`, height: "10px", background: "#2e7d32" }} />
            </div>
            <span>
              {d.acertos}/{d.respostas} ({pct}%)
            </span>
          </div>
        );
      })}

      <h2>Assuntos com mais erros</h2>
      {(erros.data ?? []).length === 0 ? (
        <p>Nenhum erro registrado.</p>
      ) : (
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th style={th}>Disciplina</th>
              <th style={th}>Assunto</th>
              <th style={th}>Erros</th>
              <th style={th}>Respostas</th>
            </tr>
          </thead>
          <tbody>
            {erros.data.map((e) => (
              <tr key={`${e.disciplina}-${e.assunto}`}>
                <td style={td}>{e.disciplina}</td>
                <td style={td}>{e.assunto}</td>
                <td style={td}>{e.erros}</td>
                <td style={td}>{e.respostas}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Questões que você erra repetidamente</h2>
      {(recorrentes.data ?? []).length === 0 ? (
        <p>Nenhuma questão com 2 ou mais erros.</p>
      ) : (
        <ul>
          {recorrentes.data.map((q) => (
            <li key={q.questao_id}>
              <strong>{q.assunto}</strong>: {q.enunciado}… ({q.erros} erros em{" "}
              {q.tentativas} tentativas)
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
