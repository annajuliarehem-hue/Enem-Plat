export default function ImagensQuestao({ imagens }) {
  if (!imagens || imagens.length === 0) return null;

  return (
    <div style={{ margin: "12px 0" }}>
      {imagens.map((img, i) => (
        <figure key={i} style={{ margin: "0 0 12px 0" }}>
          <img
            src={img.url}
            alt={img.legenda || "Imagem da questão"}
            style={{ maxWidth: "100%", height: "auto" }}
          />
          {img.legenda && (
            <figcaption style={{ fontSize: "13px", color: "#555" }}>
              {img.legenda}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}
