const express = require("express");
const router = express.Router();

const { register, login, me } = require("../controllers/auth.controller");
const { validarRegisto, validarLogin } = require("../middleware/validate.middleware");
const authMiddleware = require("../middleware/auth.middleware");

router.post("/register", validarRegisto, register);
router.post("/login", validarLogin, login);
router.get("/me", authMiddleware, me);

module.exports = router;
