import { createClient } from "../lib/supabase/server";
import { sair } from "./login/actions";

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (!claims) {
    return (
      <main style={{ padding: "40px", fontFamily: "sans-serif" }}>
        <h1>Plataforma ENEM</h1>
        <p>Faça login para estudar.</p>
        <a href="/login">Entrar ou criar conta</a>
      </main>
    );
  }

  const { data: pendentes } = await supabase.rpc("revisoes_pendentes");

  return (
    <main style={{ padding: "40px", fontFamily: "sans-serif", maxWidth: "700px" }}>
      <h1>Plataforma ENEM</h1>
      <p>Conectado como {claims.email}</p>
      <p>Revisões pendentes hoje: {pendentes ?? 0}</p>

      <p>
        <a href="/estudar">Estudar</a>
      </p>
      <p>
        <a href="/simulados">Simulados</a>
      </p>
      <p>
        <a href="/desempenho">Meu desempenho</a>
      </p>
      <p>
        <a href="/relatorios">Relatórios</a>
      </p>

      <form>
        <button formAction={sair}>Sair</button>
      </form>
    </main>
  );
}
