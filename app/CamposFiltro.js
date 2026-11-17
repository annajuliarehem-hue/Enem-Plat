const DIFICULDADES = [
  ["", "Todas"],
  ["facil", "Fácil (1 e 2)"],
  ["media", "Média (3)"],
  ["dificil", "Difícil (4 e 5)"],
];

const TIPOS = [
  ["todas", "Todas"],
  ["novas", "Só questões novas"],
  ["erradas", "Só as que errei na última tentativa"],
];

export default function CamposFiltro({ assuntos, valores }) {
  const disciplinas = [...new Set(assuntos.map((a) => a.disciplina))];
  const campo = { display: "block", marginBottom: "10px" };

  return (
    <>
      <label style={campo}>
        Disciplina:{" "}
        <select name="disciplina" defaultValue={valores.disciplina ?? ""}>
          <option value="">Todas</option>
          {disciplinas.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>

      <label style={campo}>
        Assunto (se escolher um, a disciplina é ignorada):{" "}
        <select
          name="assunto"
          defaultValue={valores.assunto ? String(valores.assunto) : ""}
        >
          <option value="">Todos</option>
          {disciplinas.map((d) => (
            <optgroup key={d} label={d}>
              {assuntos
                .filter((a) => a.disciplina === d)
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nome}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>

      <label style={campo}>
        Dificuldade:{" "}
        <select name="dificuldade" defaultValue={valores.dificuldade ?? ""}>
          {DIFICULDADES.map(([valor, rotulo]) => (
            <option key={valor} value={valor}>
              {rotulo}
            </option>
          ))}
        </select>
      </label>

      <label style={campo}>
        Tipo:{" "}
        <select name="tipo" defaultValue={valores.tipo ?? "todas"}>
          {TIPOS.map(([valor, rotulo]) => (
            <option key={valor} value={valor}>
              {rotulo}
            </option>
          ))}
        </select>
      </label>
    </>
  );
            }
