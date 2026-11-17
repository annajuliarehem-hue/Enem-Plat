import "./globals.css";
import "./componentes.css";
import Cabecalho from "./Cabecalho";

export const metadata = {
  title: "Plataforma ENEM",
  description: "Estudos personalizados para o ENEM",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <Cabecalho />
        {children}
      </body>
    </html>
  );
}
