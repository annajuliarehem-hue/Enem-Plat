import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import { criarSimulado } from "./actions";
import CamposFiltro from "../CamposFiltro";

const mensagens = {
  andamento: "Você já tem um simulado em andamento. Termine-o antes de criar outro.",
  vazio: "Nenhuma questão revisada disponível com esse filtro. Tente um filtro mais amplo.",
  criar: "Não foi possível criar o simulado. Tente novamente.",
};

function nivel(pct) {
  if (pct >= 70) return "ok";
  if (pct >= 40) return "medio";
  return "baixo";
}

function formatarData(iso) {
  return new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "short",
    timeStyle: "short",
  });
}

export default async function Simulados({ searchParams }) {
  const { erro } = await searchParams;

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { data: lista } = await supabase.rpc("meus_simulados");
  const { data: assuntos } = await supabase
    .from("assuntos")
    .select("id, disciplina, nome")
    .order("disciplina")
    .order("nome");

  const simulados = lista ?? [];
  const emAndamento = simulados.find((s) => !s.finalizado_em);

  return (
    <main className="pagina">
      <div className="cab-pagina">
        <h1>Simulados</h1>
        <p>Treine em modo prova e veja a correção só no final.</p>
      </div>

      {mensagens[erro] && (
        <p className="alerta" role="alert">
          {mensagens[erro]}
        </p>
      )}

      {emAndamento ? (
        <section className="cartao" style={{ borderColor: "var(--primary)" }}>
          <h2 style={{ marginTop: 0 }}>⏳ Simulado em andamento</h2>
          <p className="muted">
            {emAndamento.total} questões · iniciado em {formatarData(emAndamento.criado_em)}.
            Termine-o para criar um novo.
          </p>
          <a className="btn" href={`/simulados/${emAndamento.id}`}>
            Continuar simulado
          </a>
        </section>
      ) : (
        <section className="cartao">
          <h2 style={{ marginTop: 0 }}>🎯 Novo simulado</h2>
          <p className="nota">
            As questões são escolhidas pelos seus assuntos de menor domínio estimado,
            dentro do filtro que você definir. Se houver menos questões revisadas que
            o número escolhido, o simulado terá só as disponíveis.
          </p>
          <form action={criarSimulado} className="form-grid">
            <label>
              Número de questões
              <select name="qtd" defaultValue="10">
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="15">15</option>
                <option value="20">20</option>
                <option value="30">30</option>
              </select>
            </label>
            <details>
              <summary>Filtrar questões (opcional)</summary>
              <div style={{ marginTop: "12px" }}>
                <CamposFiltro assuntos={assuntos ?? []} valores={{}} />
              </div>
            </details>
            <div>
              <button type="submit">Criar simulado</button>
            </div>
          </form>
        </section>
      )}

      <section className="secao">
        <h2>🗂️ Meus simulados</h2>
        {simulados.length === 0 && (
          <p className="muted">Você ainda não fez nenhum simulado.</p>
        )}
        {simulados.map((s) => {
          const total = Number(s.total);
          const acertos = Number(s.acertos);
          const pct = total > 0 ? Math.round((100 * acertos) / total) : 0;
          return (
            <div className="sim-item" key={s.id}>
              <div>
                <strong>{formatarData(s.criado_em)}</strong>
                <div className="nota">{total} questões</div>
              </div>
              {s.finalizado_em ? (
                <>
                  <div style={{ minWidth: "140px" }}>
                    <span className={`chip ${nivel(pct)}`}>
                      {acertos}/{total} acertos · {pct}%
                    </span>
                    <div className="barra fina" style={{ marginTop: "8px" }} aria-hidden="true">
                      <span className={nivel(pct)} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <a href={`/simulados/${s.id}`}>Ver resultado</a>
                </>
              ) : (
                <>
                  <span className="chip medio">Em andamento</span>
                  <a href={`/simulados/${s.id}`}>Continuar</a>
                </>
              )}
            </div>
          );
        })}
      </section>
    </main>
  );
}
