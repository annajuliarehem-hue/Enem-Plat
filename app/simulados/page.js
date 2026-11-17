import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import { criarSimulado } from "./actions";

const mensagens = {
  andamento: "Você já tem um simulado em andamento. Termine-o antes de criar outro.",
  criar:
    "Não foi possível criar o simulado. Verifique se há questões revisadas disponíveis.",
};

export default async function Simulados({ searchParams }) {
  const { erro } = await searchParams;

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { data: lista } = await supabase.rpc("meus_simulados");

  return (
    <main style={{ padding: "40px", fontFamily: "sans-serif", maxWidth: "700px" }}>
      <h1>Simulados</h1>
      <p>
        <a href="/">← Início</a>
      </p>

      {mensagens[erro] && <p style={{ color: "crimson" }}>{mensagens[erro]}</p>}

      <h2>Novo simulado</h2>
      <p style={{ fontSize: "14px", color: "#555" }}>
        As questões são escolhidas pelos seus assuntos de menor domínio estimado.
        Se houver menos questões revisadas que o número escolhido, o simulado terá
        só as disponíveis.
      </p>
      <form action={criarSimulado}>
        <label>
          Número de questões:{" "}
          <select name="qtd" defaultValue="10">
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="15">15</option>
            <option value="20">20</option>
            <option value="30">30</option>
          </select>
        </label>{" "}
        <button type="submit">Criar simulado</button>
      </form>

      <h2>Meus simulados</h2>
      {(lista ?? []).length === 0 && <p>Você ainda não fez nenhum simulado.</p>}
      <ul>
        {(lista ?? []).map((s) => (
          <li key={s.id} style={{ marginBottom: "8px" }}>
            {new Date(s.criado_em).toLocaleString("pt-BR", {
              timeZone: "America/Sao_Paulo",
            })}{" "}
            —{" "}
            {s.finalizado_em ? (
              <>
                {s.acertos}/{s.total} acertos ·{" "}
                <a href={`/simulados/${s.id}`}>Ver resultado</a>
              </>
            ) : (
              <>
                {s.total} questões · <a href={`/simulados/${s.id}`}>Continuar (em andamento)</a>
              </>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
              }
