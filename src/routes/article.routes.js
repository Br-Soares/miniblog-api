const express = require("express");
const router = express.Router();

const {
  listar,
  buscarPorId,
  criar,
  atualizar,
  apagar,
} = require("../controllers/article.controller");

const authMiddleware = require("../middleware/auth.middleware");
const { validarArtigo } = require("../middleware/validate.middleware");

// Rotas públicas
router.get("/", listar);
router.get("/:id", buscarPorId);

// Rotas protegidas
router.post("/", authMiddleware, validarArtigo, criar);
router.put("/:id", authMiddleware, validarArtigo, atualizar);
router.delete("/:id", authMiddleware, apagar);

module.exports = router;
