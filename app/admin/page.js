import { exigirAdmin } from "../../lib/admin";

const th = { textAlign: "left", borderBottom: "2px solid var(--border)", padding: "6px 12px 6px 0" };
const td = { borderBottom: "1px solid var(--border)", padding: "6px 12px 6px 0" };

export default async function Admin() {
  const supabase = await exigirAdmin();
  const { data } = await supabase.rpc("admin_resumo");
  const linhas = data ?? [];
  const soma = (campo) => linhas.reduce((s, l) => s + Number(l[campo]), 0);

  return (
    <main className="pagina">
      <div className="cab-pagina">
        <h1>Painel do administrador</h1>
        <p>Área restrita: importe, revise e organize as questões.</p>
      </div>

      <div className="grade">
        <div className="cartao">
          <div className="stat-valor">{soma("revisadas")}</div>
          <div className="stat-rotulo">questões revisadas (visíveis aos alunos)</div>
        </div>
        <div className="cartao">
          <div className="stat-valor">{soma("rascunhos")}</div>
          <div className="stat-rotulo">rascunhos para revisar</div>
        </div>
        <div className="cartao">
          <div className="stat-valor">{soma("nivelamento")}</div>
          <div className="stat-rotulo">questões de nivelamento</div>
        </div>
      </div>

      <div className="acoes" style={{ margin: "20px 0" }}>
        <a className="btn" href="/admin/importar">
          Importar questões
        </a>
        <a className="btn secundario" href="/admin/revisar">
          Revisar rascunhos
        </a>
        <a className="btn secundario" href="/admin/revisar?status=revisada">
          Questões revisadas
        </a>
      </div>

      <section className="secao">
        <h2>Por disciplina</h2>
        <div className="cartao" style={{ overflowX: "auto" }}>
          <table style={{ borderCollapse: "collapse", width: "100%" }}>
            <thead>
              <tr>
                <th style={th}>Disciplina</th>
                <th style={th}>Revisadas</th>
                <th style={th}>Rascunhos</th>
                <th style={th}>Nivelamento</th>
              </tr>
            </thead>
            <tbody>
              {linhas.map((l) => (
                <tr key={l.disciplina}>
                  <td style={td}>{l.disciplina}</td>
                  <td style={td}>{l.revisadas}</td>
                  <td style={td}>{l.rascunhos}</td>
                  <td style={td}>{l.nivelamento}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
