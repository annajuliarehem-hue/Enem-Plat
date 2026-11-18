import { createClient } from "../lib/supabase/server";
import { MODULOS, EMOJI_TAG } from "../lib/nivelamento";

const CONQUISTAS = [
  { icone: "🌱", titulo: "Primeiro passo", desc: "Responda 1 questão", ok: (p) => p.total >= 1 },
  { icone: "🔟", titulo: "Aquecendo", desc: "Responda 10 questões", ok: (p) => p.total >= 10 },
  { icone: "📚", titulo: "Constância", desc: "Responda 50 questões", ok: (p) => p.total >= 50 },
  { icone: "💯", titulo: "Centenário", desc: "Responda 100 questões", ok: (p) => p.total >= 100 },
  { icone: "🧭", titulo: "Explorador", desc: "Resolva 20 questões diferentes", ok: (p) => p.distintas >= 20 },
  { icone: "🏁", titulo: "Simulado concluído", desc: "Finalize 1 simulado", ok: (p) => p.simulados >= 1 },
];

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (!claims) {
    return (
      <main className="pagina">
        <div className="cartao" style={{ textAlign: "center", padding: "40px 20px" }}>
          <h1 style={{ marginTop: 0 }}>Estude para o ENEM de forma personalizada</h1>
          <p className="muted">
            Questões, revisões e simulados que se adaptam ao que você precisa
            aprender.
          </p>
          <a className="btn" href="/login">
            Entrar ou criar conta
          </a>
        </div>
      </main>
    );
  }

  const [progresso, pendentes, geralRes] = await Promise.all([
    supabase.rpc("meu_progresso"),
    supabase.rpc("revisoes_pendentes"),
    supabase.rpc("nivelamento_geral"),
  ]);

  const p0 = progresso.data?.[0] ?? {};
  const p = {
    total: Number(p0.total_respostas ?? 0),
    acertos: Number(p0.acertos ?? 0),
    distintas: Number(p0.questoes_distintas ?? 0),
    simulados: Number(p0.simulados_finalizados ?? 0),
    sequencia: Number(p0.dias_seguidos ?? 0),
    hoje: Boolean(p0.respondeu_hoje),
  };
  const qtdPendentes = Number(pendentes.data ?? 0);

  const g = geralRes.data?.[0] ?? {};
  const modulosFeitos = Number(g.modulos ?? 0);

  const xp = p.total * 10 + p.simulados * 50;
  const nivel = Math.floor(Math.sqrt(xp / 100)) + 1;
  const inicio = 100 * (nivel - 1) ** 2;
  const fim = 100 * nivel ** 2;
  const pct = Math.round(((xp - inicio) / (fim - inicio)) * 100);
  const taxa = p.total > 0 ? Math.round((100 * p.acertos) / p.total) : null;

  let msgSequencia = "Responda uma questão hoje para começar sua sequência.";
  if (p.sequencia > 0 && p.hoje) msgSequencia = "Você já estudou hoje. Continue assim!";
  if (p.sequencia > 0 && !p.hoje)
    msgSequencia = "Responda uma questão hoje para manter a sequência.";

  return (
    <main className="pagina">
      <h1 style={{ marginTop: 0 }}>Olá! Pronto para estudar?</h1>

      {modulosFeitos < MODULOS.length ? (
        <section
          className="cartao"
          aria-label="Nivelamento"
          style={{ borderColor: "var(--primary)", marginBottom: "12px" }}
        >
          <h2 style={{ marginTop: 0 }}>🧭 Faça seu nivelamento</h2>
          <p className="muted">
            {modulosFeitos} de {MODULOS.length} módulos concluídos. Descubra seu
            ponto de partida em Física, Química e Biologia.
          </p>
          <a className="btn" href="/nivelamento">
            {modulosFeitos === 0 ? "Começar nivelamento" : "Continuar nivelamento"}
          </a>
        </section>
      ) : (
        <section className="cartao" aria-label="Seu nível" style={{ marginBottom: "12px" }}>
          <div className="stat-rotulo">Seu nível geral (nivelamento)</div>
          <div className="stat-valor">
            {EMOJI_TAG[g.tag] ?? "🏅"} {g.tag}
          </div>
          <a href="/nivelamento">Ver detalhes</a>
        </section>
      )}

      <section className="cartao" aria-label="Seu nível de pontos">
        <div className="nivel">
          <div className="nivel-selo" aria-hidden="true">
            {nivel}
          </div>
          <div>
            <strong style={{ fontSize: "1.2rem" }}>Nível {nivel}</strong>
            <div className="muted">
              {xp} pontos · faltam {fim - xp} para o nível {nivel + 1}
            </div>
          </div>
        </div>
        <div
          className="barra"
          role="progressbar"
          aria-label="Progresso para o próximo nível"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${pct}%` }} />
        </div>
      </section>

      <div className="grade" style={{ marginTop: "12px" }}>
        <div className="cartao">
          <div className="stat-valor">🔥 {p.sequencia}</div>
          <div className="stat-rotulo">
            {p.sequencia === 1 ? "dia seguido" : "dias seguidos"}
          </div>
          <p className="muted" style={{ fontSize: "0.9rem", marginBottom: 0 }}>
            {msgSequencia}
          </p>
        </div>
        <div className="cartao">
          <div className="stat-valor">🔁 {qtdPendentes}</div>
          <div className="stat-rotulo">
            {qtdPendentes === 1 ? "revisão pendente hoje" : "revisões pendentes hoje"}
          </div>
        </div>
        <div className="cartao">
          <div className="stat-valor">✅ {taxa === null ? "—" : `${taxa}%`}</div>
          <div className="stat-rotulo">
            taxa de acerto ({p.total} {p.total === 1 ? "resposta" : "respostas"})
          </div>
        </div>
      </div>

      <div className="acoes" style={{ margin: "20px 0" }}>
        <a className="btn" href="/estudar">
          Estudar agora
        </a>
        <a className="btn secundario" href="/simulados">
          Fazer um simulado
        </a>
      </div>

      <h2>Conquistas</h2>
      <div className="grade">
        {CONQUISTAS.map((c) => {
          const ok = c.ok(p);
          return (
            <div key={c.titulo} className={ok ? "conquista" : "conquista bloqueada"}>
              <span className="conquista-icone" aria-hidden="true">
                {c.icone}
              </span>
              <div>
                <strong>{c.titulo}</strong>
                <small>{ok ? "Conquistada!" : c.desc}</small>
              </div>
            </div>
          );
        })}
      </div>

      <p className="muted" style={{ fontSize: "0.85rem", marginTop: "24px" }}>
        Pontos e conquistas medem sua participação (10 pontos por questão
        respondida e 50 por simulado concluído). Não são uma nota nem uma previsão
        do seu resultado no ENEM.
      </p>
    </main>
  );
}
