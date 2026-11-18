import { notFound, redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";
import { imagensPorQuestao } from "../../../lib/imagens";
import { moduloPorSlug } from "../../../lib/nivelamento";
import { concluirNivelamento } from "../actions";
import ImagensQuestao from "../../ImagensQuestao";
import BotaoFinalizar from "../../simulados/[id]/BotaoFinalizar";

const LETRAS = ["A", "B", "C", "D", "E"];

export default async function Modulo({ params }) {
  const { modulo } = await params;
  const m = moduloPorSlug(modulo);
  if (!m) notFound();

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { data: feito } = await supabase
    .from("nivelamentos")
    .select("disciplina")
    .eq("disciplina", m.disciplina)
    .maybeSingle();
  if (feito) redirect("/nivelamento");

  const { data: questoes } = await supabase
    .from("questoes")
    .select(
      "id, dificuldade, enunciado, alt_a, alt_b, alt_c, alt_d, alt_e, assuntos!inner(disciplina)"
    )
    .eq("nivelamento", true)
    .eq("assuntos.disciplina", m.disciplina)
    .order("dificuldade", { ascending: true })
    .order("id", { ascending: true });

  const lista = questoes ?? [];
  if (lista.length === 0) redirect("/nivelamento?erro=vazio");

  const imagens = await imagensPorQuestao(
    supabase,
    lista.map((q) => q.id)
  );

  return (
    <main className="pagina" style={{ maxWidth: "760px" }}>
      <div className="cab-pagina">
        <h1>
          {m.icone} Nivelamento de {m.disciplina}
        </h1>
        <p>
          <a href="/nivelamento">← Nivelamento</a>
        </p>
      </div>

      <p className="nota" style={{ marginTop: 0 }}>
        São {lista.length} questões. Se não souber uma delas, pode deixá-la em
        branco (vale 0 ponto). Você faz este módulo uma única vez, e as respostas
        só são enviadas ao concluir, então não recarregue a página.
      </p>

      <form action={concluirNivelamento}>
        <input type="hidden" name="modulo" value={m.slug} />
        {lista.map((q, i) => (
          <section key={q.id} className="cartao" style={{ marginBottom: "12px" }}>
            <div className="q-topo">
              <span className="chip">
                Questão {i + 1} de {lista.length}
              </span>
            </div>
            <p className="enunciado">{q.enunciado}</p>
            <ImagensQuestao imagens={imagens.get(q.id) ?? []} />
            {LETRAS.map((l) => (
              <label key={l} className="opcao">
                <input type="radio" name={`q-${q.id}`} value={l} />
                <span className="opcao-letra">{l}</span>
                <span>{q[`alt_${l.toLowerCase()}`]}</span>
              </label>
            ))}
          </section>
        ))}
        <BotaoFinalizar
          ordens={lista.map((q) => q.id)}
          rotulos={lista.map((_, i) => i + 1)}
          rotuloBotao="Concluir módulo"
          rotuloConfirmar="Concluir mesmo assim"
          avisoBranco="Questões em branco valem 0 ponto no nivelamento."
        />
      </form>
    </main>
  );
              }
