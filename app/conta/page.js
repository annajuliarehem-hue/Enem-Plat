import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
import { salvarPerfil, alterarSenha } from "./actions";

const avisos = {
  perfil: "Dados salvos.",
  senha: "Senha alterada.",
};

const erros = {
  nome: "O nome pode ter no máximo 40 caracteres.",
  "ranking-sem-nome": "Para aparecer no ranking, preencha como quer ser chamado(a).",
  perfil: "Não foi possível salvar. Tente novamente.",
  "senha-curta": "A nova senha precisa ter pelo menos 6 caracteres.",
  "senha-diferente": "As senhas não coincidem.",
  senha: "Não foi possível alterar a senha. Tente novamente.",
};

const campoTexto = {
  font: "inherit",
  padding: "9px 12px",
  border: "1px solid var(--border)",
  borderRadius: "10px",
  background: "var(--surface)",
  color: "var(--text)",
};

const caixaOk = {
  border: "1px solid var(--primary)",
  background: "var(--surface-2)",
  borderRadius: "12px",
  padding: "10px 14px",
};

export default async function Conta({ searchParams }) {
  const { ok, erro } = await searchParams;

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth?.user;
  if (!user) redirect("/login");

  const { data: perfil } = await supabase
    .from("perfis")
    .select("nome, ano_enem, aparece_no_ranking")
    .eq("user_id", user.id)
    .maybeSingle();

  const desde = new Date(user.created_at).toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
  });

  return (
    <main className="pagina" style={{ maxWidth: "640px" }}>
      <h1 style={{ marginTop: 0 }}>Minha conta</h1>

      {ok && avisos[ok] && (
        <p role="status" style={caixaOk}>
          {avisos[ok]}
        </p>
      )}
      {erro && erros[erro] && (
        <p className="alerta" role="alert">
          {erros[erro]}
        </p>
      )}

      <section className="cartao">
        <h2 style={{ marginTop: 0 }}>Seus dados</h2>
        <p>
          <strong>E-mail:</strong> {user.email}
        </p>
        <p>
          <strong>Conta criada em:</strong> {desde}
        </p>

        <form action={salvarPerfil} className="form-grid">
          <label>
            Como quer ser chamado(a)?
            <input
              name="nome"
              type="text"
              maxLength={40}
              defaultValue={perfil?.nome ?? ""}
              autoComplete="nickname"
              style={campoTexto}
            />
          </label>
          <label>
            Em qual ENEM pretende fazer a prova? (opcional)
            <select
              name="ano_enem"
              defaultValue={perfil?.ano_enem ? String(perfil.ano_enem) : ""}
            >
              <option value="">Ainda não sei</option>
              {[2027, 2028, 2029, 2030].map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>
          <label
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "10px",
              fontWeight: 400,
            }}
          >
            <input
              type="checkbox"
              name="ranking"
              defaultChecked={Boolean(perfil?.aparece_no_ranking)}
              style={{ width: "auto", marginTop: "4px" }}
            />
            <span>
              <strong>Aparecer no ranking.</strong> Outros alunos verão só o seu
              apelido e os seus pontos. Exige um apelido preenchido.
            </span>
          </label>
          <div>
            <button type="submit">Salvar</button>
          </div>
        </form>
        <p className="muted" style={{ fontSize: "0.9rem", marginBottom: 0 }}>
          Dica: use um apelido. Não é preciso informar seu nome completo.
        </p>
      </section>

      <section className="cartao" style={{ marginTop: "16px" }}>
        <h2 style={{ marginTop: 0 }}>Alterar senha</h2>
        <form action={alterarSenha} className="form-grid">
          <label>
            Nova senha
            <input
              name="nova"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
            />
          </label>
          <label>
            Confirmar nova senha
            <input
              name="confirmar"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
            />
          </label>
          <div>
            <button type="submit">Alterar senha</button>
          </div>
        </form>
      </section>

      <section className="cartao" style={{ marginTop: "16px" }}>
        <h2 style={{ marginTop: 0 }}>Seus dados e a privacidade</h2>
        <p className="muted" style={{ marginBottom: 0 }}>
          Guardamos seu e-mail, seu apelido, o ano do ENEM (se informado) e seu
          histórico de estudo: respostas, revisões e simulados. Outros alunos não
          têm acesso a esses dados, exceto o apelido e os pontos, se você ativar o
          ranking. A opção de exportar ou excluir seus dados será adicionada na
          etapa de privacidade.
        </p>
      </section>
    </main>
  );
}
