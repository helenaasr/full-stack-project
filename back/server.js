require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const app = express();
const PORT = process.env.PORT || 3000;


const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

function normalizeArray(v) {
  if (Array.isArray(v)) return v.filter(Boolean);
  if (typeof v === "string" && v.trim() !== "") return [v.trim()];
  return [];
}

function isValidAge(n) {
  return Number.isInteger(n) && n >= 10 && n <= 99;
}

function countByField(rows, field) {
  const out = {};
  for (const r of rows) {
    for (const item of r[field] || []) {
      out[item] = (out[item] || 0) + 1;
    }
  }
  return out;
}

function cooccurrence(rows, fieldA, fieldB) {
  const out = {};
  for (const r of rows) {
    const a = r[fieldA] || [];
    const b = r[fieldB] || [];
    for (const av of a) {
      for (const bv of b) {
        const key = `${av}__${bv}`;
        out[key] = (out[key] || 0) + 1;
      }
    }
  }
  return out;
}

function splitField(s) {
  return s ? s.split(";").filter(Boolean) : [];
}

function toApiRecord(r) {
  return {
    ...r,
    musica: splitField(r.musica),
    jogos: splitField(r.jogos),
    series: splitField(r.series),
    filmes: splitField(r.filmes),
  };
}


app.get("/", (req, res) => {
  res.json({ ok: true, name: "TasteLab API", version: "2.0.0-mysql" });
});


app.post("/api/respostas", async (req, res) => {
  try {
    const idade = Number(req.body.idade);

    const musica = normalizeArray(req.body.musica);
    const jogos = normalizeArray(req.body.jogos);
    const series = normalizeArray(req.body.series);
    const filmes = normalizeArray(req.body.filmes);

    if (!isValidAge(idade)) {
      return res.status(400).json({ ok: false, error: "Idade inválida (10 a 99)." });
    }

    if (musica.length + jogos.length + series.length + filmes.length === 0) {
      return res.status(400).json({ ok: false, error: "Selecione pelo menos 1 opção." });
    }

    const saved = await prisma.resposta.create({
      data: {
        idade,
        musica: musica.join(";"),
        jogos: jogos.join(";"),
        series: series.join(";"),
        filmes: filmes.join(";"),
      },
    });

    const record = toApiRecord(saved);
    console.log(" Salvo no banco de dados:", record);

    return res.status(201).json({ ok: true, data: record });
  } catch (err) {
    console.error(" Erro ao salvar:", err);
    return res.status(500).json({ ok: false, error: "Erro interno no servidor." });
  }
});


app.get("/api/respostas", async (req, res) => {
  try {
    const rows = await prisma.resposta.findMany({
      orderBy: { createdAt: "desc" },
    });

    const data = rows.map(toApiRecord);
    return res.json({ ok: true, total: data.length, data });
  } catch (err) {
    console.error(" Erro ao listar:", err);
    return res.status(500).json({ ok: false, error: "Erro interno no servidor." });
  }
});


app.get("/api/stats", async (req, res) => {
  try {
    const rows = await prisma.resposta.findMany();

    const db = rows.map((r) => ({
      idade: r.idade,
      musica: splitField(r.musica),
      jogos: splitField(r.jogos),
      series: splitField(r.series),
      filmes: splitField(r.filmes),
    }));

    const stats = {
      ok: true,
      total: db.length,
      counts: {
        musica: countByField(db, "musica"),
        jogos: countByField(db, "jogos"),
        series: countByField(db, "series"),
        filmes: countByField(db, "filmes"),
      },
      cooccurrence: {
        musicaSeries: cooccurrence(db, "musica", "series"),
        musicaFilmes: cooccurrence(db, "musica", "filmes"),
        jogosSeries: cooccurrence(db, "jogos", "series"),
        jogosFilmes: cooccurrence(db, "jogos", "filmes"),
      },
    };

    return res.json(stats);
  } catch (err) {
    console.error(" Erro ao gerar stats:", err);
    return res.status(500).json({ ok: false, error: "Erro interno no servidor." });
  }
});


process.on("SIGINT", async () => {
  console.log("\n🧹 Encerrando...");
  await prisma.$disconnect();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});