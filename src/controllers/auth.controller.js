const { v4: uuidv4 } = require("uuid");
const db = require("../data/db");

// POST /api/auth/register
const register = (req, res, next) => {
  try {
    const { nome, email, password } = req.body;

    const emailJaExiste = db.users.find((u) => u.email === email);
    if (emailJaExiste) {
      return res.status(409).json({ erro: "Este email já está registado." });
    }

    const novoUser = {
      id: uuidv4(),
      nome,
      email,
      password, 
      token: uuidv4(), // Token simples para autenticação
      createdAt: new Date().toISOString(),
    };

    db.users.push(novoUser);

    const { password: _, ...userSemPassword } = novoUser;

    res.status(201).json({
      mensagem: "Conta criada com sucesso!",
      user: userSemPassword,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
const login = (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = db.users.find(
      (u) => u.email === email && u.password === password
    );

    if (!user) {
      return res.status(401).json({ erro: "Email ou password incorretos." });
    }

    const { password: _, ...userSemPassword } = user;

    res.status(200).json({
      mensagem: "Login efetuado com sucesso!",
      user: userSemPassword,
      token: user.token,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me  (rota protegida - ver perfil)
const me = (req, res) => {
  const { password: _, ...userSemPassword } = req.user;
  res.json({ user: userSemPassword });
};

module.exports = { register, login, me };
