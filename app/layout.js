export const metadata = {
  title: "Plataforma ENEM",
  description: "Estudos personalizados para o ENEM",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
