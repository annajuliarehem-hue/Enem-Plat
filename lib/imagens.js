export async function imagensPorQuestao(supabase, ids) {
  const mapa = new Map();
  if (!ids || ids.length === 0) return mapa;

  const { data: linhas } = await supabase
    .from("questao_imagens")
    .select("questao_id, caminho, legenda, ordem")
    .in("questao_id", ids)
    .order("ordem");

  if (!linhas || linhas.length === 0) return mapa;

  const { data: assinadas } = await supabase.storage
    .from("questoes-imagens")
    .createSignedUrls(
      linhas.map((l) => l.caminho),
      3600
    );

  const urlPorCaminho = new Map();
  (assinadas ?? []).forEach((a) => {
    if (a.signedUrl) urlPorCaminho.set(a.path, a.signedUrl);
  });

  for (const l of linhas) {
    const url = urlPorCaminho.get(l.caminho);
    if (!url) continue;
    if (!mapa.has(l.questao_id)) mapa.set(l.questao_id, []);
    mapa.get(l.questao_id).push({ url, legenda: l.legenda ?? "" });
  }

  return mapa;
}
