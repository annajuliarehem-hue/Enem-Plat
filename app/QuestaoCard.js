"use client";

import { useActionState } from "react";
import { responder } from "./actions";
import ImagensQuestao from "./ImagensQuestao";

export default function QuestaoCard({ questao, proximaHref, imagens }) {
  const [resultado, formAction, pendente] = useActionState(responder, null);
  const respondida = Boolean(resultado) && !resultado.erro;

  const alternativas = [
    ["A", questao.alt_a],
    ["B", questao.alt_b],
    ["C", questao.alt_c],
    ["D", questao.alt_d],
    ["E", questao.alt_e],
  ];

  return (
    <section style={{ marginBottom: "32px" }}>
      <small>
        {questao.assuntos?.disciplina} · {questao.assuntos?.nome}
      </small>
      <p>
        <strong>{questao.enunciado}</strong>
      </p>

      <ImagensQuestao imagens={imagens} />

      <form action={formAction}>
        <input type="hidden" name="questao_id" value={questao.id} />
        {alternativas.map(([letra, texto]) => (
          <label key={letra} style={{ display: "block", margin: "6px 0" }}>
            <input
              type="radio"
              name="alternativa"
              value={letra}
              disabled={respondida}
            />{" "}
            {letra}) {texto}
          </label>
        ))}
        <button type="submit" disabled={pendente || respondida}>
          {pendente ? "Enviando..." : "Responder"}
        </button>
      </form>

      {resultado?.erro && <p style={{ color: "crimson" }}>{resultado.erro}</p>}

      {respondida && (
        <div
          style={{
            marginTop: "12px",
            padding: "12px",
            border: "1px solid #999",
            borderRadius: "8px",
          }}
        >
          <p>
            <strong>{resultado.acertou ? "Correto!" : "Incorreto."}</strong>{" "}
            Você marcou {resultado.marcada}.
            {!resultado.acertou && ` A resposta certa é ${resultado.certa}.`}
          </p>
          <p>{resultado.explicacao}</p>
          {proximaHref && (
            <p>
              <a href={proximaHref}>Próxima questão →</a>
            </p>
          )}
        </div>
      )}
    </section>
  );
}
