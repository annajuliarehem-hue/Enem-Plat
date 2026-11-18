export const MODULOS = [
  { slug: "fisica", disciplina: "Física", icone: "⚡" },
  { slug: "quimica", disciplina: "Química", icone: "🧪" },
  { slug: "biologia", disciplina: "Biologia", icone: "🧬" },
];

export function moduloPorSlug(slug) {
  return MODULOS.find((m) => m.slug === slug) ?? null;
}

export const EMOJI_TAG = {
  Iniciante: "🌱",
  "Amador(a)": "🌿",
  "Intermediário(a)": "🌳",
  "Avançado(a)": "🏆",
};
