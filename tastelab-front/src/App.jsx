import { useMemo, useState } from "react";
import "./App.css";
import logo from "./assets/logo-colorido.png";


const MUSICAS = [
  { id: "rap", label: "Rap / Hip-hop" },
  { id: "trap", label: "Trap" },
  { id: "pop", label: "Pop" },
  { id: "kpop", label: "K-pop" },
  { id: "rock", label: "Rock" },
  { id: "metal", label: "Metal" },
  { id: "indie", label: "Indie" },
  { id: "eletronica", label: "Eletrônica" },
  { id: "lofi", label: "Lo-fi" },
  { id: "funk", label: "Funk" },
  { id: "sertanejo", label: "Sertanejo" },
  { id: "mpb", label: "MPB" },
  { id: "samba", label: "Samba / Pagode" },
  { id: "reggae", label: "Reggae" },
  { id: "jazz", label: "Jazz / Blues" },
  { id: "gospel", label: "Gospel" },
];

const JOGOS = [
  { id: "rpg", label: "RPG" },
  { id: "jrpg", label: "JRPG" },
  { id: "fps", label: "FPS" },
  { id: "moba", label: "MOBA" },
  { id: "battle_royale", label: "Battle Royale" },
  { id: "acao", label: "Ação / Aventura" },
  { id: "mundo_aberto", label: "Mundo aberto" },
  { id: "terror", label: "Terror" },
  { id: "sobrevivencia", label: "Sobrevivência" },
  { id: "puzzle", label: "Puzzle" },
  { id: "estrategia", label: "Estratégia" },
  { id: "simulacao", label: "Simulação / Gestão" },
  { id: "esporte", label: "Esporte" },
  { id: "indie_game", label: "Indie" },
  { id: "cozy", label: "Cozy" },
  { id: "corrida", label: "Corrida" },
];

const SERIES = [
  { id: "drama", label: "Drama" },
  { id: "comedia", label: "Comédia" },
  { id: "sitcom", label: "Sitcom" },
  { id: "suspense", label: "Suspense / Thriller" },
  { id: "crime", label: "Crime / Investigação" },
  { id: "romance", label: "Romance" },
  { id: "scifi", label: "Ficção científica" },
  { id: "fantasia", label: "Fantasia" },
  { id: "distopia", label: "Distopia" },
  { id: "sobrenatural", label: "Sobrenatural" },
  { id: "anime", label: "Anime" },
  { id: "reality", label: "Reality / Competição" },
  { id: "documentario", label: "Documentário" },
  { id: "super_heroi", label: "Super-herói" },
  { id: "terror_serie", label: "Terror" },
  { id: "teen", label: "Teen / Adolescente" },
];

const FILMES = [
  { id: "acao_filme", label: "Ação" },
  { id: "aventura_filme", label: "Aventura" },
  { id: "comedia_filme", label: "Comédia" },
  { id: "drama_filme", label: "Drama" },
  { id: "romance_filme", label: "Romance" },
  { id: "terror_filme", label: "Terror" },
  { id: "suspense_filme", label: "Suspense" },
  { id: "scifi_filme", label: "Sci-fi" },
  { id: "fantasia_filme", label: "Fantasia" },
  { id: "animacao_filme", label: "Animação" },
  { id: "musical_filme", label: "Musical" },
  { id: "biografia_filme", label: "Biografia" },
  { id: "documentario_filme", label: "Documentário" },
  { id: "crime_filme", label: "Crime" },
  { id: "guerra_filme", label: "Guerra" },
  { id: "familia_filme", label: "Família" },
];

function toggle(list, value) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export default function App() {
  const [idade, setIdade] = useState("");
  const [musica, setMusica] = useState([]);
  const [jogos, setJogos] = useState([]);
  const [series, setSeries] = useState([]);
  const [filmes, setFilmes] = useState([]);
  const [status, setStatus] = useState({ type: "idle", text: "" });

  const canSubmit = useMemo(() => {
    const hasAny = musica.length + jogos.length + series.length + filmes.length > 0;
    return Number(idade) >= 10 && Number(idade) <= 99 && hasAny;
  }, [idade, musica, jogos, series, filmes]);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ type: "loading", text: "Enviando..." });

    const payload = {
      idade: Number(idade),
      musica,
      jogos,
      series,
      filmes,
    };

    try {
      const res = await fetch("http://localhost:3000/api/respostas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus({ type: "error", text: data?.error || "Erro ao enviar." });
        return;
      }

      setStatus({ type: "success", text: "Enviado com sucesso!" });

      // reset
      setIdade("");
      setMusica([]);
      setJogos([]);
      setSeries([]);
      setFilmes([]);
      console.log("Salvo:", data);
    } catch (err) {
      console.error(err);
      setStatus({ type: "error", text: "Não tem uma api ativa aqui...." });
    }
  }

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <img className="brandLogo" src={logo} alt="TasteLab" />
                </div>
      </header>

      <main className="wrap">
        <section className="card">
          <h1 className="title">Formulário de Preferências</h1>
          <p className="subtitle">
            Marque pelo menos uma opção em todas as categorias
          </p>

          <form className="form" onSubmit={handleSubmit}>
            <div className="field">
              <label className="label" htmlFor="idade">Idade</label>
              <input
                id="idade"
                className="input"
                type="number"
                min="10"
                max="99"
                placeholder="Ex: 18"
                value={idade}
                onChange={(e) => setIdade(e.target.value)}
                required
              />
            </div>

            <Group title="Música" options={MUSICAS} values={musica} onToggle={(v) => setMusica(toggle(musica, v))} />
            <Group title="Jogos" options={JOGOS} values={jogos} onToggle={(v) => setJogos(toggle(jogos, v))} />
            <Group title="Séries" options={SERIES} values={series} onToggle={(v) => setSeries(toggle(series, v))} />
            <Group title="Filmes" options={FILMES} values={filmes} onToggle={(v) => setFilmes(toggle(filmes, v))} />

            <div className="actions">
              <button className="btn" type="submit" disabled={!canSubmit || status.type === "loading"}>
                {status.type === "loading" ? "Enviando..." : "Enviar"}
              </button>

              <button
                className="btn ghost"
                type="button"
                onClick={() => {
                  setIdade("");
                  setMusica([]);
                  setJogos([]);
                  setSeries([]);
                  setFilmes([]);
                  setStatus({ type: "idle", text: "" });
                }}
              >
                Limpar
              </button>
            </div>

            {status.text && <p className={`status ${status.type}`}>{status.text}</p>}
            {!canSubmit && (
              <p className="helper">
              
              </p>
            )}
          </form>
        </section>
      </main>

      <footer className="footer">
        <small>© {new Date().getFullYear()} TasteLab</small>
      </footer>
    </div>
  );
}

function Group({ title, options, values, onToggle }) {
  return (
    <fieldset className="fieldset">
      <legend className="legend">{title}</legend>

      <div className="grid">
        {options.map((opt) => (
          <label key={opt.id} className="option">
            <input
              type="checkbox"
              checked={values.includes(opt.id)}
              onChange={() => onToggle(opt.id)}
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
