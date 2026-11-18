import { entrar, criarConta, reenviarConfirmacao } from "./actions";

const mensagens = {
  login: "E-mail ou senha incorretos.",
  cadastro: "Não foi possível criar a conta. Confira o e-mail e tente novamente.",
  "senha-curta": "Para criar a conta, use uma senha com pelo menos 8 caracteres.",
  "nao-confirmado":
    "Seu e-mail ainda não foi confirmado. Abra o link que enviamos ou peça um novo abaixo.",
  confirmacao: "O link de confirmação é inválido ou expirou. Peça um novo abaixo.",
};

const caixaInfo = {
  border: "1px solid var(--primary)",
  background: "var(--surface-2)",
  borderRadius: "12px",
  padding: "10px 14px",
};

export default async function Login({ searchParams }) {
  const { erro, aviso } = await searchParams;
  const mostrarReenvio =
    erro === "nao-confirmado" || erro === "confirmacao" || aviso === "confirmar";

  return (
    <main className="pagina" style={{ maxWidth: "440px" }}>
      <div className="cartao">
        <h1 style={{ marginTop: 0 }}>Bem-vindo(a)</h1>
        <p className="muted">Entre ou crie sua conta para estudar.</p>

        {aviso === "confirmar" && (
          <p role="status" style={caixaInfo}>
            Enviamos um link de confirmação para o seu e-mail. Abra a mensagem e
            clique no link para ativar sua conta. Se não encontrar, olhe a caixa de
            spam.
          </p>
        )}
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
              autoComplete="current-password"
            />
          </label>
          <p className="nota" style={{ margin: 0 }}>
            Para criar uma conta, use uma senha com pelo menos 8 caracteres.
          </p>
          <div className="acoes">
            <button formAction={entrar}>Entrar</button>
            <button formAction={criarConta} className="secundario">
              Criar conta
            </button>
          </div>
          {mostrarReenvio && (
            <div>
              <button
                formAction={reenviarConfirmacao}
                formNoValidate
                className="secundario"
              >
                Reenviar e-mail de confirmação
              </button>
            </div>
          )}
        </form>
      </div>
    </main>
  );
}
