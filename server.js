const app = require("./src/app");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`\nMiniBlog API a correr em http://localhost:${PORT}`);
  console.log(`Documentação base: http://localhost:${PORT}/`);
  console.log(`\nRotas disponíveis:`);
  console.log(`  GET    http://localhost:${PORT}/api/articles`);
  console.log(`  GET    http://localhost:${PORT}/api/categories`);
  console.log(`  POST   http://localhost:${PORT}/api/auth/register`);
  console.log(`  POST   http://localhost:${PORT}/api/auth/login`);
  console.log(`\nPrime Ctrl+C para parar o servidor.\n`);
});
