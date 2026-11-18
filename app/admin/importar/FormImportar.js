"use client";

import { useActionState } from "react";
import { importarQuestoes } from "./actions";

const campo = {
  font: "inherit",
  padding: "9px 12px",
  border: "1px solid var(--border)",
  borderRadius: "10px",
  background: "var(--surface)",
  color: "var(--text)",
  width: "100%",
};

export default function FormImportar() {
  const [r, formAction, pendente] = useActionState(importarQuestoes, null);

  return (
    <>
      <form action={formAction} className="cartao form-grid">
        <label>
          Arquivo CSV
          <input type="file" name="arquivo" accept=".csv,text/csv" />
        </label>
        <label>
          Ou cole o conteúdo do CSV aqui
          <textarea name="texto" rows={6} style={campo} />
        </label>
        <div>
          <button type="submit" disabled={pendente}>
            {pendente ? "Importando..." : "Importar como rascunho"}
          </button>
        </div>
      </form>

      {r?.erro && (
        <p className="alerta" role="alert" style={{ marginTop: "12px" }}>
          {r.erro}
        </p>
      )}

      {r && !r.erro && (
        <section className="cartao" style={{ marginTop: "12px" }} role="status">
          <h2 style={{ marginTop: 0 }}>Resultado</h2>
          <p>
            <strong>
              {r.importadas} de {r.total}
            </strong>{" "}
            questões importadas como rascunho.
          </p>
          {r.importadas > 0 && (
            <p>
              <a href="/admin/revisar">Ir para a revisão →</a>
            </p>
          )}
          {r.falhas.length > 0 && (
            <>
              <p>
                Linhas com problema (a primeira questão fica na linha 2 da
                planilha):
              </p>
              <ul>
                {r.falhas.map((f) => (
                  <li key={f.linha}>
                    Linha {f.linha}: {f.mensagem}
                  </li>
                ))}
              </ul>
              <p className="nota">
                Corrija essas linhas e envie o arquivo de novo. As questões já
                importadas são reconhecidas como repetidas e não são cadastradas
                duas vezes.
              </p>
            </>
          )}
        </section>
      )}
    </>
  );
                  }
