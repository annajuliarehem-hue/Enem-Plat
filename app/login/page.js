import { entrar, criarConta } from "./actions";

const mensagens = {
  login: "E-mail ou senha incorretos.",
  cadastro:
    "Não foi possível criar a conta. Confira o e-mail e use uma senha com pelo menos 6 caracteres.",
};

export default async function Login({ searchParams }) {
  const { erro } = await searchParams;

  return (
    <main style={{ padding: "40px", fontFamily: "sans-serif", maxWidth: "400px" }}>
      <h1>Plataforma ENEM</h1>
      <p>Entre ou crie sua conta.</p>

      {mensagens[erro] && <p style={{ color: "crimson" }}>{mensagens[erro]}</p>}

      <form style={{ display: "grid", gap: "12px" }}>
        <label>
          E-mail
          <br />
          <input name="email" type="email" required style={{ width: "100%" }} />
        </label>
        <label>
          Senha
          <br />
          <input
            name="senha"
            type="password"
            required
            minLength={6}
            style={{ width: "100%" }}
          />
        </label>
        <button formAction={entrar}>Entrar</button>
        <button formAction={criarConta}>Criar conta</button>
      </form>
    </main>
  );
}
