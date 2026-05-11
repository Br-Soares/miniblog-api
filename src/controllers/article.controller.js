const { v4: uuidv4 } = require("uuid");
const db = require("../data/db");

// Conta palavras
const contarPalavras = (texto) =>
  texto.trim().split(/\s+/).filter(Boolean).length;

// Enriquece artigo com dados de autor e categoria
const enriquecerArtigo = (artigo) => {
  const autor = db.users.find((u) => u.id === artigo.autorId);
  const categoria = db.categories.find((c) => c.id === artigo.categoriaId);
  return {
    ...artigo,
    autor: autor ? { id: autor.id, nome: autor.nome } : null,
    categoria: categoria || null,
    palavras: contarPalavras(artigo.conteudo),
  };
};

// GET /api/articles  (público, com filtro por categoria)
const listar = (req, res, next) => {
  try {
    const { categoriaId, autor } = req.query;

    let artigos = [...db.articles];

    if (categoriaId) {
      artigos = artigos.filter((a) => a.categoriaId === categoriaId);
    }

    if (autor) {
      artigos = artigos.filter((a) => a.autorId === autor);
    }

    const resultado = artigos.map(enriquecerArtigo);

    res.json({
      total: resultado.length,
      artigos: resultado,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/articles/:id  (público)
const buscarPorId = (req, res, next) => {
  try {
    const artigo = db.articles.find((a) => a.id === req.params.id);

    if (!artigo) {
      return res.status(404).json({ erro: "Artigo não encontrado." });
    }

    res.json(enriquecerArtigo(artigo));
  } catch (err) {
    next(err);
  }
};

// POST /api/articles  (protegido)
const criar = (req, res, next) => {
  try {
    const { titulo, conteudo, categoriaId } = req.body;

    const categoria = db.categories.find((c) => c.id === categoriaId);
    if (!categoria) {
      return res.status(404).json({ erro: "Categoria não encontrada." });
    }

    const novoArtigo = {
      id: uuidv4(),
      titulo,
      conteudo,
      autorId: req.user.id,
      categoriaId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.articles.push(novoArtigo);

    res.status(201).json({
      mensagem: "Mini blog criado com sucesso!",
      artigo: enriquecerArtigo(novoArtigo),
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/articles/:id  (protegido - só o dono)
const atualizar = (req, res, next) => {
  try {
    const index = db.articles.findIndex((a) => a.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ erro: "Artigo não encontrado." });
    }

    const artigo = db.articles[index];

    if (artigo.autorId !== req.user.id) {
      return res
        .status(403)
        .json({ erro: "Não tens permissão para editar este artigo." });
    }

    const { titulo, conteudo, categoriaId } = req.body;

    if (categoriaId) {
      const categoria = db.categories.find((c) => c.id === categoriaId);
      if (!categoria) {
        return res.status(404).json({ erro: "Categoria não encontrada." });
      }
    }

    db.articles[index] = {
      ...artigo,
      titulo: titulo || artigo.titulo,
      conteudo: conteudo || artigo.conteudo,
      categoriaId: categoriaId || artigo.categoriaId,
      updatedAt: new Date().toISOString(),
    };

    res.json({
      mensagem: "Artigo atualizado com sucesso!",
      artigo: enriquecerArtigo(db.articles[index]),
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/articles/:id  (protegido - só o dono)
const apagar = (req, res, next) => {
  try {
    const index = db.articles.findIndex((a) => a.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ erro: "Artigo não encontrado." });
    }

    const artigo = db.articles[index];

    if (artigo.autorId !== req.user.id) {
      return res
        .status(403)
        .json({ erro: "Não tens permissão para apagar este artigo." });
    }

    db.articles.splice(index, 1);

    res.json({ mensagem: "Artigo apagado com sucesso." });
  } catch (err) {
    next(err);
  }
};

module.exports = { listar, buscarPorId, criar, atualizar, apagar };
