import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

export default async function Desempenho() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { data: linhas, error } = await supabase.rpc("desempenho_do_aluno");

  return (
    <main style={{ padding: "40px", fontFamily: "sans-serif", maxWidth: "800px" }}>
      <h1>Meu desempenho</h1>
      <p>
        <a href="/">← Voltar às questões</a>
      </p>

      <p style={{ fontSize: "14px", color: "#555" }}>
        Estimativa simplificada, calculada com base nas suas respostas e na
        dificuldade das questões. <strong>Não é a TRI oficial do ENEM.</strong>{" "}
        Com poucas respostas, a margem de erro é grande.
      </p>

      {error && <p style={{ color: "crimson" }}>Erro ao carregar o desempenho.</p>}

      <table style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "2px solid #999" }}>
            <th>Disciplina</th>
            <th>Assunto</th>
            <th>Acertos</th>
            <th>Domínio estimado</th>
            <th>Confiança</th>
          </tr>
        </thead>
        <tbody>
          {linhas?.map((l) => (
            <tr key={l.assunto_id} style={{ borderBottom: "1px solid #ddd" }}>
              <td>{l.disciplina}</td>
              <td>{l.assunto}</td>
              <td>
                {l.acertos}/{l.respondidas}
              </td>
              <td>
                {l.respondidas > 0 ? (
                  <>
                    {l.dominio_pct}% (± {l.margem_pct})
                    <div style={{ background: "#ddd", width: "100px", height: "8px" }}>
                      <div
                        style={{
                          width: `${l.dominio_pct}%`,
                          height: "8px",
                          background: "#2e7d32",
                        }}
                      />
                    </div>
                  </>
                ) : (
                  "—"
                )}
              </td>
              <td>{l.confianca}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
