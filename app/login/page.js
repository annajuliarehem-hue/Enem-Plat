import { entrar, criarConta } from "./actions";

const mensagens = {
  login: "E-mail ou senha incorretos.",
  cadastro:
    "Não foi possível criar a conta. Confira o e-mail e use uma senha com pelo menos 6 caracteres.",
};

export default async function Login({ searchParams }) {
  const { erro } = await searchParams;

  return (
    <main className="pagina" style={{ maxWidth: "440px" }}>
      <div className="cartao">
        <h1 style={{ marginTop: 0 }}>Bem-vindo(a)</h1>
        <p className="muted">Entre ou crie sua conta para estudar.</p>

        {mensagens[erro] && (
          <p className="alerta" role="alert">
            {mensagens[erro]}
          </p>
        )}

        <form className="form-grid">
          <label>
            E-mail
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <label>
            Senha
            <input
              name="senha"
              type="password"
              required
              minLength={6}
              autoComplete="current-password"
            />
          </label>
          <div className="acoes">
            <button formAction={entrar}>Entrar</button>
            <button formAction={criarConta} className="secundario">
              Criar conta
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
