import { createClient } from "../lib/supabase/server";
import { sair } from "./login/actions";
import QuestaoCard from "./QuestaoCard";

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (!claims) {
    return (
      <main style={{ padding: "40px", fontFamily: "sans-serif" }}>
        <h1>Plataforma ENEM</h1>
        <p>Faça login para ver as questões.</p>
        <a href="/login">Entrar ou criar conta</a>
      </main>
    );
  }

  const { data: questoes, error } = await supabase
    .from("questoes")
    .select("id, enunciado, alt_a, alt_b, alt_c, alt_d, alt_e, assuntos(nome, disciplina)")
    .order("id");

  return (
    <main style={{ padding: "40px", fontFamily: "sans-serif", maxWidth: "700px" }}>
      <h1>Plataforma ENEM</h1>
      <p>Conectado como {claims.email}</p>
      <p>
        <a href="/desempenho">Meu desempenho</a>
      </p>
      <form>
        <button formAction={sair}>Sair</button>
      </form>

      <h2>Questões de teste</h2>
      {error && <p style={{ color: "crimson" }}>Erro ao carregar as questões.</p>}
      {questoes?.map((q) => (
        <QuestaoCard key={q.id} questao={q} />
      ))}
    </main>
  );
}
