import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import { MODULOS, EMOJI_TAG } from "../../lib/nivelamento";

const erros = {
  vazio: "Este módulo ainda não tem questões de nivelamento.",
  ja: "Você já concluiu este módulo.",
  falha: "Não foi possível concluir o módulo. Tente novamente.",
};

const caixaOk = {
  border: "1px solid var(--primary)",
  background: "var(--surface-2)",
  borderRadius: "12px",
  padding: "10px 14px",
};

export default async function Nivelamento({ searchParams }) {
  const sp = await searchParams;

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const [feitosRes, geralRes, questoesRes] = await Promise.all([
    supabase
      .from("nivelamentos")
      .select("disciplina, pontos, maximo, pct, tag, por_nivel"),
    supabase.rpc("nivelamento_geral"),
    supabase
      .from("questoes")
      .select("id, assuntos!inner(disciplina)")
      .eq("nivelamento", true),
  ]);

  const feitos = new Map((feitosRes.data ?? []).map((f) => [f.disciplina, f]));
  const g = geralRes.data?.[0] ?? {};
  const modulosFeitos = Number(g.modulos ?? 0);
  const questoes = questoesRes.data ?? [];
  const moduloConcluido = MODULOS.find((m) => m.slug === sp.concluido);

  return (
    <main className="pagina" style={{ maxWidth: "820px" }}>
      <div className="cab-pagina">
        <h1>Nivelamento</h1>
        <p>Descubra seu ponto de partida em Ciências da Natureza.</p>
      </div>

      {moduloConcluido && (
        <p role="status" style={caixaOk}>
          Módulo de {moduloConcluido.disciplina} concluído!
        </p>
      )}
      {erros[sp.erro] && (
        <p className="alerta" role="alert">
          {erros[sp.erro]}
        </p>
      )}

      <section className="cartao">
        <p style={{ marginTop: 0 }}>
          São 3 módulos curtos (Física, Química e Biologia), com questões fáceis,
          médias e difíceis. Você faz cada módulo <strong>uma vez</strong>, e as
          respostas ajudam a plataforma a planejar seu estudo.
        </p>
        <p className="nota" style={{ marginBottom: 0 }}>
          O resultado é <strong>indicativo</strong>: não é nota nem previsão do seu
          desempenho no ENEM. Se não souber uma questão, você pode deixá-la em
          branco (vale 0 ponto), assim o resultado mostra melhor o que você sabe.
        </p>
      </section>

      {modulosFeitos > 0 && (
        <section className="cartao" style={{ marginTop: "12px", borderColor: "var(--primary)" }}>
          <div className="stat-rotulo">Seu nível geral</div>
          <div className="stat-valor">
            {EMOJI_TAG[g.tag] ?? "🏅"} {g.tag}
          </div>
          <p className="nota" style={{ margin: "6px 0 10px" }}>
            {g.pontos} de {g.maximo} pontos ({g.pct}%) ·{" "}
            {modulosFeitos} de {MODULOS.length} módulos concluídos
            {modulosFeitos < MODULOS.length &&
              ". Conclua os restantes para um resultado mais completo."}
          </p>
          <div
            className="barra"
            role="progressbar"
            aria-label="Pontos obtidos no nivelamento"
            aria-valuenow={Math.round(Number(g.pct))}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: `${g.pct}%` }} />
          </div>
        </section>
      )}

      <div className="disc-grid" style={{ marginTop: "16px" }}>
        {MODULOS.map((m) => {
          const f = feitos.get(m.disciplina);
          const qtd = questoes.filter((q) => q.assuntos?.disciplina === m.disciplina).length;
          const pn = f?.por_nivel ?? {};
          return (
            <div className="cartao" key={m.slug}>
              <div className="disc-topo">
                <span className="disc-icone" aria-hidden="true">
                  {m.icone}
                </span>
                <strong>{m.disciplina}</strong>
              </div>

              {f ? (
                <>
                  <span className={`chip ${f.tag === "Avançado(a)" ? "ok" : ""}`}>
                    {EMOJI_TAG[f.tag]} {f.tag}
                  </span>
                  <p style={{ margin: "10px 0 4px" }}>
                    <strong>
                      {f.pontos} de {f.maximo} pontos
                    </strong>{" "}
                    ({f.pct}%)
                  </p>
                  <div className="nota">
                    Fáceis: {pn.facil?.acertos ?? 0}/{pn.facil?.total ?? 0} · Médias:{" "}
                    {pn.media?.acertos ?? 0}/{pn.media?.total ?? 0} · Difíceis:{" "}
                    {pn.dificil?.acertos ?? 0}/{pn.dificil?.total ?? 0}
                  </div>
                </>
              ) : qtd > 0 ? (
                <>
                  <p className="muted" style={{ marginTop: 0 }}>
                    {qtd} {qtd === 1 ? "questão" : "questões"}
                  </p>
                  <a className="btn" href={`/nivelamento/${m.slug}`}>
                    Fazer módulo
                  </a>
                </>
              ) : (
                <p className="muted" style={{ margin: 0 }}>
                  Em breve: este módulo ainda não tem questões.
                </p>
              )}
            </div>
          );
        })}
      </div>

      <details className="cartao" style={{ marginTop: "20px" }}>
        <summary>Como o nível é calculado</summary>
        <ul>
          <li>Questão fácil vale 1 ponto, média vale 2 e difícil vale 3.</li>
          <li>O percentual é seus pontos dividido pelo máximo possível.</li>
          <li>
            Abaixo de 30%: Iniciante. De 30% a 54%: Amador(a). De 55% a 79%:
            Intermediário(a). 80% ou mais: Avançado(a).
          </li>
        </ul>
        <p className="nota" style={{ marginBottom: 0 }}>
          Esses limites são uma escolha inicial e podem mudar. Com poucas questões
          por módulo, o resultado é aproximado. O nível geral soma os módulos que
          você já concluiu.
        </p>
      </details>

      <p style={{ marginTop: "20px" }}>
        <a href="/">← Início</a>
      </p>
    </main>
  );
}
