// Conta palavras de um texto
const contarPalavras = (texto) => {
  return texto.trim().split(/\s+/).filter(Boolean).length;
};

// Valida dados do registo
const validarRegisto = (req, res, next) => {
  const { nome, email, password } = req.body;

  const erros = [];

  if (!nome || nome.trim().length < 2)
    erros.push("Nome é obrigatório (mínimo 2 caracteres).");

  if (!email || !/^\S+@\S+\.\S+$/.test(email))
    erros.push("Email inválido.");

  if (!password || password.length < 6)
    erros.push("Password é obrigatória (mínimo 6 caracteres).");

  if (erros.length > 0) {
    return res.status(400).json({ erros });
  }

  next();
};

// Valida dados do login
const validarLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ erro: "Email e password são obrigatórios." });
  }

  next();
};

// Valida criação/edição de artigo
const validarArtigo = (req, res, next) => {
  const { titulo, conteudo, categoriaId } = req.body;

  const erros = [];

  if (!titulo || titulo.trim().length < 3)
    erros.push("Título é obrigatório (mínimo 3 caracteres).");

  if (!conteudo || conteudo.trim().length === 0)
    erros.push("Conteúdo é obrigatório.");

  if (conteudo && contarPalavras(conteudo) > 300)
    erros.push(
      `O mini blog só pode ter até 300 palavras. O teu tem ${contarPalavras(conteudo)}.`
    );

  if (!categoriaId)
    erros.push("Categoria é obrigatória.");

  if (erros.length > 0) {
    return res.status(400).json({ erros });
  }

  next();
};

module.exports = { validarRegisto, validarLogin, validarArtigo };
