const db = require("../data/db");

// Middleware de autenticação via token
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  if (!authHeader) {
    return res.status(401).json({
      erro: "Acesso negado. Token não fornecido.",
      dica: "Inclua o header: Authorization: Bearer <token>",
    });
  }

  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : authHeader;

  const user = db.users.find((u) => u.token === token);

  if (!user) {
    return res.status(403).json({
      erro: "Token inválido ou expirado.",
    });
  }

  // Adiciona o utilizador à request para uso nos controllers
  req.user = user;
  next();
};

module.exports = authMiddleware;
