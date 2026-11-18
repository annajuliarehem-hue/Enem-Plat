import { exigirAdmin } from "../../../lib/admin";
import { salvarQuestao } from "./actions";

const POR_PAGINA = 10;
const LETRAS = ["A", "B", "C", "D", "E"];

const campo = {
  font: "inherit",
  padding: "9px 12px",
  border: "1px solid var(--border)",
  borderRadius: "10px",
  background: "var(--surface)",
  color: "var(--text)",
  width: "100%",
};

const caixaOk = {
  border: "1px solid var(--primary)",
  background: "var(--surface-2)",
  borderRadius: "12px",
  padding: "10px 14px",
};

const mensagensOk = {
  salvo: "Alterações salvas.",
  aprovada: "Questão aprovada: já está visível para os alunos.",
  voltou: "A questão voltou para rascunho.",
  descartada: "Rascunho descartado.",
};

export default async function Revisar({ searchParams }) {
  const sp = await searchParams;
  const status = sp.status === "revisada" ? "revisada" : "rascunho";
  const pagina = Math.max(1, Number.parseInt(sp.pagina ?? "1", 10) || 1);

  const supabase = await exigirAdmin();

  const [lista, assuntosRes] = await Promise.all([
    supabase.rpc("admin_listar_questoes", {
      p_status: status,
      p_limite: POR_PAGINA,
      p_offset: (pagina - 1) * POR_PAGINA,
    }),
    supabase
      .from("assuntos")
      .select("id, disciplina, nome")
      .order("disciplina")
      .order("nome"),
  ]);

  const questoes = lista.data ?? [];
  const total = Number(questoes[0]?.total ?? 0);
  const paginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const assuntos = assuntosRes.data ?? [];
  const disciplinas = [...new Set(assuntos.map((a) => a.disciplina))];
  const erroTexto = sp.erro ? String(sp.erro).slice(0, 200) : null;

  return (
    <main className="pagina" style={{ maxWidth: "820px" }}>
      <div className="cab-pagina">
        <h1>Revisar questões</h1>
        <p>
          <a href="/admin">← Painel</a>
        </p>
      </div>

      <nav className="acoes" aria-label="Lista" style={{ marginBottom: "16px" }}>
        <a
          className={status === "rascunho" ? "btn" : "btn secundario"}
          href="/admin/revisar?status=rascunho"
        >
          Rascunhos
        </a>
        <a
          className={status === "revisada" ? "btn" : "btn secundario"}
          href="/admin/revisar?status=revisada"
        >
          Revisadas
        </a>
      </nav>

      {mensagensOk[sp.ok] && (
        <p role="status" style={caixaOk}>
          {mensagensOk[sp.ok]}
        </p>
      )}
      {erroTexto && (
        <p className="alerta" role="alert">
          {erroTexto}
        </p>
      )}

      <p className="nota">
        {total} {total === 1 ? "questão" : "questões"} · página {pagina} de {paginas}
      </p>

      {questoes.length === 0 && (
        <div className="cartao">
          <p className="muted" style={{ margin: 0 }}>
            Nenhuma questão nesta lista.
          </p>
        </div>
      )}

      {questoes.map((q, i) => (
        <details
          key={q.id}
          className="cartao"
          open={i === 0}
          style={{ marginBottom: "12px" }}
        >
          <summary>
            <strong>#{q.id}</strong> · {q.disciplina} · {q.assunto} ·{" "}
            {q.origem === "oficial" ? "oficial" : "gerada por IA"}
            {q.nivelamento ? " · nivelamento" : ""}
            <span className="nota" style={{ display: "block" }}>
              {q.enunciado.slice(0, 110)}…
            </span>
          </summary>

          <form
            action={salvarQuestao}
            className="form-grid"
            style={{ marginTop: "12px" }}
          >
            <input type="hidden" name="id" value={q.id} />
            <input type="hidden" name="status_atual" value={q.status} />
            <input type="hidden" name="lista" value={status} />
            <input type="hidden" name="pagina" value={pagina} />

            {q.status === "revisada" && Number(q.respostas) > 0 && (
              <p className="aviso-info" style={{ margin: 0 }}>
                Esta questão já tem {q.respostas} respostas de alunos. Mudar o
                gabarito não corrige as respostas antigas.
              </p>
            )}

            <label>
              Assunto
              <select name="assunto_id" defaultValue={String(q.assunto_id)}>
                {disciplinas.map((d) => (
                  <optgroup key={d} label={d}>
                    {assuntos
                      .filter((a) => a.disciplina === d)
                      .map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.nome}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>

            <label>
              Dificuldade (estimativa)
              <select
                name="dificuldade"
                defaultValue={q.dificuldade ? String(q.dificuldade) : ""}
              >
                <option value="">Sem dificuldade</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Enunciado
              <textarea
                name="enunciado"
                rows={6}
                defaultValue={q.enunciado}
                style={campo}
              />
            </label>

            {LETRAS.map((l) => (
              <label key={l}>
                Alternativa {l}
                <input
                  type="text"
                  name={`alt_${l.toLowerCase()}`}
                  defaultValue={q[`alt_${l.toLowerCase()}`]}
                  style={campo}
                />
              </label>
            ))}

            <label>
              Gabarito
              <select name="gabarito" defaultValue={q.gabarito ?? "A"}>
                {LETRAS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Explicação
              <textarea
                name="explicacao"
                rows={4}
                defaultValue={q.explicacao ?? ""}
                style={campo}
              />
            </label>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                fontWeight: 400,
              }}
            >
              <input
                type="checkbox"
                name="nivelamento"
                defaultChecked={q.nivelamento}
                style={{ width: "auto" }}
              />
              Questão de nivelamento
            </label>

            <div className="acoes">
              {q.status === "rascunho" ? (
                <>
                  <button type="submit" name="acao" value="salvar">
                    Salvar rascunho
                  </button>
                  <button type="submit" name="acao" value="aprovar" className="secundario">
                    Aprovar
                  </button>
                  <button type="submit" name="acao" value="descartar" className="secundario">
                    Descartar
                  </button>
                </>
              ) : (
                <>
                  <button type="submit" name="acao" value="salvar">
                    Salvar alterações
                  </button>
                  <button type="submit" name="acao" value="voltar" className="secundario">
                    Voltar para rascunho
                  </button>
                </>
              )}
            </div>
          </form>
        </details>
      ))}

      <nav className="acoes" aria-label="Páginas" style={{ marginTop: "16px" }}>
        {pagina > 1 && (
          <a
            className="btn secundario"
            href={`/admin/revisar?status=${status}&pagina=${pagina - 1}`}
          >
            ← Anterior
          </a>
        )}
        {pagina < paginas && (
          <a
            className="btn secundario"
            href={`/admin/revisar?status=${status}&pagina=${pagina + 1}`}
          >
            Próxima →
          </a>
        )}
      </nav>
    </main>
  );
                }
