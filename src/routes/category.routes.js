const express = require("express");
const router = express.Router();

const { listar, criar } = require("../controllers/category.controller");
const authMiddleware = require("../middleware/auth.middleware");

// Pública
router.get("/", listar);

// Protegida
router.post("/", authMiddleware, criar);

module.exports = router;
