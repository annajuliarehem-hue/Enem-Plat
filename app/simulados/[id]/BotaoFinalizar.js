"use client";

import { useEffect, useRef, useState } from "react";

export default function BotaoFinalizar({
  ordens,
  rotulos,
  rotuloBotao = "Finalizar",
  rotuloConfirmar = "Finalizar mesmo assim",
  avisoBranco = "Questões em branco não entram nos cálculos de domínio.",
}) {
  const [emBranco, setEmBranco] = useState(null);
  const [respondidas, setRespondidas] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;

    function contar() {
      const dados = new FormData(form);
      setRespondidas(ordens.filter((o) => dados.get(`q-${o}`)).length);
    }

    contar();
    form.addEventListener("change", contar);
    return () => form.removeEventListener("change", contar);
  }, [ordens]);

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

  const total = ordens.length;
  const pct = total > 0 ? Math.round((100 * respondidas) / total) : 0;
  const nomes = (lista) =>
    lista.map((o) => (rotulos ? rotulos[ordens.indexOf(o)] : o));

  return (
    <div className="barra-envio" ref={ref}>
      <div className="barra-envio-linha">
        <div>
          <div className="nota">
            Respondidas: {respondidas} de {total}
          </div>
          <div
            className="barra fina"
            role="progressbar"
            aria-label="Questões respondidas"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: `${pct}%` }} />
          </div>
        </div>
        <button type="button" onClick={conferir}>
          {rotuloBotao}
        </button>
      </div>

      {emBranco && (
        <div className="aviso-info" role="alert" style={{ marginBottom: 0 }}>
          <p style={{ marginTop: 0 }}>
            <strong>Atenção:</strong>{" "}
            {emBranco.length > 1 ? "as questões" : "a questão"}{" "}
            {nomes(emBranco).join(", ")} {emBranco.length > 1 ? "estão" : "está"} em
            branco. Deseja continuar mesmo assim?
          </p>
          <p className="nota">{avisoBranco}</p>
          <div className="acoes">
            <button type="button" className="secundario" onClick={() => setEmBranco(null)}>
              Voltar e responder
            </button>
            <button type="submit">{rotuloConfirmar}</button>
          </div>
        </div>
      )}
    </div>
  );
}
