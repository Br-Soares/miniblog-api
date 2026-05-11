// Middleware central de tratamento de erros
const errorHandler = (err, req, res, next) => {
  console.error(`[ERRO] ${new Date().toISOString()} - ${err.message}`);

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    erro: err.message || "Erro interno do servidor.",
    rota: req.originalUrl,
    metodo: req.method,
  });
};

// Middleware para rotas não encontradas (404) — só aplica a rotas /api/
const notFound = (req, res, next) => {
  if (req.originalUrl.startsWith("/api/")) {
    const err = new Error(`Rota não encontrada: ${req.originalUrl}`);
    err.statusCode = 404;
    return next(err);
  }
  next();
};

module.exports = { errorHandler, notFound };
