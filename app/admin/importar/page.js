import { exigirAdmin } from "../../../lib/admin";
import FormImportar from "./FormImportar";

export default async function Importar() {
  await exigirAdmin();

  return (
    <main className="pagina" style={{ maxWidth: "820px" }}>
      <div className="cab-pagina">
        <h1>Importar questões</h1>
        <p>
          <a href="/admin">← Painel</a>
        </p>
      </div>

      <section className="cartao" style={{ marginBottom: "16px" }}>
        <p style={{ marginTop: 0 }}>
          Envie um arquivo <strong>CSV</strong>. As questões entram como{" "}
          <strong>rascunho</strong> e só aparecem para os alunos depois que você
          as aprovar na revisão.
        </p>
        <p>
          <a href="/modelo-questoes.csv" download>
            Baixar o arquivo-modelo
          </a>
        </p>
        <details>
          <summary>Colunas do arquivo</summary>
          <ul>
            <li>
              <strong>Obrigatórias:</strong> disciplina, assunto, enunciado, alt_a,
              alt_b, alt_c, alt_d, alt_e, gabarito (A a E) e origem (oficial ou
              gerada_ia).
            </li>
            <li>
              <strong>Opcionais:</strong> ano_prova, dificuldade (1 a 5),
              habilidade, explicacao, imagem1, legenda1, imagem2 e legenda2.
            </li>
            <li>
              Disciplina e assunto precisam ser iguais aos cadastrados, com
              acentos.
            </li>
            <li>
              Para imagens, envie primeiro o arquivo ao Storage (bucket
              questoes-imagens) e escreva o nome exato na coluna.
            </li>
            <li>
              Salve como <strong>CSV UTF-8</strong>, para os acentos não
              estragarem. Vírgula ou ponto e vírgula funcionam.
            </li>
          </ul>
        </details>
      </section>

      <FormImportar />
    </main>
  );
}
