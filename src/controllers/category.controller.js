const { v4: uuidv4 } = require("uuid");
const db = require("../data/db");

// GET /api/categories  (público)
const listar = (req, res, next) => {
  try {
    res.json({ categorias: db.categories });
  } catch (err) {
    next(err);
  }
};

// POST /api/categories  (protegido)
const criar = (req, res, next) => {
  try {
    const { nome } = req.body;

    if (!nome || nome.trim().length < 2) {
      return res
        .status(400)
        .json({ erro: "Nome da categoria é obrigatório (mínimo 2 caracteres)." });
    }

    const jaExiste = db.categories.find(
      (c) => c.nome.toLowerCase() === nome.toLowerCase()
    );
    if (jaExiste) {
      return res.status(409).json({ erro: "Esta categoria já existe." });
    }

    const novaCategoria = { id: uuidv4(), nome };
    db.categories.push(novaCategoria);

    res.status(201).json({
      mensagem: "Categoria criada com sucesso!",
      categoria: novaCategoria,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { listar, criar };
