"use client";

import { useState } from "react";
import { salvarResposta } from "../actions";

export default function Opcoes({ simuladoId, ordem, inicial, alternativas }) {
  const [estado, setEstado] = useState("");

  async function aoMarcar(letra) {
    setEstado("salvando...");
    try {
      const r = await salvarResposta(simuladoId, ordem, letra);
      setEstado(r?.ok ? "salvo ✓" : "não salvo (marque de novo)");
    } catch {
      setEstado("não salvo (marque de novo)");
    }
  }

  return (
    <div>
      {alternativas.map(([letra, texto]) => (
        <label key={letra} style={{ display: "block", margin: "6px 0" }}>
          <input
            type="radio"
            name={`q-${ordem}`}
            value={letra}
            defaultChecked={inicial === letra}
            onChange={() => aoMarcar(letra)}
          />{" "}
          {letra}) {texto}
        </label>
      ))}
      <small style={{ color: "#555" }}>{estado}</small>
    </div>
  );
      }
