import { createClient } from "../lib/supabase/server";
import { sair } from "./login/actions";

export default async function Cabecalho() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const logado = Boolean(data?.claims);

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
