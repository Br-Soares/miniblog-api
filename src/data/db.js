// Base de dados em memória (simula uma DB real)
const db = {
  users: [
    {
      id: "u1",
      nome: "Admin",
      email: "admin@miniblog.cv",
      password: "admin123",
      token: "token-admin-secreto",
      createdAt: new Date().toISOString(),
    },
  ],

  categories: [
    { id: "c1", nome: "Viagens" },
    { id: "c2", nome: "Tecnologia" },
    { id: "c3", nome: "Culinária" },
    { id: "c4", nome: "Desporto" },
    { id: "c5", nome: "Cultura" },
  ],

  articles: [
    {
      id: "a1",
      titulo: "A minha primeira viagem a Lisboa",
      conteudo:
        "Lisboa é uma cidade incrível. Fui pela primeira vez no verão passado e fiquei completamente encantado com a sua arquitectura e gastronomia. Os pastéis de Belém são de outro mundo!",
      autorId: "u1",
      categoriaId: "c1",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "a2",
      titulo: "Por que uso Linux no dia a dia",
      conteudo:
        "Depois de anos a usar Windows, fiz a transição para Linux e não me arrependo nada. A liberdade de personalização, a segurança e a performance fazem toda a diferença no desenvolvimento de software.",
      autorId: "u1",
      categoriaId: "c2",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
};

module.exports = db;
