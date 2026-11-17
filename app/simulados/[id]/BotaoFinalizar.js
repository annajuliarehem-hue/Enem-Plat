"use client";

import { useState } from "react";

export default function BotaoFinalizar({ ordens }) {
  const [emBranco, setEmBranco] = useState(null);

  function conferir(e) {
    const form = e.currentTarget.form;
    const dados = new FormData(form);
    const faltando = ordens.filter((o) => !dados.get(`q-${o}`));

    if (faltando.length === 0) {
      form.requestSubmit();
    } else {
      setEmBranco(faltando);
    }
  }

  if (emBranco) {
    const plural = emBranco.length > 1;
    return (
      <div
        style={{
          border: "1px solid #a15c00",
          borderRadius: "8px",
          padding: "12px",
        }}
      >
        <p>
          <strong>Atenção:</strong> {plural ? "as questões" : "a questão"}{" "}
          {emBranco.join(", ")} {plural ? "estão" : "está"} em branco. Deseja
          finalizar mesmo assim?
        </p>
        <p style={{ fontSize: "14px", color: "#555" }}>
          Questões em branco não entram nos cálculos de domínio.
        </p>
        <button type="button" onClick={() => setEmBranco(null)}>
          Voltar e responder
        </button>{" "}
        <button type="submit">Finalizar mesmo assim</button>
      </div>
    );
  }

  return (
    <button type="button" onClick={conferir}>
      Finalizar simulado
    </button>
  );
}
