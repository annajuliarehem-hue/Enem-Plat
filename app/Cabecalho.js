import { createClient } from "../lib/supabase/server";
import { sair } from "./login/actions";

export default async function Cabecalho() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const logado = Boolean(claims);

  let nome = null;
  let ehAdmin = false;
  if (claims) {
    const [perfilRes, adminRes] = await Promise.all([
      supabase.from("perfis").select("nome").eq("user_id", claims.sub).maybeSingle(),
      supabase.rpc("sou_admin"),
    ]);
    nome = perfilRes.data?.nome ?? null;
    ehAdmin = Boolean(adminRes.data);
  }

  return (
    <header className="topo">
      <div className="topo-interno">
        <a href="/" className="marca">
          📘 Plataforma ENEM
        </a>
        {logado && (
          <nav className="menu" aria-label="Principal">
            <a href="/estudar">Estudar</a>
            <a href="/simulados">Simulados</a>
            <a href="/desempenho">Desempenho</a>
            <a href="/relatorios">Relatórios</a>
            <a href="/ranking">Ranking</a>
            {ehAdmin && <a href="/admin">Admin</a>}
            <a
              href="/conta"
              aria-label="Minha conta"
              style={{
                display: "inline-block",
                maxWidth: "180px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                verticalAlign: "middle",
              }}
            >
              👤 {nome ?? "Minha conta"}
            </a>
            <form>
              <button formAction={sair} className="btn-sair">
                Sair
              </button>
            </form>
          </nav>
        )}
      </div>
    </header>
  );
}
